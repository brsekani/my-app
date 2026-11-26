"use client";

import Image, { StaticImageData } from "next/image";
import { FiCheck, FiX, FiInfo, FiAlertTriangle } from "react-icons/fi";

type ToastVariant = "success" | "error" | "warning" | "info";

interface ToastBadgeProps {
  image?: string | StaticImageData;
  title?: string;
  description?: string;
  variant?: ToastVariant;
  accentColor?: string; // new: store brand color (6-digit hex), storefront only
}

const variants = {
  success: {
    border: "border-[#D8F0C8]",
    bg: "bg-[#F7FDF3]",
    iconBg: "bg-[#E9F9DD]",
    Icon: FiCheck,
    iconColor: "text-[#68DB25]",
  },
  error: {
    border: "border-[#FFD6D6]",
    bg: "bg-[#FFF7F7]",
    iconBg: "bg-[#FFECEC]",
    Icon: FiX,
    iconColor: "text-[#EF4444]",
  },
  warning: {
    border: "border-[#FFE8C2]",
    bg: "bg-[#FFFBF3]",
    iconBg: "bg-[#FFF1D6]",
    Icon: FiAlertTriangle,
    iconColor: "text-[#F59E0B]",
  },
  info: {
    border: "border-[#D7E8FF]",
    bg: "bg-[#F5F9FF]",
    iconBg: "bg-[#EAF3FF]",
    Icon: FiInfo,
    iconColor: "text-[#3B82F6]",
  },
};

export default function ToastBadge({
  image,
  title,
  description,
  variant = "success",
  accentColor,
}: ToastBadgeProps) {
  const style = variants[variant];
  const Icon = style.Icon;

  return (
    <div
      className={`flex items-center gap-3 rounded-full border px-4 py-2 w-fit shadow-lg ${
        accentColor ? "" : `${style.border} ${style.bg}`
      }`}
      style={
        accentColor
          ? {
              borderColor: `${accentColor}40`,
              backgroundColor: `${accentColor}12`,
            }
          : undefined
      }
    >
      <div
        className={`flex h-fit w-fit items-center justify-center rounded-full p-1 ${
          accentColor ? "" : style.iconBg
        }`}
        style={
          accentColor ? { backgroundColor: `${accentColor}26` } : undefined
        }
      >
        {image ? (
          <Image src={image} alt={title ?? "toast"} width={1} height={1} />
        ) : (
          <Icon
            size={18}
            className={accentColor ? "" : style.iconColor}
            style={accentColor ? { color: accentColor } : undefined}
          />
        )}
      </div>

      <div>
        {description && (
          <p className="mt-0.5 text-[12px] text-[#777777]">{description}</p>
        )}
      </div>
    </div>
  );
}
