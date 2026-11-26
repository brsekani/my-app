"use client";

import { showToast } from "@/lib/toast";
import { useCreateCategoryMutation } from "@/redux/api/categoryApi";
import { categorySchema } from "@/schemas";
import { useFormik } from "formik";
import * as Yup from "yup";

export default function CategoryForm() {
  const [createCategory] = useCreateCategoryMutation();

  const formik = useFormik({
    initialValues: {
      name: "",
    },
    validationSchema: categorySchema,

    onSubmit: async (values, { resetForm, setSubmitting }) => {
      try {
        const result = await createCategory({
          name: values.name.trim(),
        }).unwrap();

        showToast.success(result.message || "Category created successfully.");

        resetForm();
      } catch (error: unknown) {
        const apiError = error as {
          data?: {
            message?: string;
            errors?: Record<string, string[]>;
          };
        };

        const message =
          apiError?.data?.message ||
          "Failed to create category. Please try again.";

        showToast.error(message);
      } finally {
        setSubmitting(false);
      }
    },
  });

  return (
    <form onSubmit={formik.handleSubmit} className="w-full" noValidate>
      <div className="w-full flex items-start gap-2">
        <div className="flex-1 min-w-0">
          <input
            id="name"
            name="name"
            type="text"
            placeholder="New category name"
            value={formik.values.name}
            onChange={formik.handleChange}
            onBlur={formik.handleBlur}
            maxLength={50}
            aria-invalid={formik.touched.name && Boolean(formik.errors.name)}
            aria-describedby={
              formik.touched.name && formik.errors.name
                ? "category-name-error"
                : undefined
            }
            className={`w-full p-2 bg-[#F5F5F599] text-[14px] text-[#777777] outline-none border rounded-sm transition-colors ${
              formik.touched.name && formik.errors.name
                ? "border-red-500"
                : "border-transparent focus:border-[#68DB25]"
            }`}
          />

          {formik.touched.name && formik.errors.name && (
            <p id="category-name-error" className="mt-1 text-xs text-red-500">
              {formik.errors.name}
            </p>
          )}
        </div>

        <button
          type="submit"
          disabled={formik.isSubmitting}
          className="px-[18px] w-fit text-nowrap py-1.5 bg-[#68DB25] hover:bg-[#5fc522] disabled:opacity-60 disabled:cursor-not-allowed rounded-full text-[14px] font-medium text-[#111111] transition-colors"
        >
          {formik.isSubmitting ? "Adding..." : "Add Category"}
        </button>
      </div>
    </form>
  );
}
