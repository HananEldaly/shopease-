
import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, of } from 'rxjs';
import { catchError, shareReplay } from 'rxjs/operators';

import { AppLanguage } from './language';

export interface ProductTranslation {
  title?: string;
  description?: string;
  brand?: string;
  shippingInformation?: string;
  warrantyInformation?: string;
  returnPolicy?: string;
}

export type ProductTranslations = Record<string, ProductTranslation>;

@Injectable({
  providedIn: 'root'
})
export class ProductTranslationService {

  private http = inject(HttpClient);

  private translationsCache: Partial<
    Record<AppLanguage, Observable<ProductTranslations>>
  > = {};

  getTranslations(language: AppLanguage): Observable<ProductTranslations> {

    // English uses the original API data
    if (language === 'en') {
      return of({});
    }

    // Load Arabic translations only once
    if (!this.translationsCache[language]) {

      this.translationsCache[language] = this.http
        .get<ProductTranslations>(`/i18n/products-${language}.json`)
        .pipe(
          catchError(error => {
            console.error('Product translations error:', error);
            return of({});
          }),
          shareReplay(1)
        );
    }

    return this.translationsCache[language]!;
  }
}
