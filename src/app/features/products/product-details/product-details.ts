
import {
  Component,
  OnInit,
  inject,
  ChangeDetectorRef
} from '@angular/core';

import { DecimalPipe } from '@angular/common';
import { ActivatedRoute, RouterLink } from '@angular/router';

import { ProductsService } from '../../../services/products';
import { CartService } from '../../../services/cart';
import { Product } from '../../../models/product';

@Component({
  selector: 'app-product-details',
  imports: [RouterLink, DecimalPipe],
  templateUrl: './product-details.html',
  styleUrl: './product-details.css',
})
export class ProductDetails implements OnInit {

  private route = inject(ActivatedRoute);
  private productsService = inject(ProductsService);
  private cartService = inject(CartService);
  private cdr = inject(ChangeDetectorRef);

  product: Product | null = null;
  selectedImage = '';
  quantity = 1;

  loading = false;
  errorMessage = '';
  cartMessage = '';

  ngOnInit(): void {
    this.route.paramMap.subscribe(params => {
      const id = Number(params.get('id'));

      if (!id || !Number.isInteger(id)) {
        this.errorMessage = 'Invalid product ID.';
        return;
      }

      this.loadProduct(id);
    });
  }

  loadProduct(id: number): void {
    this.loading = true;
    this.errorMessage = '';
    this.product = null;
    this.cdr.markForCheck();

    this.productsService.getProductById(id).subscribe({
      next: (response) => {
        this.product = response;
        this.selectedImage = response.images?.[0] || response.thumbnail;
        this.loading = false;
        this.cdr.markForCheck();
      },
      error: (error) => {
        console.error('Product Details Error:', error);
        this.errorMessage = 'Product not found. Please try again.';
        this.loading = false;
        this.cdr.markForCheck();
      }
    });
  }

  increaseQuantity(): void {
    if (this.product && this.quantity < (this.product.stock ?? 1)) {
      this.quantity++;
    }
  }

  decreaseQuantity(): void {
    if (this.quantity > 1) {
      this.quantity--;
    }
  }

  addToCart(): void {
    if (!this.product) return;

    try {
      this.cartService.addToCart(this.product, this.quantity);

      this.cartMessage = `${this.product.title} added to cart!`;

      this.cdr.markForCheck();

    } catch (error) {
      console.error('Cart Error:', error);

      this.cartMessage = 'Could not add product to cart.';

      this.cdr.markForCheck();
    }
  }
}
