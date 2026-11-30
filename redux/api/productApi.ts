import {
  CreateProductResponse,
  GetProductResponse,
  GetProductsResponse,
} from "@/types/Product";
import { baseApi } from "./baseApi";

export const productApi = baseApi.injectEndpoints({
  endpoints: (builder) => ({
    getProducts: builder.query<
      GetProductsResponse,
      {
        page?: number;
        per_page?: number;
        search?: string;
        category_id?: string;
      }
    >({
      query: ({ page = 1, per_page = 10, search = "", category_id } = {}) => {
        const params = new URLSearchParams({
          page: String(page),
          per_page: String(per_page),
          search,
        });

        if (category_id) {
          params.set("category_id", category_id);
        }

        return {
          url: `/customer/store/products?${params.toString()}`,
          method: "GET",
        };
      },

      providesTags: (result) =>
        result
          ? [
              ...result.data.products.map(({ id }) => ({
                type: "Product" as const,
                id,
              })),
              { type: "Product", id: "LIST" },
            ]
          : [{ type: "Product", id: "LIST" }],
    }),

    createProduct: builder.mutation<CreateProductResponse, FormData>({
      query: (formData) => ({
        url: "/customer/store/products",
        method: "POST",
        body: formData,
      }),
      invalidatesTags: [{ type: "Product", id: "LIST" }],
    }),

    getProductById: builder.query<GetProductResponse, string>({
      query: (id) => ({
        url: `/customer/store/products/${id}`,
        method: "GET",
      }),

      providesTags: (_result, _error, id) => [{ type: "Product", id }],
    }),

    updateProduct: builder.mutation<
      CreateProductResponse,
      { id: string; formData: FormData }
    >({
      query: ({ id, formData }) => ({
        url: `/customer/store/products/${id}`,
        method: "PUT",
        body: formData,
      }),
      invalidatesTags: (_result, _error, { id }) => [
        { type: "Product", id },
        { type: "Product", id: "LIST" },
      ],
    }),

    deleteProduct: builder.mutation<{ code: number; message: string }, string>({
      query: (id) => ({
        url: `/customer/store/products/${id}`,
        method: "DELETE",
      }),

      invalidatesTags: (_result, _error, id) => [
        { type: "Product", id },
        { type: "Product", id: "LIST" },
      ],
    }),
  }),
});

export const {
  useGetProductsQuery,
  useCreateProductMutation,
  useGetProductByIdQuery,
  useUpdateProductMutation,
  useDeleteProductMutation,
} = productApi;
