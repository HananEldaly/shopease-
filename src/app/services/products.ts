
import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { Product, ProductCategory } from '../models/product';

interface ProductsResponse {
  products: Product[];
  total: number;
  skip: number;
  limit: number;
}

@Injectable({
  providedIn: 'root'
})
export class ProductsService {

  private http = inject(HttpClient);

  private apiUrl = 'https://dummyjson.com/products';

  getProducts(): Observable<ProductsResponse> {
  return this.http.get<ProductsResponse>(
    `${this.apiUrl}?limit=0`
  );
}
  getCategories(): Observable<ProductCategory[]> {
  return this.http.get<ProductCategory[]>(
    `${this.apiUrl}/categories`
  );
}

getProductById(id: number): Observable<Product> {
  return this.http.get<Product>(`${this.apiUrl}/${id}`);
}

}
