"use client";

import { useState } from "react";
import Image from "next/image";
import { AnimatePresence, motion } from "framer-motion";
import Drawer from "@/components/Drawer"; // use the same import path as your dashboard page
import { buildWhatsAppUrl } from "@/utils/whatsapp";
import { useCart } from "@/app/context/CartContext";

interface CartDrawerProps {
  storeName: string;
  whatsappNumber: string;
  symbol: string;
  brandColor: string;
}

export default function CartDrawer({
  storeName,
  whatsappNumber,
  symbol,
  brandColor,
}: CartDrawerProps) {
  const {
    items,
    totalItems,
    totalPrice,
    isOpen,
    closeCart,
    increase,
    decrease,
    remove,
    clear,
  } = useCart();

  const [customerName, setCustomerName] = useState("");
  const [note, setNote] = useState("");

  const handleOrder = () => {
    if (!items.length || !whatsappNumber) return;

    const url = buildWhatsAppUrl({
      phone: whatsappNumber,
      storeName,
      items,
      symbol,
      customerName,
      note,
    });

    window.open(url, "_blank", "noopener,noreferrer");
  };

  return (
    <Drawer
      open={isOpen}
      onClose={closeCart}
      placement="right"
      width="max-w-[640px] w-full"
    >
      <div className="flex h-full flex-col bg-white">
        <div className="flex shrink-0 items-center justify-between border-b border-[#E5E5E5] p-4">
          <h2 className="text-[16px] font-semibold">
            Your cart ({totalItems})
          </h2>
          <button
            type="button"
            onClick={closeCart}
            className="text-sm underline"
          >
            Close
          </button>
        </div>

        <div className="flex-1 space-y-4 overflow-y-auto p-4">
          {items.length === 0 && (
            <p className="text-sm text-[#777777]">Your cart is empty.</p>
          )}

          <AnimatePresence initial={false}>
            {items.map((item) => (
              <motion.div
                key={item.id}
                layout
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, x: 40, transition: { duration: 0.18 } }}
                transition={{ duration: 0.2 }}
                className="flex gap-3"
              >
                <div className="relative h-16 w-16 shrink-0 overflow-hidden rounded-md bg-[#F5F5F5]">
                  <Image
                    src={item.photo || "/global-bag.png"}
                    alt={item.name}
                    fill
                    className="object-cover"
                  />
                </div>

                <div className="flex-1">
                  <p className="text-sm font-medium">{item.name}</p>
                  <p className="text-sm text-[#777777]">
                    {symbol}
                    {item.price.toLocaleString()}
                  </p>

                  <div className="mt-2 flex items-center gap-3">
                    <button
                      type="button"
                      onClick={() => decrease(item.id)}
                      aria-label="Decrease quantity"
                      className="h-8 w-8 rounded-full border border-[#E5E5E5] active:scale-95"
                    >
                      −
                    </button>
                    <span className="min-w-4 text-center text-sm">
                      {item.quantity}
                    </span>
                    <button
                      type="button"
                      onClick={() => increase(item.id)}
                      aria-label="Increase quantity"
                      className="h-8 w-8 rounded-full border border-[#E5E5E5] active:scale-95"
                    >
                      +
                    </button>
                    <button
                      type="button"
                      onClick={() => remove(item.id)}
                      className="ml-auto text-xs text-[#E32B2B] underline"
                    >
                      Remove
                    </button>
                  </div>
                </div>
              </motion.div>
            ))}
          </AnimatePresence>
        </div>

        {items.length > 0 && (
          <div className="shrink-0 space-y-3 border-t border-[#E5E5E5] p-4">
            <input
              value={customerName}
              onChange={(e) => setCustomerName(e.target.value)}
              placeholder="Your name (optional)"
              className="h-[45px] w-full rounded-sm bg-[#F5F5F5] px-[14px] text-[14px] outline-none"
            />
            <textarea
              value={note}
              onChange={(e) => setNote(e.target.value)}
              placeholder="Delivery address or note (optional)"
              className="h-[80px] w-full resize-none rounded bg-[#F5F5F5] px-[14px] py-3 text-[14px] outline-none"
            />

            <div className="flex items-center justify-between text-[15px] font-semibold">
              <span>Total</span>
              <span>
                {symbol}
                {totalPrice.toLocaleString()}
              </span>
            </div>

            <button
              type="button"
              onClick={handleOrder}
              disabled={!whatsappNumber}
              className="w-full rounded-full py-3 text-sm font-semibold text-white transition-transform active:scale-[0.98] disabled:opacity-50"
              style={{ backgroundColor: brandColor }}
            >
              Order on WhatsApp
            </button>

            <button
              type="button"
              onClick={clear}
              className="w-full text-xs underline"
            >
              Clear cart
            </button>
          </div>
        )}
      </div>
    </Drawer>
  );
}
