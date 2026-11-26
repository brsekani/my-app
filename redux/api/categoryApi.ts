import { baseApi } from "@/redux/api/baseApi";
import {
  Category,
  CreateCategoryRequest,
  CreateCategoryResponse,
  GetCategoriesResponse,
} from "@/types/category";

export const categoryApi = baseApi.injectEndpoints({
  endpoints: (builder) => ({
    createCategory: builder.mutation<
      CreateCategoryResponse,
      CreateCategoryRequest
    >({
      query: (body) => ({
        url: "/customer/categories",
        method: "POST",
        body,
      }),
      invalidatesTags: ["Category"],
    }),

    getCategories: builder.query<GetCategoriesResponse, void>({
      query: () => ({
        url: "/customer/categories",
        method: "GET",
      }),
      providesTags: ["Category"],
    }),

    deleteCategory: builder.mutation<{ code: number; message: string }, string>(
      {
        query: (id) => ({
          url: `/customer/categories/${encodeURIComponent(id)}`,
          method: "DELETE",
        }),
        invalidatesTags: ["Category"],
      },
    ),

    updateCategory: builder.mutation<
      {
        code: number;
        message: string;
        data: {
          category: Category;
        };
      },
      {
        id: string;
        name: string;
      }
    >({
      query: ({ id, name }) => ({
        url: `/customer/categories/${encodeURIComponent(id)}`,
        method: "PUT",
        body: { name: name.trim() },
      }),
      invalidatesTags: ["Category"],
    }),
  }),
});

export const {
  useCreateCategoryMutation,
  useGetCategoriesQuery,
  useUpdateCategoryMutation,
  useDeleteCategoryMutation,
} = categoryApi;
