
import {
  Component,
  OnInit,
  inject,
  ChangeDetectorRef,
  DestroyRef
} from '@angular/core';

import { DecimalPipe } from '@angular/common';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { TranslatePipe } from '@ngx-translate/core';
import { switchMap } from 'rxjs';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';

import { ProductsService } from '../../../services/products';
import { CartService } from '../../../services/cart';
import { Product } from '../../../models/product';

import { LanguageService } from '../../../services/language';
import {
  ProductTranslationService,
  ProductTranslation
} from '../../../services/product-translation';

@Component({
  selector: 'app-product-details',
  standalone: true,
  imports: [RouterLink, DecimalPipe, TranslatePipe],
  templateUrl: './product-details.html',
  styleUrl: './product-details.css',
})
export class ProductDetails implements OnInit {

  private route = inject(ActivatedRoute);
  private productsService = inject(ProductsService);
  private cartService = inject(CartService);
  private cdr = inject(ChangeDetectorRef);
  private destroyRef = inject(DestroyRef);

  private languageService = inject(LanguageService);
  private productTranslationService = inject(ProductTranslationService);

  // Original API product
  private originalProduct: Product | null = null;

  // Arabic translations
  private translations: Record<string, ProductTranslation> = {};

  // Displayed product
  product: Product | null = null;

  selectedImage = '';
  quantity = 1;

  loading = false;
  errorMessage = '';
  cartMessage = '';

  ngOnInit(): void {

    this.listenToLanguageChanges();

    this.route.paramMap
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe(params => {

        const id = Number(params.get('id'));

        if (!id || !Number.isInteger(id)) {
          this.errorMessage = 'PRODUCT_DETAILS.INVALID_ID';
          return;
        }

        this.loadProduct(id);
      });
  }

  // Listen to language changes
  listenToLanguageChanges(): void {

    this.languageService.language$
      .pipe(
        switchMap(language =>
          this.productTranslationService.getTranslations(language)
        ),
        takeUntilDestroyed(this.destroyRef)
      )
      .subscribe(translations => {

        this.translations = translations;

        if (this.originalProduct) {
          this.product = this.getTranslatedProduct(this.originalProduct);
        }

        this.cdr.markForCheck();
      });
  }

  // Translate product
  getTranslatedProduct(product: Product): Product {

    const translation = this.translations[product.id.toString()];

    return {
      ...product,
      title: translation?.title || product.title,
      description: translation?.description || product.description,
      brand: translation?.brand || product.brand,
      shippingInformation:
        translation?.shippingInformation || product.shippingInformation,
      warrantyInformation:
        translation?.warrantyInformation || product.warrantyInformation,
      returnPolicy:
        translation?.returnPolicy || product.returnPolicy
    };
  }

  // Load product
  loadProduct(id: number): void {

    this.loading = true;
    this.errorMessage = '';
    this.product = null;
    this.originalProduct = null;
    this.cartMessage = '';
    this.quantity = 1;

    this.cdr.markForCheck();

    this.productsService.getProductById(id).subscribe({

      next: (response) => {

        this.originalProduct = response;
        this.product = this.getTranslatedProduct(response);

        this.selectedImage =
          response.images?.[0] || response.thumbnail;

        this.loading = false;
        this.cdr.markForCheck();
      },

      error: (error) => {

        console.error('Product Details Error:', error);

        this.errorMessage = 'PRODUCT_DETAILS.NOT_FOUND';
        this.loading = false;

        this.cdr.markForCheck();
      }
    });
  }

  // Quantity
  increaseQuantity(): void {

    if (this.product && this.quantity < (this.product.stock ?? 1)) {
      this.quantity++;
    }
  }

  decreaseQuantity(): void {

    if (this.quantity > 1) {
      this.quantity--;
    }
  }

  // Add to cart
  addToCart(): void {

    if (!this.originalProduct) return;

    try {

      this.cartService.addToCart(
        this.originalProduct,
        this.quantity
      );

      this.cartMessage = 'PRODUCT_DETAILS.ADDED_TO_CART';

      this.cdr.markForCheck();

    } catch (error) {

      console.error('Cart Error:', error);

      this.cartMessage = 'PRODUCT_DETAILS.ADD_ERROR';

      this.cdr.markForCheck();
    }
  }
}
