
import { Injectable, inject } from '@angular/core';
import { TranslateService } from '@ngx-translate/core';
import { BehaviorSubject } from 'rxjs';

export type AppLanguage = 'en' | 'ar';

@Injectable({
  providedIn: 'root'
})
export class LanguageService {

  private translate = inject(TranslateService);

  private readonly storageKey = 'shopease-language';

  currentLanguage: AppLanguage = 'en';

  private languageSubject = new BehaviorSubject<AppLanguage>('en');

  language$ = this.languageSubject.asObservable();

  constructor() {
    this.translate.addLangs(['en', 'ar']);

    const savedLanguage = localStorage.getItem(this.storageKey);

    const initialLanguage: AppLanguage =
      savedLanguage === 'ar' ? 'ar' : 'en';

    this.setLanguage(initialLanguage);
  }

  setLanguage(language: AppLanguage): void {
    this.currentLanguage = language;

    this.languageSubject.next(language);

    this.translate.use(language);

    localStorage.setItem(this.storageKey, language);

    document.documentElement.lang = language;
    document.documentElement.dir = language === 'ar' ? 'rtl' : 'ltr';
  }

  toggleLanguage(): void {
    const newLanguage: AppLanguage =
      this.currentLanguage === 'en' ? 'ar' : 'en';

    this.setLanguage(newLanguage);
  }

  get isArabic(): boolean {
    return this.currentLanguage === 'ar';
  }
}
