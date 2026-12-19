
import {
  Component,
  inject,
  ChangeDetectorRef,
  DestroyRef
} from '@angular/core';

import { CommonModule, CurrencyPipe } from '@angular/common';
import { RouterLink } from '@angular/router';
import { TranslatePipe } from '@ngx-translate/core';

import { combineLatest, map, switchMap } from 'rxjs';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';

import { Wishlist } from '../../services/wishlist';
import { CartService } from '../../services/cart';
import { LanguageService } from '../../services/language';
import { ProductTranslationService } from '../../services/product-translation';

import { Product } from '../../models/product';

@Component({
  selector: 'app-wishlist',
  standalone: true,
  imports: [CommonModule, CurrencyPipe, RouterLink, TranslatePipe],
  templateUrl: './wishlist.html',
  styleUrl: './wishlist.css',
})
export class WishlistPage {
  private wishlistService = inject(Wishlist);
  private cartService = inject(CartService);
  private languageService = inject(LanguageService);
  private productTranslationService = inject(ProductTranslationService);

  private cdr = inject(ChangeDetectorRef);
  private destroyRef = inject(DestroyRef);

  // المنتجات الأصلية بدون ترجمة
  private originalWishlistItems: Product[] = [];

  // المنتجات المعروضة في الصفحة
  wishlistItems: Product[] = [];

  cartMessage = '';
  private toastTimeout?: ReturnType<typeof setTimeout>;

  constructor() {
    combineLatest([
      this.wishlistService.wishlist$,
      this.languageService.language$
    ])
      .pipe(
        switchMap(([products, language]) => {
          this.originalWishlistItems = products;

          return this.productTranslationService
            .getTranslations(language)
            .pipe(
              map(translations =>
                products.map(product => {
                  const translation = translations[String(product.id)];

                  return {
                    ...product,
                    title: translation?.title || product.title,
                    description:
                      translation?.description || product.description,
                    brand: translation?.brand || product.brand,
                    shippingInformation:
                      translation?.shippingInformation ||
                      product.shippingInformation,
                    warrantyInformation:
                      translation?.warrantyInformation ||
                      product.warrantyInformation,
                    returnPolicy:
                      translation?.returnPolicy || product.returnPolicy
                  };
                })
              )
            );
        }),
        takeUntilDestroyed(this.destroyRef)
      )
      .subscribe(products => {
        this.wishlistItems = products;
        this.cdr.markForCheck();
      });
  }

  removeFromWishlist(id: number): void {
    this.wishlistService.removeFromWishlist(id);
  }

  addToCart(product: Product): void {
    // نضيف المنتج الأصلي للسلة، مش النسخة المترجمة
    const originalProduct = this.originalWishlistItems.find(
      item => item.id === product.id
    );

    if (!originalProduct) return;

    this.cartService.addToCart(originalProduct);
    this.showCartToast(product.title);
  }

  showCartToast(productName: string): void {
    this.cartMessage = productName;

    if (this.toastTimeout) {
      clearTimeout(this.toastTimeout);
    }

    this.cdr.markForCheck();

    this.toastTimeout = setTimeout(() => {
      this.cartMessage = '';
      this.cdr.markForCheck();
    }, 3000);
  }
}
