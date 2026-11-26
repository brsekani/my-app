"use client";

import { useCart } from "@/app/context/CartContext";
import { showToast } from "@/lib/toast";
import { useGetPublicStoreQuery } from "@/redux/api/storeApi";
import { getLayoutClasses } from "@/store/product-layout";
import { StoreProduct } from "@/types/store-product";
import { StoreTheme } from "@/types/store-theme";
import { getCurrencyInfo } from "@/utils/currency";
import { motion, Variants } from "framer-motion";
import Image from "next/image";
import { useParams } from "next/navigation";

interface ProductCardProps {
  product: StoreProduct;
  storeTheme: StoreTheme;
  index: number;
  variants: Variants;
  onClick: () => void;
  // onClickWhatappBtn: () => void;
}

export default function ProductCard({
  product,
  storeTheme,
  index,
  variants,
  onClick,
  // onClickWhatappBtn,
}: ProductCardProps) {
  const params = useParams();

  const slug = params.id as string;

  const { data, isLoading, isError } = useGetPublicStoreQuery({
    slug,
  });

  const currency = data?.data?.store?.currency ?? "NGN";

  const { code, symbol } = getCurrencyInfo(currency);

  const classes = getLayoutClasses(storeTheme.productLayout);

  const isDefault = storeTheme.productLayout === "default";

  const isEditorial = storeTheme.productLayout === "editorial";

  const { addItem, getQuantity, openCart } = useCart();
  const quantityInCart = getQuantity(product.id);

  return (
    <motion.article
      variants={variants}
      whileHover={{
        y: -5,
        transition: {
          duration: 0.2,
          ease: "easeOut",
        },
      }}
      whileTap={{ scale: 0.98 }}
      className={`${classes.card}`}
    >
      <div
        className={classes.clickableArea}
        onClick={onClick}
        role="button"
        tabIndex={0}
        onKeyDown={(event) => {
          if (event.key === "Enter" || event.key === " ") {
            event.preventDefault();
            onClick();
          }
        }}
      >
        <div className={`${classes.imageWrapper} `}>
          <motion.div
            className="relative h-full w-full relative"
            whileHover={{ scale: 1.06 }}
            transition={{
              duration: 0.35,
              ease: "easeOut",
            }}
          >
            {product?.categories?.[0]?.name && (
              <p
                className="absolute right-4 top-4 z-10 w-fit rounded-full border px-3 py-1 text-[12px] backdrop-blur-[30px]"
                style={{
                  backgroundColor: isDefault
                    ? "rgba(255,255,255,0.77)"
                    : `${storeTheme.backgroundColor}CC`,
                  borderColor: isDefault
                    ? "#E5E5E5"
                    : `${storeTheme.brandColor}40`,
                  color: isDefault ? "#111111" : storeTheme.brandColor,
                }}
              >
                {product.categories[0].name}
              </p>
            )}
            <Image
              src={product?.photo || "/global-bag.png"}
              alt={product.name}
              fill
              className="object-cover"
              sizes={"(min-width: 1280px) 251px, (min-width: 768px) 33vw, 50vw"}
            />
          </motion.div>
        </div>

        <div className={classes.content}>
          <p
            className={classes.price}
            style={{
              color: isDefault ? "#111111" : storeTheme.brandColor,
            }}
          >
            {symbol}
            {Number(product.price).toLocaleString()}
          </p>

          <h3 className={classes.name}>{product?.name}</h3>

          <p className={classes.description}>{product.description}</p>
        </div>
      </div>

      <button
        type="button"
        className={classes.button}
        onClick={() => {
          addItem({
            id: product.id,
            name: product.name,
            price: Number(product.price),
            photo: product.photo ?? null,
          });
          showToast.success(`${product.name} added to cart.`, "Added", {
            accentColor: storeTheme.brandColor,
          });
        }}
        style={
          isDefault
            ? undefined
            : isEditorial
              ? {
                  borderColor: storeTheme.brandColor,
                  color: storeTheme.brandColor,
                }
              : {
                  backgroundColor: storeTheme.brandColor,
                }
        }
      >
        {quantityInCart > 0
          ? `Added (${quantityInCart}) · Add more`
          : "Add to cart"}
      </button>
    </motion.article>
  );
}
