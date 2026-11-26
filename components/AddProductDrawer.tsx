"use client";

import Image from "next/image";
import close from "@/assets/svgs/close.svg";
import { FormikProvider, useFormik } from "formik";
import { useRef } from "react";

import Badge from "@/components/Badge";
import addGreen from "@/assets/svgs/add-green.svg";
import pictureIcon from "@/assets/svgs/picture.svg";
import addIcon from "@/assets/svgs/add.svg";
import removeImage from "@/assets/svgs/remove-image.svg";
import CustomAmountInput from "@/components/CustomAmountInput";
import Link from "next/link";
import { productSchema } from "@/schemas";
import { useRouter } from "next/navigation";
import { useCreateProductMutation } from "@/redux/api/productApi";
import { generateProductDescription } from "@/utils/generateProductDescription";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "./ui/select";
import { useGetCategoriesQuery } from "@/redux/api/categoryApi";
import { showToast } from "@/lib/toast";

type AddProductDrawerProps = {
  onClose: () => void;
};

export default function AddProductDrawer({ onClose }: AddProductDrawerProps) {
  const [createProduct, { isLoading }] = useCreateProductMutation();
  const inputRef = useRef<HTMLInputElement | null>(null);
  const router = useRouter();

  const {
    data,
    isLoading: isLoadingCategories,
    isFetching: isFetchingCategories,
    isError: isCategoriesError,
    refetch: refetchCategories,
  } = useGetCategoriesQuery();

  const categories = data?.data?.categories ?? [];

  const formik = useFormik({
    initialValues: {
      images: [] as File[],
      productName: "",
      description: "",
      stockQuantity: "1",
      unlimitedStock: false,
      price: "",
      category: "",
    },

    validationSchema: productSchema,

    onSubmit: async (values) => {
      try {
        const formData = new FormData();

        formData.append("name", values.productName);
        formData.append("description", values.description);
        formData.append(
          "price",
          String(Number(values.price.replace(/,/g, ""))),
        );

        formData.append("compare_at_price", "0");
        formData.append("stock_quantity", values.stockQuantity);
        formData.append("status", "PUBLISHED");

        // Category IDs
        if (values.category) {
          formData.append("category_ids[]", values.category);
        }

        // Main image
        if (values.images.length > 0) {
          formData.append("photo", values.images[0]);
        }

        // Additional images
        values.images.forEach((file) => {
          formData.append("photos[]", file);
        });

        const response = await createProduct(formData).unwrap();

        showToast.success(response?.message || "Product added successfully.");

        onClose();
      } catch (error) {
        console.error(error);
        showToast.error("Unable to add product. Please try again.");
      }
    },
  });

  console.log(formik);

  const { values, handleChange, handleBlur, errors, touched } = formik;

  const handleClick = () => {
    inputRef.current?.click();
  };

  const handleChangeImage = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (!files) return;

    const fileArray = Array.from(files);
    const combined = [...values.images, ...fileArray];

    if (combined.length > 3) {
      showToast.warning("You can only add up to 3 images.");
    }

    formik.setFieldValue("images", combined.slice(0, 3));
    e.target.value = "";
  };

  const handleGenerateDescription = () => {
    if (!values.productName.trim()) return;

    const description = generateProductDescription(values.productName);

    formik.setFieldValue("description", description);
  };

  return (
    <FormikProvider value={formik}>
      <div className="bg-[#FFFFFF] h-full flex flex-col">
        {/* HEADER */}
        <div className="flex items-center justify-between p-6 pb-4 border-b border-[#E5E5E5] shrink-0">
          <h6 className="text-[18px] font-semibold text-[#111111] uppercase">
            Add a product
          </h6>

          <Image
            src={close}
            onClick={() => onClose()}
            width={24}
            height={14}
            alt="close-icon"
            className="cursor-pointer"
          />
        </div>

        {/* SCROLLABLE CONTENT */}
        <div className="flex-1 overflow-y-auto px-6">
          <form
            id="add-product-form"
            onSubmit={formik.handleSubmit}
            className="flex flex-col gap-6 py-6"
          >
            {/* IMAGE SECTION */}
            <div className="border-y border-[#E5E5E5] py-6 space-y-6">
              <div className="text-[14px]">
                <p className="font-medium text-[#111111] uppercase">
                  ADD IMAGE(S)
                </p>

                <p className="text-[#777777] mt-1">
                  Upload up to 3 images (JPG, PNG, WEBP only)
                </p>
              </div>

              <input
                type="file"
                accept=".jpg,.jpeg,.png,.webp"
                multiple
                ref={inputRef}
                onChange={handleChangeImage}
                className="hidden"
              />

              <div className="space-y-0.5">
                <div className="flex gap-3 flex-wrap">
                  {values.images.map((file, index) => {
                    const preview = URL.createObjectURL(file);

                    return (
                      <div
                        key={index}
                        className="w-[calc((100%-24px)/3)] aspect-square max-w-[120px] max-h-[120px] min-w-[90px] min-h-[90px] border border-[#E5E5E5] rounded-[6px] overflow-hidden relative"
                      >
                        <img
                          src={preview}
                          alt="preview"
                          className="w-full h-full object-cover"
                        />

                        <button
                          type="button"
                          onClick={() => {
                            const updated = values.images.filter(
                              (_, i) => i !== index,
                            );

                            formik.setFieldValue("images", updated);
                          }}
                          className="absolute top-1 right-1 bg-white rounded-full p-1 shadow"
                        >
                          <Image
                            src={removeImage}
                            alt="remove"
                            width={16}
                            height={16}
                          />
                        </button>
                      </div>
                    );
                  })}

                  {values.images.length < 3 && (
                    <div
                      onClick={handleClick}
                      className="w-[calc((100%-24px)/3)] aspect-square max-w-[120px] max-h-[120px] min-w-[90px] min-h-[90px] border border-[#E5E5E5] rounded-[6px] flex flex-col items-center justify-center gap-2 cursor-pointer"
                    >
                      <Image src={pictureIcon} alt="picture-icon" />

                      <div className="flex items-center gap-1">
                        <Image src={addIcon} alt="add-icon" />

                        <p className="text-[#777777] text-[12px]">Add Image</p>
                      </div>
                    </div>
                  )}
                </div>

                {errors.images && touched.images && (
                  <p className="text-red-500 text-xs">
                    {errors.images as string}
                  </p>
                )}
              </div>
            </div>

            <p className="text-[14px] text-[#111111] font-medium">
              PRODUCT DETAILS
            </p>

            {/* PRODUCT NAME */}
            <div className="flex flex-col gap-2">
              <label className="text-[14px] text-[#111111]">Product Name</label>

              <div className="space-y-0.5">
                <input
                  name="productName"
                  value={values.productName}
                  onChange={handleChange}
                  onBlur={handleBlur}
                  type="text"
                  placeholder="Enter product name"
                  className={`h-[45px] w-full bg-[#F5F5F5] rounded-sm px-[14px] text-[14px] outline-none border transition-all duration-200 ${
                    errors.productName && touched.productName
                      ? "border-red-500 focus:ring-1 focus:ring-red-500"
                      : "border-transparent focus:ring-1 focus:ring-[#A7E981]"
                  }`}
                />

                {errors.productName && touched.productName && (
                  <p className="text-red-500 text-xs">{errors.productName}</p>
                )}
              </div>
            </div>

            {/* PRICE */}
            <CustomAmountInput
              name="price"
              label="Price"
              disabled={false}
              mode={"amount"}
              max={100_000_000}
            />

            <div className="flex flex-col gap-2">
              <div className="flex items-center justify-between">
                <label className="text-[14px] text-[#111111]">
                  Category{" "}
                  <span className="text-[#777777] text-[12px] font-light">
                    (Optional)
                  </span>
                </label>

                {isFetchingCategories && !isLoadingCategories && (
                  <span className="text-[11px] text-[#777777]">
                    Refreshing...
                  </span>
                )}
              </div>

              <Select
                value={values.category}
                onValueChange={(value) => {
                  formik.setFieldValue("category", value);
                }}
                disabled={
                  isLoadingCategories ||
                  isCategoriesError ||
                  categories.length === 0
                }
              >
                <SelectTrigger className="w-full !h-[45px] bg-[#F5F5F5] rounded px-[14px] text-[14px] outline-none border border-transparent focus:ring-1 focus:ring-[#A7E981] disabled:opacity-70 disabled:cursor-not-allowed">
                  <SelectValue
                    placeholder={
                      isLoadingCategories
                        ? "Loading categories..."
                        : isCategoriesError
                          ? "Couldn't load categories"
                          : categories.length > 0
                            ? "Select category"
                            : "No categories available"
                    }
                  />
                </SelectTrigger>

                <SelectContent>
                  {categories.map((category) => (
                    <SelectItem key={category.id} value={String(category.id)}>
                      {category.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>

              {isLoadingCategories && (
                <div className="flex items-center gap-2 text-[12px] text-[#777777]">
                  <span className="h-3.5 w-3.5 animate-spin rounded-full border-2 border-gray-300 border-t-[#68DB25]" />
                  Fetching your categories...
                </div>
              )}

              {isCategoriesError && (
                <div className="flex items-center justify-between gap-3 text-[12px]">
                  <p className="text-red-500">
                    Categories couldn't be loaded. You can still add your
                    product without one.
                  </p>

                  <button
                    type="button"
                    onClick={() => refetchCategories()}
                    className="shrink-0 font-medium text-[#111111] underline"
                  >
                    Retry
                  </button>
                </div>
              )}

              {!isLoadingCategories &&
                !isCategoriesError &&
                categories.length === 0 && (
                  <p className="text-[12px] text-[#777777]">
                    No categories yet. You can add a category later from Manage
                    Categories.
                  </p>
                )}

              {errors.category && touched.category && (
                <p className="text-red-500 text-xs">{errors.category}</p>
              )}
            </div>

            <div className="flex flex-col gap-2">
              <div className="flex items-center justify-between">
                <label className="text-[14px] text-[#111111]">
                  Stock available
                </label>
              </div>

              <input
                type="text"
                name="stockQuantity"
                inputMode="numeric"
                pattern="[1-9][0-9]*"
                disabled={values.unlimitedStock}
                placeholder={values.unlimitedStock ? "Unlimited" : "e.g. 25"}
                value={values.stockQuantity}
                onChange={(e) => {
                  const value = e.target.value;

                  // Allow empty while typing, or positive whole numbers only
                  if (value === "" || /^[1-9][0-9]*$/.test(value)) {
                    formik.setFieldValue("stockQuantity", value);
                  }
                }}
                onBlur={handleBlur}
                className="w-full bg-[#F5F5F5] rounded px-[14px] py-3 text-[14px] outline-none border border-transparent focus:ring-1 focus:ring-[#A7E981] disabled:opacity-50"
              />

              {errors.stockQuantity &&
                touched.stockQuantity &&
                !values.unlimitedStock && (
                  <p className="text-red-500 text-xs">{errors.stockQuantity}</p>
                )}
            </div>

            {/* DESCRIPTION */}
            <div className="flex flex-col gap-2">
              <label className="text-[14px] text-[#111111]">Description</label>

              <div className="space-y-0">
                <textarea
                  name="description"
                  value={values.description}
                  onChange={handleChange}
                  onBlur={handleBlur}
                  placeholder="Describe your product"
                  className={`w-full bg-[#F5F5F5] rounded px-[14px] py-3 text-[14px] outline-none border resize-none transition-all duration-200 h-[121px] ${
                    errors.description && touched.description
                      ? "border-red-500 focus:ring-1 focus:ring-red-500"
                      : "border-transparent focus:ring-1 focus:ring-[#A7E981]"
                  }`}
                />

                {errors.description && touched.description && (
                  <p className="text-red-500 text-xs">{errors.description}</p>
                )}
              </div>

              <div className="w-full flex justify-end -mt-1">
                {values.productName.trim() && (
                  <button
                    type="button"
                    onClick={handleGenerateDescription}
                    className="group inline-flex items-center gap-1.5 rounded-full px-2.5 py-1.5 text-[12px] font-medium text-[#111111] bg-[#7ed957] hover:bg-[#5fc23e] active:scale-[0.98] transition-all duration-200"
                  >
                    <span className="text-[13px] transition-transform duration-200 group-hover:rotate-12">
                      ✨
                    </span>
                    <span>Generate description</span>
                  </button>
                )}
              </div>
            </div>

            {/* Prevent last field from being hidden behind footer */}
            <div className="h-10" />
          </form>
        </div>

        {/* FOOTER */}
        <div className="shrink-0 border-t border-[#E5E5E5] bg-white p-6">
          <div className="flex gap-3 justify-center">
            <button
              type="button"
              form="add-product-form"
              onClick={onClose}
              disabled={isLoading}
              className="px-8.5 py-2.5 rounded-full border border-[#111111] text-[14px] font-semibold text-[#111111] hover:bg-gray-50 transition-colors disabled:opacity-60 disabled:cursor-not-allowed"
            >
              Cancel
            </button>

            <button
              type="submit"
              form="add-product-form"
              className="px-8.5 py-2.5 rounded-full bg-[#7ed957] hover:bg-[#5fc23e] text-[14px] text-[#111111] font-semibold transition-colors"
            >
              {isLoading ? "Adding Product..." : "Add Product"}
            </button>
          </div>
        </div>
      </div>
    </FormikProvider>
  );
}
