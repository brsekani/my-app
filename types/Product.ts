export interface ProductCategory {
  id: string;
  store_id: string;
  parent_id: string | null;
  name: string;
  slug: string;
  description: string | null;
  created_at: string;
  children?: ProductCategory[];
  products_count?: number;
}

export interface Product {
  id: string;
  store_id: string;
  name: string;
  description: string;
  price: number;
  compare_at_price: number | null;
  stock_quantity: number;
  photo: string | null;
  photos: string[]; // extra images only; the main image is in `photo`
  status: "DRAFT" | "PUBLISHED" | "ARCHIVED";
  categories: ProductCategory[];
  created_at: string;
}

export interface Pagination {
  from: number | null;
  to: number | null;
  total: number;
  per_page: number;
  first_page: number;
  previous_page: number | null;
  current_page: number;
  next_page: number | null;
  last_page: number;
}

export interface GetProductsResponse {
  code: number;
  message: string;
  data: {
    products: Product[];
    pagination: Pagination;
  };
}

export interface GetProductResponse {
  code: number;
  message?: string;
  data: {
    product: Product;
  };
}

export interface CreateProductResponse {
  code: number;
  message: string;
  data: {
    product: {
      id: string;
      name: string;
      description: string | null;
      price: string;
      compare_at_price: string | null;
      stock_quantity: number;
      status: "DRAFT" | "PUBLISHED" | "ARCHIVED";
      photo: string | null;
      photos: string[];
      created_at: string;
    };
  };
}
