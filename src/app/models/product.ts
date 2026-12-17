
export interface Product {
  id: number;
  title: string;
  description: string;
  price: number;
  rating: number;
  category: string;
  thumbnail: string;

  images?: string[];
  brand?: string;
  stock?: number;
  discountPercentage?: number;
  availabilityStatus?: string;
  warrantyInformation?: string;
  shippingInformation?: string;
  returnPolicy?: string;
}

export interface ProductCategory {
  slug: string;
  name: string;
  url: string;
}
