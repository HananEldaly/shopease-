
import { Component, inject } from '@angular/core';
import {
  RouterLink,
  RouterLinkActive,
  Router,
  NavigationEnd
} from '@angular/router';

import {
  LucideAngularModule,
  ShoppingCart,
  Heart,
  Menu,
  X,
  Languages
} from 'lucide-angular';

import { AsyncPipe } from '@angular/common';
import { filter } from 'rxjs';
import { TranslatePipe } from '@ngx-translate/core';
import { CartService } from '../../services/cart';
import { Wishlist } from '../../services/wishlist';
import { LanguageService } from '../../services/language';

@Component({
  selector: 'app-navbar',
  imports: [
    RouterLink,
    RouterLinkActive,
    LucideAngularModule,
    AsyncPipe,
     TranslatePipe
  ],
  templateUrl: './navbar.html',
  styleUrl: './navbar.css',
})
export class Navbar {
  readonly ShoppingCart = ShoppingCart;
  readonly Heart = Heart;
  readonly Menu = Menu;
  readonly X = X;
  readonly Languages = Languages;

  private cartService = inject(CartService);
  private wishlistService = inject(Wishlist);
  private router = inject(Router);

  languageService = inject(LanguageService);

  cartCount$ = this.cartService.cartCount$;
  wishlistCount$ = this.wishlistService.wishlist$;

  isMobileMenuOpen = false;
  activeFragment = '';

  constructor() {
    this.activeFragment = this.router.parseUrl(this.router.url).fragment || '';

    this.router.events
      .pipe(filter(event => event instanceof NavigationEnd))
      .subscribe(() => {
        this.activeFragment =
          this.router.parseUrl(this.router.url).fragment || '';
      });
  }

  toggleMobileMenu(): void {
    this.isMobileMenuOpen = !this.isMobileMenuOpen;
  }

  closeMobileMenu(): void {
    this.isMobileMenuOpen = false;
  }

  toggleLanguage(): void {
    this.languageService.toggleLanguage();
  }
}
