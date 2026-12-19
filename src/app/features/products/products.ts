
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
import { TranslatePipe } from '@ngx-translate/core';
import { switchMap } from 'rxjs';

import { ProductsService } from '../../services/products';
import { Product, ProductCategory } from '../../models/product';
import { CartService } from '../../services/cart';
import { Wishlist } from '../../services/wishlist';

import { LanguageService } from '../../services/language';
import {
  ProductTranslationService,
  ProductTranslation
} from '../../services/product-translation';

@Component({
  selector: 'app-products',
  standalone: true,
  imports: [FormsModule, RouterLink, TranslatePipe],
  templateUrl: './products.html',
  styleUrl: './products.css',
})
export class Products implements OnInit, AfterViewInit, OnDestroy {

  private cdr = inject(ChangeDetectorRef);
  private productsService = inject(ProductsService);
  private route = inject(ActivatedRoute);
  private cartService = inject(CartService);
  private wishlistService = inject(Wishlist);

  private languageService = inject(LanguageService);
  private productTranslationService = inject(ProductTranslationService);

  cartMessage = '';
  private toastTimeout?: ReturnType<typeof setTimeout>;
  private loadMoreTimeout?: ReturnType<typeof setTimeout>;

  products: Product[] = [];
  categories: ProductCategory[] = [];

  translations: Record<string, ProductTranslation> = {};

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
    this.listenToLanguageChanges();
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
        this.errorMessage = 'PRODUCTS.ERROR';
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

  // Listen to Language Changes
  listenToLanguageChanges(): void {
    this.languageService.language$
      .pipe(
        switchMap(language =>
          this.productTranslationService.getTranslations(language)
        )
      )
      .subscribe(translations => {
        this.translations = translations;
        this.resetVisibleProducts();
        this.cdr.markForCheck();
      });
  }

  // Get Translated Product
  getTranslatedProduct(product: Product): Product {

    const translation = this.translations[product.id.toString()];

    return {
      ...product,
      title: translation?.title || product.title,
      description: translation?.description || product.description,
      brand: translation?.brand || product.brand,
      shippingInformation:
        translation?.shippingInformation || product.shippingInformation,
      warrantyInformation:
        translation?.warrantyInformation || product.warrantyInformation,
      returnPolicy:
        translation?.returnPolicy || product.returnPolicy
    };
  }

  // Category Translation
  getCategoryTranslationKey(slug: string): string {
    return `PRODUCTS.CATEGORY_NAMES.${slug}`;
  }

  getSelectedCategoryName(): string {
    if (this.selectedCategory === 'All') {
      return 'PRODUCTS.ALL_CATEGORIES';
    }

    return this.getCategoryTranslationKey(this.selectedCategory);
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

  selectSort(value: string): void {
    this.sortBy = value;
    this.activeDropdown = null;
    this.resetVisibleProducts();
  }

  getSelectedSortName(): string {
    switch (this.sortBy) {
      case 'lowToHigh':
        return 'PRODUCTS.SORT.LOW_TO_HIGH';

      case 'highToLow':
        return 'PRODUCTS.SORT.HIGH_TO_LOW';

      default:
        return 'PRODUCTS.SORT.DEFAULT';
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
    return this.filteredProducts
      .slice(0, this.visibleCount)
      .map(product => this.getTranslatedProduct(product));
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

    const originalProduct = this.products.find(
      item => item.id === product.id
    );

    if (!originalProduct) return;

    this.cartService.addToCart(originalProduct);

    this.showCartToast(this.getTranslatedProduct(originalProduct).title);
  }

  // Wishlist
  toggleWishlist(product: Product): void {

    const originalProduct = this.products.find(
      item => item.id === product.id
    );

    if (!originalProduct) return;

    this.wishlistService.toggleWishlist(originalProduct);
    this.cdr.markForCheck();
  }

  isInWishlist(productId: number): boolean {
    return this.wishlistService.isInWishlist(productId);
  }

  // Cart Toast
  showCartToast(productName: string): void {
    this.cartMessage = productName;

    if (this.toastTimeout) {
      clearTimeout(this.toastTimeout);
    }

    this.cdr.markForCheck();

    this.toastTimeout = setTimeout(() => {
      this.cartMessage = '';
      this.cdr.markForCheck();
    }, 3000);
  }

  // Filtered and Sorted Products
  get filteredProducts(): Product[] {

    const search = this.searchTerm.trim().toLowerCase();

    let result = this.products.filter(product => {

      const translatedProduct = this.getTranslatedProduct(product);

      const matchesSearch =
        !search ||
        translatedProduct.title.toLowerCase().includes(search) ||
        product.title.toLowerCase().includes(search) ||
        translatedProduct.description?.toLowerCase().includes(search) ||
        product.description.toLowerCase().includes(search);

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
