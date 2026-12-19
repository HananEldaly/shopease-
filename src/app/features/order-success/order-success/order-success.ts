import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';
import { TranslatePipe } from '@ngx-translate/core';

@Component({
  selector: 'app-order-success',
  standalone: true,
  imports: [CommonModule, RouterLink, TranslatePipe],
  templateUrl: './order-success.html',
  styleUrl: './order-success.css',
})
export class OrderSuccess implements OnInit {
  order: any = null;

  ngOnInit(): void {
    const savedOrder = localStorage.getItem('latestOrder');

    if (savedOrder) {
      try {
        this.order = JSON.parse(savedOrder);
      } catch {
        this.order = null;
      }
    }
  }
}