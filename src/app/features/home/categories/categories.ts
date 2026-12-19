import {
  Component,
  inject,
  OnInit,
  ChangeDetectorRef
} from '@angular/core';

import { ProductsService } from '../../../services/products';
import { ProductCategory } from '../../../models/product';
import { Router } from '@angular/router';
import { Reveal } from '../../../shared/directives/reveal';
import { TranslatePipe } from '@ngx-translate/core';

@Component({
  selector: 'app-categories',
  imports: [Reveal, TranslatePipe],
  templateUrl: './categories.html',
  styleUrl: './categories.css',
})
export class Categories implements OnInit {
  private router = inject(Router);
  private productsService = inject(ProductsService);
  private cdr = inject(ChangeDetectorRef);

  categories: ProductCategory[] = [];

  loading = false;
  errorMessage = '';

  ngOnInit(): void {
    this.loadCategories();
  }

  getCategoryImage(slug: string): string {
    const images: { [key: string]: string } = {
      beauty:
        'https://images.unsplash.com/photo-1596462502278-27bfdc403348?auto=format&fit=crop&w=800&q=80',
      fragrances:
        'https://images.unsplash.com/photo-1594035910387-fea47794261f?auto=format&fit=crop&w=800&q=80',
      furniture:
        'https://images.unsplash.com/photo-1555041469-a586c61ea9bc?auto=format&fit=crop&w=800&q=80',
      groceries:
        'https://images.unsplash.com/photo-1542838132-92c53300491e?auto=format&fit=crop&w=800&q=80'
    };

    return images[slug] || images['beauty'];
  }

  goToCategory(category: string): void {
    this.router.navigate(['/products'], {
      queryParams: { category: category }
    });
  }

  loadCategories(): void {
    this.loading = true;

    this.productsService.getCategories().subscribe({
      next: (response) => {
        this.categories = response;
        this.loading = false;
        this.cdr.markForCheck();
      },

      error: (error) => {
        console.error('Categories API Error:', error);
        this.errorMessage = 'HOME.CATEGORIES.ERROR';
        this.loading = false;
        this.cdr.markForCheck();
      }
    });
  }
}