
import { Component } from '@angular/core';
import { Navbar } from '../../../shared/navbar/navbar';
import { Hero } from '../../home/hero/hero';
import { Categories } from '../categories/categories';
import { FeaturedProducts } from '../featured-products/featured-products';
import { About } from '../about/about';

@Component({
  selector: 'app-home',
  imports: [Navbar, Hero, Categories, FeaturedProducts, About],
  templateUrl: './home.html',
  styleUrl: './home.css',
})
export class Home {}
