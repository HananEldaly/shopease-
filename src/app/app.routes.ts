
import { Routes } from '@angular/router';
import { Home } from '../../src/app/features/home/home/home';
import { Products } from './features/products/products';
import { ProductDetails } from './features/products/product-details/product-details';
import { Cart } from './features/cart/cart';
import { WishlistPage } from './features/wishlist/wishlist';
import { Checkout } from './features/checkout/checkout/checkout';
import { OrderSuccess } from './features/order-success/order-success/order-success';
import { MyOrders } from './features/my-orders/my-orders/my-orders';
export const routes: Routes = [
  {
    path: '',
    component: Home,
  },
  {
    path: 'wishlist',
    component: WishlistPage,
  },
  {
    path: 'cart',
    component: Cart,
  },
  {
    path: 'checkout',
    component: Checkout,
  },
  {
    path: 'products/:id',
    component: ProductDetails,
  },
  {
    path: 'products',
    component: Products,
  },
  {
    path: 'order-success',
    component: OrderSuccess,
  },
  {
    path: 'my-orders',
    component: MyOrders,
  },
  {
    path: '**',
    redirectTo: '',
  },
];
