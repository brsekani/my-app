"use client";

import Image from "next/image";
import Link from "next/link";

import close from "@/assets/svgs/close.svg";
import search from "@/assets/svgs/search.svg";
import nothingHere from "@/assets/svgs/nothing-here.svg";
import matchNotFound from "@/assets/svgs/match-not-found.svg";
import arrow from "@/public/arrow-30.svg";
import testImage from "@/assets/Images/test-image.jpg";
import testImage2 from "@/assets/Images/test-image-2.png";

import EmptyState from "@/components/EmptyState";
import PaginationNavigator from "@/components/PaginationNavigator";
import Modal from "@/components/Modal";
import ViewProductDetails from "@/components/modals/ViewProductDetails";
import ProductGrid from "@/components/store/ProductGrid";

import { StoreProduct } from "@/types/store-product";

import {
  useParams,
  usePathname,
  useRouter,
  useSearchParams,
} from "next/navigation";
import { useState } from "react";
import { Variants } from "framer-motion";
import {
  useGetPublicStoreProductsQuery,
  useGetPublicStoreQuery,
} from "@/redux/api/storeApi";
import StoreSkeleton from "@/components/skeletons/StoreSkeleton";
import { ShoppingCart } from "lucide-react";
import { useCart } from "@/app/context/CartContext";

const productGridVariants: Variants = {
  hidden: {},
  visible: {
    transition: {
      staggerChildren: 0.15,
      delayChildren: 0.15,
    },
  },
};

const productCardVariants: Variants = {
  hidden: {
    opacity: 0,
    y: 24,
    scale: 0.96,
  },
  visible: {
    opacity: 1,
    y: 0,
    scale: 1,
    transition: {
      duration: 0.45,
      ease: [0.22, 1, 0.36, 1],
    },
  },
};

// const products: StoreProduct[] = [
//   {
//     id: 1,
//     name: "Classic Blue Denim Jacket",
//     price: "₦28,000",
//     description:
//       "Timeless blue denim jacket made from durable cotton fabric with a comfortable inner lining.",
//     image: [testImage, testImage2],
//   },
//   {
//     id: 2,
//     name: "Minimalist Leather Backpack",
//     price: "₦42,500",
//     description:
//       "Premium leather backpack with spacious compartments, padded straps, and laptop sleeve.",
//     image: [testImage, testImage2],
//   },
//   {
//     id: 3,
//     name: "Wireless Noise Cancelling Headphones",
//     price: "₦85,000",
//     description:
//       "Immersive sound experience with active noise cancellation and 30-hour battery life.",
//     image: [testImage, testImage2],
//   },
//   {
//     id: 4,
//     name: "Smart Fitness Watch",
//     price: "₦65,000",
//     description:
//       "Track workouts, heart rate, sleep, and notifications with this sleek fitness smartwatch.",
//     image: [testImage, testImage2],
//   },
//   {
//     id: 5,
//     name: "Luxury Office Chair",
//     price: "₦120,000",
//     description:
//       "Ergonomic office chair with lumbar support, adjustable height, and breathable mesh.",
//     image: [testImage, testImage2],
//   },
//   {
//     id: 6,
//     name: "Portable Bluetooth Speaker",
//     price: "₦24,999",
//     description:
//       "Compact speaker with deep bass, waterproof design, and up to 12 hours playback.",
//     image: [testImage, testImage2],
//   },
// ];

export default function Page() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const pathname = usePathname();

  const currentPage = Number(searchParams.get("page") ?? "1");
  const currentSearch = searchParams.get("q") ?? "";

  const params = useParams();

  const slug = params.id as string;

  const { data, isLoading, isError } = useGetPublicStoreQuery({
    slug,
  });

  const {
    data: productsData,
    isLoading: productsLoading,
    isFetching: productsFetching,
  } = useGetPublicStoreProductsQuery({
    slug,
    page: currentPage,
    per_page: 15,
    search: currentSearch || undefined,
  });

  console.log(productsData);

  const products = productsData?.data?.products ?? [];

  const [searchValue, setSearchValue] = useState(searchParams.get("q") || "");

  const [showProductModal, setShowProductModal] = useState(false);

  const [selectedProduct, setSelectedProduct] = useState<StoreProduct | null>(
    null,
  );

  const store = data?.data?.store;

  const storeTheme = {
    brandColor: store?.brand_color ?? "#111111",
    backgroundColor: store?.background_color ?? "#FFFFFF",
    productLayout: store?.product_layout ?? "default",
  };

  const isDefault = storeTheme.productLayout === "default";

  const hasProducts = products.length > 0;
  const hasSearch = searchValue.trim().length > 0;

  const animationKey = `${currentSearch}-${currentPage}`;

  const handleSearchSubmit = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    const params = new URLSearchParams(searchParams.toString());

    const trimmedSearch = searchValue.trim();

    if (trimmedSearch) {
      params.set("q", trimmedSearch);
    } else {
      params.delete("q");
    }

    // Always start search from page 1
    params.delete("page");

    router.push(`${pathname}?${params.toString()}`);
  };

  const handleClear = () => {
    setSearchValue("");

    const params = new URLSearchParams(searchParams.toString());

    params.delete("q");
    params.delete("page");

    const query = params.toString();

    router.push(query ? `${pathname}?${query}` : pathname);
  };

  const handleProductClick = (product: StoreProduct) => {
    setSelectedProduct(product);
    setShowProductModal(true);
  };

  const handleCloseProductModal = () => {
    setShowProductModal(false);
    setSelectedProduct(null);
  };

  function isHexColor(value: string) {
    return /^#[0-9A-F]{6}$/i.test(value.trim());
  }

  function getLuminance(hex: string) {
    const clean = hex.replace("#", "");
    const [r, g, b] = [0, 2, 4]
      .map((i) => parseInt(clean.slice(i, i + 2), 16) / 255)
      .map((n) =>
        n <= 0.03928 ? n / 12.92 : Math.pow((n + 0.055) / 1.055, 2.4),
      );
    return 0.2126 * r + 0.7152 * g + 0.0722 * b;
  }

  function getContrastText(background: string) {
    if (!isHexColor(background)) return "#FFFFFF";
    const ratio = (1 + 0.05) / (getLuminance(background) + 0.05); // vs white
    return ratio >= 4.5 ? "#FFFFFF" : "#111111";
  }

  const { totalItems, openCart } = useCart();
  const buttonText = getContrastText(storeTheme.brandColor);

  if (isLoading || productsLoading) {
    return <StoreSkeleton />;
  }

  if (isError || !store) {
    return (
      <div className="grid min-h-screen place-items-center bg-white">
        <p className="text-sm text-[#777777]">Store not found.</p>
      </div>
    );
  }

  return (
    <div
      className="flex min-h-screen flex-col leading-[100%]"
      style={{
        backgroundColor: storeTheme.backgroundColor,
      }}
    >
      <main className="flex-1">
        {/* Header */}
        <header>
          <div className="mx-auto w-full max-w-360">
            <section className="flex items-start justify-between gap-4 px-5 py-6">
              <div className="min-w-0 space-y-2.5">
                <h1
                  className="text-[16px] font-semibold"
                  style={{
                    color: isDefault ? "#111111" : storeTheme.brandColor,
                  }}
                >
                  {store.name}
                </h1>

                <p className="text-[14px] leading-5 text-[#777777]">
                  {store.description || store.tagline}
                </p>
              </div>

              <button
                type="button"
                onClick={openCart}
                aria-label={`Open cart, ${totalItems} ${totalItems === 1 ? "item" : "items"}`}
                className="relative flex h-11 w-11 shrink-0 items-center justify-center rounded-full transition-transform active:scale-95"
                style={{
                  backgroundColor: storeTheme.brandColor,
                  color: buttonText,
                }}
              >
                <ShoppingCart size={18} />

                {totalItems > 0 && (
                  <span className="absolute -right-1 -top-1 flex h-5 min-w-[20px] items-center justify-center rounded-full bg-white px-1 text-[11px] font-bold text-neutral-900 shadow ring-1 ring-black/10">
                    {totalItems > 99 ? "99+" : totalItems}
                  </span>
                )}
              </button>
            </section>
          </div>

          <hr className="border-[#E5E5E5]" />
        </header>

        {/* Main content */}
        <div className="mx-auto flex w-full max-w-360 flex-1 flex-col">
          <section className="flex-1 space-y-7 px-5 py-7">
            {/* Search */}
            <form className="relative w-full" onSubmit={handleSearchSubmit}>
              <Image
                className="absolute left-2 top-2.5"
                src={search}
                alt=""
                aria-hidden="true"
              />

              {searchValue && (
                <button
                  type="button"
                  aria-label="Clear search"
                  className="absolute right-2 top-1.5 flex items-center justify-center p-0.5"
                  onClick={handleClear}
                >
                  <Image src={close} alt="" aria-hidden="true" />
                </button>
              )}

              <input
                type="search"
                placeholder="Search products..."
                value={searchValue}
                onChange={(event) => setSearchValue(event.target.value)}
                className="w-full truncate rounded-[4px] border border-transparent bg-[#F5F5F5] px-7 py-2 text-[14px] leading-[100%] text-[#777777] outline-none placeholder:text-[#777777] focus:border-black/10"
                style={{
                  caretColor: storeTheme.brandColor,
                }}
              />
            </form>

            {/* Products heading */}
            <div className="space-y-2">
              <h2
                className="text-[14px] font-semibold"
                style={{
                  color: isDefault ? "#111111" : storeTheme.brandColor,
                }}
              >
                PRODUCTS
              </h2>

              {!hasProducts && hasSearch && (
                <p className="text-[14px] text-[#111111]">
                  Results for “{searchValue}”
                </p>
              )}
            </div>

            {/* Product states */}
            {hasProducts ? (
              <ProductGrid
                products={products}
                storeTheme={storeTheme}
                animationKey={animationKey}
                gridVariants={productGridVariants}
                cardVariants={productCardVariants}
                onProductClick={handleProductClick}
                whatappNumber={store?.whatsapp_number || ""}
              />
            ) : hasSearch ? (
              <div className="h-full py-[88px]">
                <EmptyState
                  icon={matchNotFound}
                  title={
                    <>
                      No products found for{" "}
                      <span className="break-words font-semibold text-[#111111]">
                        &quot;{searchValue}&quot;
                      </span>
                      . Try another keyword or add a product.
                    </>
                  }
                  buttonText="Clear Search"
                  onClick={handleClear}
                />
              </div>
            ) : (
              <div className="h-full py-[88px]">
                <EmptyState
                  icon={nothingHere}
                  title="You haven’t added any products yet."
                />
              </div>
            )}
          </section>

          {/* Pagination */}
          <div className="px-5 pb-20">
            <PaginationNavigator
              pagination={productsData?.data?.pagination}
              loading={productsLoading || productsFetching}
            />
          </div>
        </div>
      </main>

      {/* Footer */}
      <footer className="border-t border-[#E5E5E5]">
        <div className="mx-auto flex w-full max-w-360 flex-col items-center justify-between gap-4 px-5 py-6 sm:flex-row">
          <p className="text-[14px] text-[#777777]">
            Powered by NAME OF PRODUCT
          </p>

          <Link
            href="/auth/register"
            className="flex cursor-pointer items-center gap-2"
          >
            <span
              className="text-[14px] font-semibold underline underline-offset-2"
              style={{
                color: isDefault ? "#111111" : storeTheme.brandColor,
              }}
            >
              Create your own store
            </span>

            <Image src={arrow} alt="" aria-hidden="true" />
          </Link>
        </div>
      </footer>

      <Modal
        closeOnOverlayClick={false}
        open={showProductModal}
        onClose={handleCloseProductModal}
        width="w-[640px]"
      >
        {selectedProduct && (
          <ViewProductDetails
            product={selectedProduct}
            onClose={handleCloseProductModal}
            storeTheme={storeTheme}
          />
        )}
      </Modal>
    </div>
  );
}
