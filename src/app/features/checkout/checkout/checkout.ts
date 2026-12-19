
import {
  Component,
  inject,
  OnInit,
  ChangeDetectorRef,
  DestroyRef
} from '@angular/core';

import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';

import { CartService, CartItem } from '../../../services/cart';
import { TranslatePipe } from '@ngx-translate/core';

import { switchMap } from 'rxjs';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';

import { LanguageService } from '../../../services/language';

import {
  ProductTranslationService,
  ProductTranslation
} from '../../../services/product-translation';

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
  imports: [
    CommonModule,
    FormsModule,
    RouterLink,
    TranslatePipe
  ],
  templateUrl: './checkout.html',
  styleUrl: './checkout.css',
})
export class Checkout implements OnInit {

  private cartService = inject(CartService);
  private router = inject(Router);
  private languageService = inject(LanguageService);
  private productTranslationService = inject(ProductTranslationService);
  private cdr = inject(ChangeDetectorRef);
  private destroyRef = inject(DestroyRef);

  cartItems: CartItem[] = [];

  private translations: Record<string, ProductTranslation> = {};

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

    this.listenToLanguageChanges();

    this.loadCart();

    if (this.cartItems.length === 0) {
      this.router.navigate(['/cart']);
    }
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

        this.loadCart();

      });
  }

  // Load translated cart items for display
  loadCart(): void {

    const originalItems = this.cartService.getCart();

    this.cartItems = originalItems.map(item => {

      const translation = this.translations[item.id.toString()];

      return {
        ...item,
        title: translation?.title || item.title
      };

    });

    this.cdr.markForCheck();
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

    // Get original cart data, not translated display data
    const originalCartItems = this.cartService.getCart();

    const order = {
      orderId: `SE-${Date.now()}`,
      orderDate: new Date().toISOString(),
      customer: { ...this.customer },
      items: [...originalCartItems],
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
