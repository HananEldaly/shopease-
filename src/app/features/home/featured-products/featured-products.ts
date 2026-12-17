
import { Component, OnInit, inject, ChangeDetectorRef } from '@angular/core';
import { RouterLink } from '@angular/router';

import { ProductsService } from '../../../services/products';
import { Product } from '../../../models/product';
import { CartService } from '../../../services/cart';
import { Wishlist } from '../../../services/wishlist';
import { Reveal } from '../../../shared/directives/reveal';

@Component({
  selector: 'app-featured-products',
  imports: [RouterLink, Reveal],
  templateUrl: './featured-products.html',
  styleUrl: './featured-products.css',
})
export class FeaturedProducts implements OnInit {

  private productsService = inject(ProductsService);
  private cdr = inject(ChangeDetectorRef);
  private cartService = inject(CartService);
  private wishlistService = inject(Wishlist);

  cartMessage = '';
  private toastTimeout?: ReturnType<typeof setTimeout>;

  products: Product[] = [];
  loading = false;
  errorMessage = '';

  ngOnInit(): void {
    this.loadProducts();
  }

  loadProducts(): void {
    this.loading = true;

    this.productsService.getProducts().subscribe({
      next: (response) => {
        this.products = response.products;
        this.loading = false;
        this.cdr.markForCheck();
      },
      error: (error) => {
        console.error('Products Error:', error);
        this.errorMessage = 'Unable to load products. Please try again.';
        this.loading = false;
        this.cdr.markForCheck();
      }
    });
  }

  addToCart(product: Product): void {
    this.cartService.addToCart(product);
    this.showCartToast(product.title);
  }

  toggleWishlist(product: Product): void {
    this.wishlistService.toggleWishlist(product);
    this.cdr.markForCheck();
  }

  isInWishlist(productId: number): boolean {
    return this.wishlistService.isInWishlist(productId);
  }

  showCartToast(productName: string): void {
    this.cartMessage = `${productName} added successfully!`;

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
      .slice(0, 4);
  }
}
