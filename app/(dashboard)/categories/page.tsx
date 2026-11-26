"use client";

import Image from "next/image";
import back from "@/assets/svgs/back.svg";
import Link from "next/link";
import CategoryForm from "@/components/category/CategoryForm";
import check from "@/assets/svgs/check.svg";
import close from "@/assets/svgs/close-red.svg";
import editImage from "@/assets/svgs/edit.svg";
import deleteImage from "@/assets/svgs/delete-red.svg";
import CategoryRow from "@/components/category/CategoryRow";
import Modal from "@/components/Modal";
import { useState } from "react";
import DeleteCategoryModal from "@/components/modals/DeleteCategoryModal";
import {
  useDeleteCategoryMutation,
  useGetCategoriesQuery,
  useUpdateCategoryMutation,
} from "@/redux/api/categoryApi";
import { showToast } from "@/lib/toast";
import { Category } from "@/types/category";

export default function page() {
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [selectedCategory, setSelectedCategory] = useState<Category | null>(
    null,
  );

  const {
    data,
    isLoading: isLoadingcategories,
    isError,
    refetch,
  } = useGetCategoriesQuery();

  const [deleteCategory, { isLoading: isDeletingCategory }] =
    useDeleteCategoryMutation();

  const [updateCategory] = useUpdateCategoryMutation();

  console.log(data);
  const categories = data?.data?.categories;

  const handleDeleteCategory = async () => {
    if (!selectedCategory) return;

    try {
      const response = await deleteCategory(selectedCategory.id).unwrap();

      showToast.success(response.message || "Category deleted successfully.");

      setShowDeleteModal(false);
      setSelectedCategory(null);
    } catch (error: unknown) {
      const apiError = error as {
        data?: { message?: string };
      };

      showToast.error(apiError?.data?.message || "Failed to delete category.");
    }
  };

  return (
    <div className="space-y-6 leading-[100%]">
      <Link href={"/dashboard"} className="flex items-center md:gap-2 gap-1">
        <Image src={back} alt="back" />

        <p className="text-[16px] font-medium text-[#111111] underline">Back</p>
      </Link>

      <hr className="w-full border-[#E5E5E5]" />

      <div className="text-[14px]">
        <h6 className="text-[#111111] font-medium">MANAGE CATEGORIES</h6>
        <p className="text-[#777777]">
          Organise your products into categories to make your store easier to
          browse.
        </p>
      </div>

      <hr className="w-full border-[#E5E5E5]" />

      <div className="space-y-6">
        <h6 className="text-[#111111] font-medium text-[14px]">
          ADD NEW CATEGORY
        </h6>

        <CategoryForm />
      </div>

      <hr className="w-full border-[#E5E5E5]" />

      <div className="space-y-6">
        <div className="px-5 py-4 border border-[#E5E5E5] bg-[#E5E5E533] rounded-[8px] text-[#777777] text-[14px] leading-[100%] flex items-center justify-between">
          <span>Uncategorized</span> <span>10</span>
        </div>

        <div className="flex flex-col gap-3">
          {isLoadingcategories
            ? Array.from({ length: 5 }).map((_, index) => (
                <div
                  key={index}
                  className="flex items-center justify-between gap-4 rounded-lg border border-[#E5E5E5] bg-white px-4 py-3"
                >
                  {/* Category name */}
                  <div className="flex min-w-0 flex-1 items-center gap-3">
                    <div className="h-4 w-4 shrink-0 animate-pulse rounded bg-gray-200" />

                    <div className="min-w-0 flex-1 space-y-2">
                      <div
                        className={`h-3.5 animate-pulse rounded bg-gray-200 ${
                          index % 2 === 0 ? "w-32" : "w-24"
                        }`}
                      />
                      <div className="h-2.5 w-20 animate-pulse rounded bg-gray-100" />
                    </div>
                  </div>

                  {/* Product count */}
                  <div className="h-6 w-12 shrink-0 animate-pulse rounded-full bg-gray-100" />

                  {/* Action buttons */}
                  <div className="flex shrink-0 items-center gap-3">
                    <div className="h-8 w-8 animate-pulse rounded-full bg-gray-100" />
                    <div className="h-8 w-8 animate-pulse rounded-full bg-gray-100" />
                  </div>
                </div>
              ))
            : categories?.map((category) => (
                <CategoryRow
                  key={category.id}
                  name={category.name}
                  count={category.products_count ?? 0}
                  onSave={async (newName) => {
                    const name = newName.trim();

                    if (!name || name === category.name) return;

                    try {
                      const response = await updateCategory({
                        id: category.id,
                        name,
                      }).unwrap();

                      showToast.success(
                        response.message || "Category updated successfully.",
                      );
                    } catch (error: unknown) {
                      const apiError = error as {
                        data?: { message?: string };
                      };

                      showToast.error(
                        apiError.data?.message || "Failed to update category.",
                      );

                      throw error;
                    }
                  }}
                  onDelete={async () => {
                    setSelectedCategory(category);
                    setShowDeleteModal(true);
                  }}
                />
              ))}
        </div>
      </div>

      <Modal
        closeOnOverlayClick={false}
        open={showDeleteModal}
        onClose={() => setShowDeleteModal(false)}
        width="w-[640px]"
      >
        <DeleteCategoryModal
          loading={isDeletingCategory}
          onEdit={() => setShowDeleteModal(false)}
          onConfirm={handleDeleteCategory}
        />
      </Modal>
    </div>
  );
}
