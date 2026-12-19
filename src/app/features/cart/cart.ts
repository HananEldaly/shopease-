
import {
  Component,
  OnInit,
  inject,
  ChangeDetectorRef,
  DestroyRef
} from '@angular/core';

import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';
import { LucideAngularModule, Trash2 } from 'lucide-angular';
import { TranslatePipe } from '@ngx-translate/core';

import { switchMap } from 'rxjs';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';

import { CartService } from '../../services/cart';
import { LanguageService } from '../../services/language';

import {
  ProductTranslationService,
  ProductTranslation
} from '../../services/product-translation';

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
  imports: [
    CommonModule,
    RouterLink,
    LucideAngularModule,
    TranslatePipe
  ],
  templateUrl: './cart.html',
  styleUrl: './cart.css',
})
export class Cart implements OnInit {

  readonly Trash2 = Trash2;

  private cartService = inject(CartService);
  private languageService = inject(LanguageService);
  private productTranslationService = inject(ProductTranslationService);
  private cdr = inject(ChangeDetectorRef);
  private destroyRef = inject(DestroyRef);

  cartItems: CartItem[] = [];

  private translations: Record<string, ProductTranslation> = {};

  ngOnInit(): void {
    this.listenToLanguageChanges();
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

  // Load Cart with translated product names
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

  get subtotal(): number {

    return this.cartItems.reduce(
      (total, item) => total + item.price * item.quantity,
      0
    );
  }

  get total(): number {
    return this.subtotal;
  }
}
