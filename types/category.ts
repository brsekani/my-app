export interface CreateCategoryRequest {
  name: string;
  description?: string | null;
  parent_id?: string | null;
}

export interface Category {
  id: string;
  store_id: string;
  parent_id: string | null;
  name: string;
  slug: string;
  description: string | null;
  products_count: number;
  created_at: string;
}

export interface CreateCategoryResponse {
  code: number;
  message: string;
  data: {
    category: Category;
  };
}

export interface Category {
  id: string;
  store_id: string;
  parent_id: string | null;
  name: string;
  slug: string;
  description: string | null;
  children: Category[];
  products_count: number;
  created_at: string;
}

export interface GetCategoriesResponse {
  code: number;
  message: string | null;
  data: {
    categories: Category[];
  };
}
