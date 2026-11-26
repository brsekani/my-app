"use client";

import { useState } from "react";
import Image from "next/image";
import { useFormik } from "formik";
import * as Yup from "yup";

import check from "@/assets/svgs/check.svg";
import close from "@/assets/svgs/close.svg";
import editImage from "@/assets/svgs/edit.svg";
import deleteImage from "@/assets/svgs/delete-red.svg";

interface CategoryRowProps {
  name: string;
  count: number;
  onSave?: (name: string) => Promise<void> | void;
  onDelete?: () => Promise<void> | void;
}

const categorySchema = Yup.object({
  name: Yup.string()
    .trim()
    .required("Category name is required")
    .min(2, "Use at least 2 characters")
    .max(50, "Category name cannot exceed 50 characters"),
});

export default function CategoryRow({
  name,
  count,
  onSave,
  onDelete,
}: CategoryRowProps) {
  const [editing, setEditing] = useState(false);

  const formik = useFormik({
    initialValues: { name },
    enableReinitialize: true,
    validationSchema: categorySchema,
    onSubmit: async (values, { setSubmitting }) => {
      try {
        await onSave?.(values.name.trim());
        setEditing(false);
      } catch (error) {
        console.error("Failed to update category:", error);
      } finally {
        setSubmitting(false);
      }
    },
  });

  const cancelEditing = () => {
    formik.resetForm();
    setEditing(false);
  };

  const handleDelete = async () => {
    try {
      await onDelete?.();
    } catch (error) {
      console.error("Failed to delete category:", error);
    }
  };

  return (
    <div className="px-5 py-4 border border-[#E5E5E5] bg-[#E5E5E533] rounded-[8px] text-[#777777] text-[14px] flex items-center justify-between gap-4">
      {editing ? (
        <form
          onSubmit={formik.handleSubmit}
          className="flex flex-1 items-start gap-3"
          noValidate
        >
          <div className="flex-1 min-w-0">
            <input
              name="name"
              value={formik.values.name}
              onChange={formik.handleChange}
              onBlur={formik.handleBlur}
              maxLength={50}
              autoFocus
              aria-label="Category name"
              className="w-full rounded border border-[#E5E5E5] bg-white px-3 py-2 text-[#111111] outline-none focus:border-[#68DB25]"
            />

            {formik.touched.name && formik.errors.name && (
              <p className="mt-1 text-xs text-red-500">{formik.errors.name}</p>
            )}
          </div>

          <div className="flex items-center gap-3 pt-2">
            <button
              type="submit"
              disabled={formik.isSubmitting}
              aria-label="Save category"
              title="Save"
              className="disabled:opacity-50"
            >
              <Image src={check} alt="" className="h-4 w-4" />
            </button>

            <button
              type="button"
              onClick={cancelEditing}
              aria-label="Cancel editing"
              title="Cancel"
            >
              <Image src={close} alt="" className="h-4 w-4" />
            </button>
          </div>
        </form>
      ) : (
        <>
          <span className="break-words text-[#111111]">{name}</span>

          <div className="flex shrink-0 items-center gap-3">
            <span>{count}</span>

            <button
              type="button"
              onClick={() => setEditing(true)}
              aria-label={`Edit ${name}`}
              title="Edit category"
            >
              <Image src={editImage} alt="" className="h-4 w-4" />
            </button>

            <button
              type="button"
              onClick={handleDelete}
              aria-label={`Delete ${name}`}
              title="Delete category"
            >
              <Image src={deleteImage} alt="" className="h-4 w-4" />
            </button>
          </div>
        </>
      )}
    </div>
  );
}
