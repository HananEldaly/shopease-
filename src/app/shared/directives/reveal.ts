
import {
  Directive,
  ElementRef,
  AfterViewInit,
  OnDestroy
} from '@angular/core';

@Directive({
  selector: '[appReveal]',
})
export class Reveal implements AfterViewInit, OnDestroy {

  private observer?: IntersectionObserver;

  constructor(private element: ElementRef<HTMLElement>) {}

  ngAfterViewInit(): void {
    this.observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          this.element.nativeElement.classList.add('is-visible');

          // Show the element only once
          this.observer?.unobserve(this.element.nativeElement);
        }
      },
      {
        threshold: 0.15,
      }
    );

    this.observer.observe(this.element.nativeElement);
  }

  ngOnDestroy(): void {
    this.observer?.disconnect();
  }
}
