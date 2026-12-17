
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
  X
} from 'lucide-angular';

import { AsyncPipe } from '@angular/common';
import { filter } from 'rxjs';

import { CartService } from '../../services/cart';
import { Wishlist } from '../../services/wishlist';

@Component({
  selector: 'app-navbar',
  imports: [
    RouterLink,
    RouterLinkActive,
    LucideAngularModule,
    AsyncPipe
  ],
  templateUrl: './navbar.html',
  styleUrl: './navbar.css',
})
export class Navbar {
  readonly ShoppingCart = ShoppingCart;
  readonly Heart = Heart;
  readonly Menu = Menu;
  readonly X = X;

  private cartService = inject(CartService);
  private wishlistService = inject(Wishlist);
  private router = inject(Router);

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
}
