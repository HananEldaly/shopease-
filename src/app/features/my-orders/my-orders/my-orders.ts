
import {
  Component,
  OnInit,
  inject,
  ChangeDetectorRef,
  DestroyRef
} from '@angular/core';

import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';
import { TranslatePipe } from '@ngx-translate/core';

import { switchMap, map } from 'rxjs';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';

import { LanguageService } from '../../../services/language';
import { ProductTranslationService } from '../../../services/product-translation';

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
  imports: [CommonModule, RouterLink, TranslatePipe],
  templateUrl: './my-orders.html',
  styleUrl: './my-orders.css',
})
export class MyOrders implements OnInit {
  private languageService = inject(LanguageService);
  private productTranslationService = inject(ProductTranslationService);
  private cdr = inject(ChangeDetectorRef);
  private destroyRef = inject(DestroyRef);

  orders: Order[] = [];

  // الطلبات الأصلية المحفوظة في localStorage
  private originalOrders: Order[] = [];

  ngOnInit(): void {
    this.loadOrders();
    this.listenToLanguageChanges();
  }

  loadOrders(): void {
    try {
      this.originalOrders = JSON.parse(
        localStorage.getItem('orders') || '[]'
      );
    } catch {
      this.originalOrders = [];
    }

    this.orders = [...this.originalOrders];
  }

  listenToLanguageChanges(): void {
    this.languageService.language$
      .pipe(
        switchMap(language =>
          this.productTranslationService
            .getTranslations(language)
            .pipe(
              map(translations =>
                this.originalOrders.map(order => ({
                  ...order,
                  items: order.items.map(item => {
                    const translation = translations[String(item.id)];

                    return {
                      ...item,
                      title: translation?.title || item.title
                    };
                  })
                }))
              )
            )
        ),
        takeUntilDestroyed(this.destroyRef)
      )
      .subscribe(translatedOrders => {
        this.orders = translatedOrders;
        this.cdr.markForCheck();
      });
  }

  getTotalItems(order: Order): number {
    return order.items.reduce(
      (total, item) => total + item.quantity,
      0
    );
  }
}
