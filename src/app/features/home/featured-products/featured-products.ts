
import {
  Component,
  OnInit,
  inject,
  ChangeDetectorRef
} from '@angular/core';

import { RouterLink } from '@angular/router';
import { switchMap } from 'rxjs';

import { ProductsService } from '../../../services/products';
import { Product } from '../../../models/product';
import { CartService } from '../../../services/cart';
import { Wishlist } from '../../../services/wishlist';
import { Reveal } from '../../../shared/directives/reveal';
import { TranslatePipe } from '@ngx-translate/core';

import { LanguageService } from '../../../services/language';
import {
  ProductTranslationService,
  ProductTranslation
} from '../../../services/product-translation';

@Component({
  selector: 'app-featured-products',
  imports: [RouterLink, Reveal, TranslatePipe],
  templateUrl: './featured-products.html',
  styleUrl: './featured-products.css',
})
export class FeaturedProducts implements OnInit {

  private productsService = inject(ProductsService);
  private cdr = inject(ChangeDetectorRef);
  private cartService = inject(CartService);
  private wishlistService = inject(Wishlist);

  private languageService = inject(LanguageService);
  private productTranslationService = inject(ProductTranslationService);

  cartMessage = '';
  private toastTimeout?: ReturnType<typeof setTimeout>;

  products: Product[] = [];

  translations: Record<string, ProductTranslation> = {};

  loading = false;
  errorMessage = '';

  ngOnInit(): void {
    this.loadProducts();
    this.listenToLanguageChanges();
  }

  loadProducts(): void {
    this.loading = true;
    this.errorMessage = '';

    this.productsService.getProducts().subscribe({
      next: (response) => {
        this.products = response.products;
        this.loading = false;
        this.cdr.markForCheck();
      },
      error: (error) => {
        console.error('Products Error:', error);
        this.errorMessage = 'HOME.FEATURED.ERROR';
        this.loading = false;
        this.cdr.markForCheck();
      }
    });
  }

  listenToLanguageChanges(): void {
    this.languageService.language$
      .pipe(
        switchMap(language =>
          this.productTranslationService.getTranslations(language)
        )
      )
      .subscribe(translations => {
        this.translations = translations;
        this.cdr.markForCheck();
      });
  }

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

  addToCart(product: Product): void {

    // Keep the original API product in the cart.
    const originalProduct = this.products.find(
      item => item.id === product.id
    );

    if (!originalProduct) return;

    this.cartService.addToCart(originalProduct);

    this.showCartToast(this.getTranslatedProduct(originalProduct).title);
  }

  toggleWishlist(product: Product): void {

    // Keep the original API product in the wishlist.
    const originalProduct = this.products.find(
      item => item.id === product.id
    );

    if (!originalProduct) return;

    this.wishlistService.toggleWishlist(originalProduct);
    this.cdr.markForCheck();
  }

  isInWishlist(productId: number): boolean {
    return this.wishlistService.isInWishlist(productId);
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

  get featuredProducts(): Product[] {
    return [...this.products]
      .sort((a, b) => b.rating - a.rating)
      .slice(0, 4)
      .map(product => this.getTranslatedProduct(product));
  }
}
