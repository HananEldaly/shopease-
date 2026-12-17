
import { Component, inject, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { CartService, CartItem } from '../../../services/cart';

interface CustomerDetails {
  fullName: string;
  email: string;
  phone: string;
  address: string;
  city: string;
  postalCode: string;
  notes: string;
}

@Component({
  selector: 'app-checkout',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterLink],
  templateUrl: './checkout.html',
  styleUrl: './checkout.css',
})
export class Checkout implements OnInit {
  private cartService = inject(CartService);
  private router = inject(Router);

  cartItems: CartItem[] = [];

  customer: CustomerDetails = {
    fullName: '',
    email: '',
    phone: '',
    address: '',
    city: '',
    postalCode: '',
    notes: '',
  };

  isSubmitting = false;
  paymentMethod = 'Cash on Delivery';

  ngOnInit(): void {
    this.cartItems = this.cartService.getCart();

    if (this.cartItems.length === 0) {
      this.router.navigate(['/cart']);
    }
  }

  get subtotal(): number {
    return this.cartItems.reduce(
      (total, item) => total + item.price * item.quantity,
      0
    );
  }

  get shipping(): number {
    return 0;
  }

  get total(): number {
    return this.subtotal + this.shipping;
  }

  placeOrder(): void {
    if (this.isSubmitting || this.cartItems.length === 0) {
      return;
    }

    this.isSubmitting = true;

    const order = {
      orderId: `SE-${Date.now()}`,
      orderDate: new Date().toISOString(),
      customer: { ...this.customer },
      items: [...this.cartItems],
      subtotal: this.subtotal,
      shipping: this.shipping,
      total: this.total,
      paymentMethod: this.paymentMethod,
      status: 'Pending',
    };

    const savedOrders = JSON.parse(
      localStorage.getItem('orders') || '[]'
    );

    savedOrders.unshift(order);

    localStorage.setItem('orders', JSON.stringify(savedOrders));
    localStorage.setItem('latestOrder', JSON.stringify(order));

    this.cartService.clearCart();

    this.router.navigate(['/order-success']);
  }
}
