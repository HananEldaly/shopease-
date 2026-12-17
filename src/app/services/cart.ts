
import { Injectable } from '@angular/core';
import { BehaviorSubject, map } from 'rxjs';
import { Product } from '../models/product';

export interface CartItem {
  id: number;
  title: string;
  price: number;
  thumbnail: string;
  quantity: number;
}

@Injectable({
  providedIn: 'root'
})
export class CartService {

  private cartKey = 'cart';

  private cartSubject = new BehaviorSubject<CartItem[]>(this.loadSavedCart());

  cartItems$ = this.cartSubject.asObservable();

  cartCount$ = this.cartItems$.pipe(
    map(items =>
      items.reduce((count, item) => count + item.quantity, 0)
    )
  );

  private loadSavedCart(): CartItem[] {
    try {
      const savedCart = localStorage.getItem(this.cartKey);
      return savedCart ? JSON.parse(savedCart) : [];
    } catch {
      return [];
    }
  }

  getCart(): CartItem[] {
    return this.cartSubject.value;
  }

  private saveCart(cart: CartItem[]): void {
    localStorage.setItem(this.cartKey, JSON.stringify(cart));
    this.cartSubject.next(cart);
  }

  addToCart(product: Product, quantity: number = 1): void {
    const cart = [...this.getCart()];

    const existingItem = cart.find(item => item.id === product.id);

    if (existingItem) {
      existingItem.quantity += quantity;
    } else {
      cart.push({
        id: product.id,
        title: product.title,
        price: product.price,
        thumbnail: product.thumbnail,
        quantity
      });
    }

    this.saveCart(cart);
  }

  removeItem(id: number): void {
    const cart = this.getCart().filter(item => item.id !== id);
    this.saveCart(cart);
  }

  updateQuantity(id: number, quantity: number): void {
    const cart = this.getCart().map(item =>
      item.id === id ? { ...item, quantity } : item
    );

    this.saveCart(cart);
  }
  clearCart(): void {
  this.saveCart([]);
}
}
