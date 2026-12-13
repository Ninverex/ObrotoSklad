export interface Product {
  id: number;
  sku: string;
  name: string;
  description: string;
  unit: string;
  price: number;
}

export interface CreateProductRequest {
  sku: string;
  name: string;
  description: string;
  unit: string;
  price: number;
}