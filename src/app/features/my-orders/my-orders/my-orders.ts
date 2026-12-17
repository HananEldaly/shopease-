
import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';

interface OrderItem {
  id: number;
  title: string;
  price: number;
  thumbnail: string;
  quantity: number;
}

interface Order {
  orderId: string;
  orderDate: string;
  items: OrderItem[];
  subtotal: number;
  shipping: number;
  total: number;
  paymentMethod: string;
  status: string;
}

@Component({
  selector: 'app-my-orders',
  standalone: true,
  imports: [CommonModule, RouterLink],
  templateUrl: './my-orders.html',
  styleUrl: './my-orders.css',
})
export class MyOrders implements OnInit {
  orders: Order[] = [];

  ngOnInit(): void {
    this.loadOrders();
  }

  loadOrders(): void {
    try {
      this.orders = JSON.parse(
        localStorage.getItem('orders') || '[]'
      );
    } catch {
      this.orders = [];
    }
  }

  getTotalItems(order: Order): number {
    return order.items.reduce(
      (total, item) => total + item.quantity,
      0
    );
  }
}
