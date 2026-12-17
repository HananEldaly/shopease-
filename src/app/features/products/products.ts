
import {
  Component,
  inject,
  OnInit,
  AfterViewInit,
  OnDestroy,
  ChangeDetectorRef,
  ElementRef,
  ViewChild
} from '@angular/core';

import { FormsModule } from '@angular/forms';
import { ActivatedRoute, RouterLink } from '@angular/router';

import { ProductsService } from '../../services/products';
import { Product, ProductCategory } from '../../models/product';
import { CartService } from '../../services/cart';
import { Wishlist } from '../../services/wishlist';

@Component({
  selector: 'app-products',
  imports: [FormsModule, RouterLink],
  templateUrl: './products.html',
  styleUrl: './products.css',
})
export class Products implements OnInit, AfterViewInit, OnDestroy {
  private cdr = inject(ChangeDetectorRef);
  private productsService = inject(ProductsService);
  private route = inject(ActivatedRoute);
  private cartService = inject(CartService);
  private wishlistService = inject(Wishlist);

  cartMessage = '';
  private toastTimeout?: ReturnType<typeof setTimeout>;
  private loadMoreTimeout?: ReturnType<typeof setTimeout>;

  products: Product[] = [];
  categories: ProductCategory[] = [];

  loading = false;
  loadingMore = false;
  errorMessage = '';

  // Search and Filter
  searchTerm = '';
  selectedCategory = 'All';
  sortBy = 'default';

  // Dropdowns
  activeDropdown: 'category' | 'sort' | null = null;

  // Progressive Products Loading
  visibleCount = 8;
  readonly pageSize = 8;

  private observer?: IntersectionObserver;
  private loadMoreElement?: HTMLElement;

  @ViewChild('loadMoreTrigger')
  set loadMoreTrigger(element: ElementRef<HTMLElement> | undefined) {
    if (element) {
      this.loadMoreElement = element.nativeElement;
      this.observer?.observe(element.nativeElement);
    } else {
      if (this.loadMoreElement) {
        this.observer?.unobserve(this.loadMoreElement);
      }

      this.loadMoreElement = undefined;
    }
  }

  ngOnInit(): void {
    this.route.queryParamMap.subscribe(params => {
      this.selectedCategory = params.get('category') || 'All';
      this.resetVisibleProducts();
    });

    this.loadProducts();
    this.loadCategories();
  }

  ngAfterViewInit(): void {
    this.observer = new IntersectionObserver(
      (entries) => {
        const entry = entries[0];

        if (entry.isIntersecting) {
          this.loadMoreProducts();
        }
      },
      {
        root: null,
        rootMargin: '200px',
        threshold: 0
      }
    );

    if (this.loadMoreElement) {
      this.observer.observe(this.loadMoreElement);
    }
  }

  ngOnDestroy(): void {
    this.observer?.disconnect();

    if (this.toastTimeout) {
      clearTimeout(this.toastTimeout);
    }

    if (this.loadMoreTimeout) {
      clearTimeout(this.loadMoreTimeout);
    }
  }

  // Load Products
  loadProducts(): void {
    this.loading = true;
    this.errorMessage = '';
    this.visibleCount = this.pageSize;
    this.cdr.markForCheck();

    this.productsService.getProducts().subscribe({
      next: (response) => {
        this.products = response.products;
        this.visibleCount = this.pageSize;
        this.loading = false;
        this.cdr.markForCheck();
      },
      error: (err) => {
        console.error('API ERROR:', err);
        this.errorMessage = 'Something went wrong. Please try again.';
        this.loading = false;
        this.cdr.markForCheck();
      }
    });
  }

  // Load Categories
  loadCategories(): void {
    this.productsService.getCategories().subscribe({
      next: (response) => {
        this.categories = response;
        this.cdr.markForCheck();
      },
      error: (err) => {
        console.error('Categories Error:', err);
      }
    });
  }

  // Dropdowns
  toggleDropdown(dropdown: 'category' | 'sort'): void {
    this.activeDropdown =
      this.activeDropdown === dropdown ? null : dropdown;
  }

  closeCategoryDropdown(): void {
    this.activeDropdown = null;
  }

  selectCategory(category: string): void {
    this.selectedCategory = category;
    this.activeDropdown = null;
    this.resetVisibleProducts();
  }

  getSelectedCategoryName(): string {
    if (this.selectedCategory === 'All') {
      return 'All Categories';
    }

    return this.getCategoryName(this.selectedCategory);
  }

  selectSort(value: string): void {
    this.sortBy = value;
    this.activeDropdown = null;
    this.resetVisibleProducts();
  }

  getSelectedSortName(): string {
    switch (this.sortBy) {
      case 'lowToHigh':
        return 'Price: Low to High';

      case 'highToLow':
        return 'Price: High to Low';

      default:
        return 'Default Sorting';
    }
  }

  // Search
  onSearchChange(event: Event): void {
    const input = event.target as HTMLInputElement;
    this.searchTerm = input.value;
    this.resetVisibleProducts();
  }

  // Progressive Loading
  get visibleProducts(): Product[] {
    return this.filteredProducts.slice(0, this.visibleCount);
  }

  get hasMoreProducts(): boolean {
    return this.visibleCount < this.filteredProducts.length;
  }

  loadMoreProducts(): void {
    if (
      !this.hasMoreProducts ||
      this.loading ||
      this.loadingMore
    ) {
      return;
    }

    this.loadingMore = true;
    this.cdr.markForCheck();

    // Show skeletons briefly before revealing the next products
    this.loadMoreTimeout = setTimeout(() => {
      this.visibleCount = Math.min(
        this.visibleCount + this.pageSize,
        this.filteredProducts.length
      );

      this.loadingMore = false;
      this.cdr.markForCheck();
    }, 700);
  }

  resetVisibleProducts(): void {
    if (this.loadMoreTimeout) {
      clearTimeout(this.loadMoreTimeout);
      this.loadMoreTimeout = undefined;
    }

    this.visibleCount = this.pageSize;
    this.loadingMore = false;
    this.cdr.markForCheck();
  }

  // Cart
  addToCart(product: Product): void {
    this.cartService.addToCart(product);
    this.showCartToast(product.title);
  }

  // Wishlist
  toggleWishlist(product: Product): void {
    this.wishlistService.toggleWishlist(product);
    this.cdr.markForCheck();
  }

  isInWishlist(productId: number): boolean {
    return this.wishlistService.isInWishlist(productId);
  }

  // Cart Toast
  showCartToast(productName: string): void {
    this.cartMessage = `${productName} added successfully!`;

    if (this.toastTimeout) {
      clearTimeout(this.toastTimeout);
    }

    this.cdr.markForCheck();

    this.toastTimeout = setTimeout(() => {
      this.cartMessage = '';
      this.cdr.markForCheck();
    }, 3000);
  }

  // Category Name
  getCategoryName(slug: string): string {
    return this.categories.find(
      category => category.slug === slug
    )?.name || slug;
  }

  // Filtered and Sorted Products
  get filteredProducts(): Product[] {
    let result = this.products.filter(product => {
      const matchesSearch = product.title
        .toLowerCase()
        .includes(this.searchTerm.toLowerCase());

      const matchesCategory =
        this.selectedCategory === 'All' ||
        product.category === this.selectedCategory;

      return matchesSearch && matchesCategory;
    });

    if (this.sortBy === 'lowToHigh') {
      result.sort((a, b) => a.price - b.price);
    }

    if (this.sortBy === 'highToLow') {
      result.sort((a, b) => b.price - a.price);
    }

    return result;
  }
}
