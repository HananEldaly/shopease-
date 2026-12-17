
import { Injectable } from '@angular/core';
import { BehaviorSubject } from 'rxjs';
import { Product } from '../models/product';

@Injectable({
  providedIn: 'root',
})
export class Wishlist {
  private wishlistKey = 'wishlist';

  private wishlistSubject = new BehaviorSubject<Product[]>(
    this.loadWishlist()
  );

  wishlist$ = this.wishlistSubject.asObservable();

  private loadWishlist(): Product[] {
    try {
      const savedWishlist = localStorage.getItem(this.wishlistKey);
      return savedWishlist ? JSON.parse(savedWishlist) : [];
    } catch {
      return [];
    }
  }

  private saveWishlist(products: Product[]): void {
    localStorage.setItem(this.wishlistKey, JSON.stringify(products));
    this.wishlistSubject.next(products);
  }

  getWishlist(): Product[] {
    return this.wishlistSubject.value;
  }

  addToWishlist(product: Product): void {
    const wishlist = this.getWishlist();

    if (wishlist.some(item => item.id === product.id)) {
      return;
    }

    this.saveWishlist([...wishlist, product]);
  }

  removeFromWishlist(id: number): void {
    const wishlist = this.getWishlist().filter(item => item.id !== id);
    this.saveWishlist(wishlist);
  }

  isInWishlist(id: number): boolean {
    return this.getWishlist().some(item => item.id === id);
  }

  toggleWishlist(product: Product): void {
    if (this.isInWishlist(product.id)) {
      this.removeFromWishlist(product.id);
    } else {
      this.addToWishlist(product);
    }
  }

  getWishlistCount(): number {
    return this.getWishlist().length;
  }
}
