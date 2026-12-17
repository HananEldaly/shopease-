
import { Component, inject, ChangeDetectorRef } from '@angular/core';
import { CommonModule, CurrencyPipe } from '@angular/common';
import { RouterLink } from '@angular/router';
import { Wishlist } from '../../services/wishlist';
import { CartService } from '../../services/cart';
import { Product } from '../../models/product';

@Component({
  selector: 'app-wishlist',
  standalone: true,
  imports: [CommonModule, CurrencyPipe, RouterLink],
  templateUrl: './wishlist.html',
  styleUrl: './wishlist.css',
})
export class WishlistPage {
  private wishlistService = inject(Wishlist);
  private cartService = inject(CartService);
  private cdr = inject(ChangeDetectorRef);

  wishlistItems: Product[] = [];

  cartMessage = '';
  private toastTimeout?: ReturnType<typeof setTimeout>;

  constructor() {
    this.wishlistService.wishlist$.subscribe(products => {
      this.wishlistItems = products;
    });
  }

  removeFromWishlist(id: number): void {
    this.wishlistService.removeFromWishlist(id);
  }

  addToCart(product: Product): void {
    this.cartService.addToCart(product);
    this.showCartToast(product.title);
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
}
