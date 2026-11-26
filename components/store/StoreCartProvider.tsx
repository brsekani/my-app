"use client";

import { ReactNode } from "react";
import { useParams } from "next/navigation";
import { CartProvider } from "@/app/context/CartContext";

export default function StoreCartProvider({
  children,
}: {
  children: ReactNode;
}) {
  const params = useParams();
  const slug = params.id as string;

  return <CartProvider slug={slug}>{children}</CartProvider>;
}
