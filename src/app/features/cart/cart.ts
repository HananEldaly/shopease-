
import { Component, OnInit, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';
import { LucideAngularModule, Trash2 } from 'lucide-angular';
import { CartService, } from '../../services/cart';

interface CartItem {
  id: number;
  title: string;
  price: number;
  thumbnail: string;
  quantity: number;
}

@Component({
  selector: 'app-cart',
  standalone: true,
  imports: [CommonModule, RouterLink, LucideAngularModule],
  templateUrl: './cart.html',
  styleUrl: './cart.css',
})
export class Cart implements OnInit {
  readonly Trash2 = Trash2;
private cartService = inject(CartService);
  cartItems: CartItem[] = [];

  ngOnInit(): void {
    this.loadCart();
  }

  // Get cart items from localStorage
 loadCart(): void {
  this.cartItems = this.cartService.getCart();
}


 increaseQuantity(item: CartItem): void {
  this.cartService.updateQuantity(item.id, item.quantity + 1);
  this.loadCart();
}

decreaseQuantity(item: CartItem): void {
  if (item.quantity > 1) {
    this.cartService.updateQuantity(item.id, item.quantity - 1);
    this.loadCart();
  }
}

removeItem(id: number): void {
  this.cartService.removeItem(id);
  this.loadCart();
}

  // Calculate subtotal
  get subtotal(): number {
    return this.cartItems.reduce(
      (total, item) => total + item.price * item.quantity,
      0
    );
  }

  // Calculate total
  get total(): number {
    return this.subtotal;
  }
}
