"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import {
  Check,
  ChevronRight,
  Eye,
  LayoutGrid,
  Monitor,
  Palette,
  RotateCcw,
  Save,
  Search,
  ShoppingCart,
  Smartphone,
  Sparkles,
  Store,
  X,
} from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";

import {
  useGetCustomerStoreQuery,
  useUpdateStoreMutation,
} from "@/redux/api/storeApi";
import { getCurrencyInfo } from "@/utils/currency";

/* -------------------------------------------------------------------------- */
/* Types and data                                                             */
/* -------------------------------------------------------------------------- */

export type ProductLayout =
  | "default"
  | "classic"
  | "compact"
  | "spacious"
  | "editorial";

interface StoreTheme {
  name: string;
  brandColor: string;
  backgroundColor: string;
  productLayout: ProductLayout;
}

interface ThemePreset extends StoreTheme {
  description: string;
  category: "Minimal" | "Fresh" | "Elegant" | "Bold";
}

interface StoreInfo {
  name: string;
  slug?: string;
  symbol: string;
}

const preset = (
  name: string,
  description: string,
  category: ThemePreset["category"],
  brandColor: string,
  backgroundColor: string,
  productLayout: ProductLayout,
): ThemePreset => ({
  name,
  description,
  category,
  brandColor,
  backgroundColor,
  productLayout,
});

const THEME_PRESETS: ThemePreset[] = [
  preset(
    "Clean",
    "Simple and easy to shop.",
    "Minimal",
    "#111111",
    "#FFFFFF",
    "default",
  ),
  preset(
    "Fresh Market",
    "Bright and welcoming.",
    "Fresh",
    "#278A4B",
    "#F7FCF8",
    "classic",
  ),
  preset(
    "Coastal",
    "Cool and modern.",
    "Fresh",
    "#2563EB",
    "#F5F9FF",
    "compact",
  ),
  preset(
    "Rose",
    "Soft and stylish.",
    "Elegant",
    "#D83B67",
    "#FFF7F9",
    "editorial",
  ),
  preset(
    "Clay",
    "Warm with a premium feel.",
    "Elegant",
    "#A05A3A",
    "#FFF8F2",
    "spacious",
  ),
  preset("Sage", "Natural and calm.", "Fresh", "#557A63", "#F5FAF6", "classic"),
  preset(
    "Lavender",
    "Soft and creative.",
    "Elegant",
    "#7048B8",
    "#FAF8FF",
    "editorial",
  ),
  preset(
    "Citrus",
    "Energetic and eye-catching.",
    "Bold",
    "#D86B13",
    "#FFF9F2",
    "compact",
  ),
  preset(
    "Studio",
    "Minimal with a warm background.",
    "Minimal",
    "#242424",
    "#F5F1EA",
    "spacious",
  ),
  preset(
    "Sky",
    "Clean and friendly.",
    "Fresh",
    "#0284C7",
    "#F0F9FF",
    "default",
  ),
  preset(
    "Plum",
    "Distinctive and luxurious.",
    "Elegant",
    "#7E3F8F",
    "#FBF7FC",
    "editorial",
  ),
  preset(
    "Graphite",
    "Strong contrast, premium feel.",
    "Bold",
    "#30343B",
    "#F4F5F6",
    "classic",
  ),
];

const FILTERS = ["All", "Minimal", "Fresh", "Elegant", "Bold"];

const BRAND_SWATCHES = [
  "#111111",
  "#278A4B",
  "#2563EB",
  "#D83B67",
  "#A05A3A",
  "#7048B8",
  "#D86B13",
  "#0284C7",
];

const BACKGROUND_SWATCHES = [
  "#FFFFFF",
  "#F7FCF8",
  "#F5F9FF",
  "#FFF7F9",
  "#FFF8F2",
  "#FAF8FF",
  "#F5F1EA",
  "#F4F5F6",
];

const LAYOUT_OPTIONS: Array<{
  id: ProductLayout;
  name: string;
  description: string;
}> = [
  {
    id: "default",
    name: "Balanced",
    description: "Two products per row with clear photos.",
  },
  {
    id: "classic",
    name: "Classic",
    description: "A traditional product grid.",
  },
  {
    id: "compact",
    name: "Compact",
    description: "Smaller cards, so more products fit on screen.",
  },
  {
    id: "spacious",
    name: "Large",
    description: "One big product per row. Best for fewer, premium items.",
  },
  {
    id: "editorial",
    name: "Showcase",
    description: "Your first product is featured larger.",
  },
];

const MOCK_PRODUCTS = [
  { name: "Classic Denim Jacket", price: 28000, category: "Fashion" },
  { name: "Leather Backpack", price: 42500, category: "Accessories" },
  { name: "Wireless Headphones", price: 85000, category: "Electronics" },
  { name: "Fitness Watch", price: 65000, category: "Electronics" },
  { name: "Luxury Office Chair", price: 120000, category: "Furniture" },
  { name: "Bluetooth Speaker", price: 24999, category: "Electronics" },
];

/* -------------------------------------------------------------------------- */
/* Helpers                                                                    */
/* -------------------------------------------------------------------------- */

function isProductLayout(value: unknown): value is ProductLayout {
  return LAYOUT_OPTIONS.some((option) => option.id === value);
}

function isHexColor(value: string) {
  return /^#[0-9A-F]{6}$/i.test(value.trim());
}

function hexToRgb(hex: string) {
  const clean = hex.replace("#", "");
  if (clean.length !== 6) return null;
  return {
    r: parseInt(clean.slice(0, 2), 16),
    g: parseInt(clean.slice(2, 4), 16),
    b: parseInt(clean.slice(4, 6), 16),
  };
}

function getLuminance(hex: string) {
  const rgb = hexToRgb(hex);
  if (!rgb) return 0;
  const [r, g, b] = [rgb.r, rgb.g, rgb.b].map((value) => {
    const n = value / 255;
    return n <= 0.03928 ? n / 12.92 : Math.pow((n + 0.055) / 1.055, 2.4);
  });
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

function getContrastRatio(first: string, second: string) {
  if (!isHexColor(first) || !isHexColor(second)) return 0;
  const a = getLuminance(first);
  const b = getLuminance(second);
  return (Math.max(a, b) + 0.05) / (Math.min(a, b) + 0.05);
}

function getContrastText(background: string) {
  if (!isHexColor(background)) return "#FFFFFF";
  return getContrastRatio(background, "#FFFFFF") >= 4.5 ? "#FFFFFF" : "#111111";
}

function sameColor(a: string, b: string) {
  return a.toLowerCase() === b.toLowerCase();
}

function matchPreset(theme: StoreTheme) {
  return (
    THEME_PRESETS.find(
      (p) =>
        sameColor(p.brandColor, theme.brandColor) &&
        sameColor(p.backgroundColor, theme.backgroundColor) &&
        p.productLayout === theme.productLayout,
    ) ?? null
  );
}

function cx(...classes: Array<string | false | null | undefined>) {
  return classes.filter(Boolean).join(" ");
}

const focusRing =
  "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-neutral-950 focus-visible:ring-offset-2";

/* -------------------------------------------------------------------------- */
/* Page                                                                       */
/* -------------------------------------------------------------------------- */

export default function StoreAppearancePage() {
  const {
    data: user,
    isLoading: userDataLoading,
    isError,
    refetch,
  } = useGetCustomerStoreQuery();

  const userData = user?.data?.store;
  const [updateStore, { isLoading: isUpdating }] = useUpdateStoreMutation();

  const { symbol } = getCurrencyInfo(userData?.currency ?? "NGN");

  const store: StoreInfo = {
    name: userData?.name ?? "Your store",
    slug: userData?.slug,
    symbol,
  };

  const [theme, setTheme] = useState<StoreTheme | null>(null);
  const [savedTheme, setSavedTheme] = useState<StoreTheme | null>(null);

  const [previewDevice, setPreviewDevice] = useState<"desktop" | "mobile">(
    "desktop",
  );
  const [previewOpen, setPreviewOpen] = useState(false);
  const [activeTab, setActiveTab] = useState<"themes" | "colors" | "layout">(
    "themes",
  );

  const [saved, setSaved] = useState(false);
  const [saveError, setSaveError] = useState("");
  const [themeFilter, setThemeFilter] = useState("All");
  const [showAllThemes, setShowAllThemes] = useState(false);

  const initializedStoreId = useRef<string | null>(null);

  /* Load the saved look from the API once per store. */
  useEffect(() => {
    if (!userData || initializedStoreId.current === String(userData.id)) return;

    const serverTheme: StoreTheme = {
      name: "Custom",
      brandColor: userData.brand_color ?? "#111111",
      backgroundColor: userData.background_color ?? "#FFFFFF",
      productLayout: isProductLayout(userData.product_layout)
        ? userData.product_layout
        : "default",
    };

    setTheme(serverTheme);
    setSavedTheme(serverTheme);
    initializedStoreId.current = String(userData.id);
  }, [userData]);

  const hasChanges = useMemo(() => {
    if (!theme || !savedTheme) return false;
    return (
      !sameColor(theme.brandColor, savedTheme.brandColor) ||
      !sameColor(theme.backgroundColor, savedTheme.backgroundColor) ||
      theme.productLayout !== savedTheme.productLayout
    );
  }, [theme, savedTheme]);

  const selectedPreset = useMemo(
    () => (theme ? matchPreset(theme) : null),
    [theme],
  );

  /* Brand color is used for prices and accents on the background, so check that pair. */
  const readability = useMemo(
    () =>
      theme ? getContrastRatio(theme.brandColor, theme.backgroundColor) : 0,
    [theme],
  );
  const readabilityIsGood = readability >= 4.5;

  const visibleThemes = useMemo(() => {
    const filtered =
      themeFilter === "All"
        ? THEME_PRESETS
        : THEME_PRESETS.filter((p) => p.category === themeFilter);
    return showAllThemes ? filtered : filtered.slice(0, 6);
  }, [themeFilter, showAllThemes]);

  const totalInFilter = useMemo(
    () =>
      themeFilter === "All"
        ? THEME_PRESETS.length
        : THEME_PRESETS.filter((p) => p.category === themeFilter).length,
    [themeFilter],
  );

  /* Warn before leaving with unsaved changes. */
  useEffect(() => {
    if (!hasChanges) return;
    const handler = (event: BeforeUnloadEvent) => {
      event.preventDefault();
      event.returnValue = "";
    };
    window.addEventListener("beforeunload", handler);
    return () => window.removeEventListener("beforeunload", handler);
  }, [hasChanges]);

  /* Mobile preview sheet: lock page scroll and close with Escape. */
  useEffect(() => {
    if (!previewOpen) return;
    const previous = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") setPreviewOpen(false);
    };
    window.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = previous;
      window.removeEventListener("keydown", onKey);
    };
  }, [previewOpen]);

  function markEdited() {
    setSaved(false);
    setSaveError("");
  }

  function selectPreset(p: ThemePreset) {
    setTheme({
      name: p.name,
      brandColor: p.brandColor,
      backgroundColor: p.backgroundColor,
      productLayout: p.productLayout,
    });
    markEdited();
  }

  function updateColor(field: "brandColor" | "backgroundColor", value: string) {
    let clean = value.replace(/[^0-9a-fA-F#]/g, "");
    clean = `#${clean.replace(/^#+/, "").slice(0, 6)}`;

    setTheme((current) =>
      current ? { ...current, name: "Custom", [field]: clean } : current,
    );
    markEdited();
  }

  function updateLayout(productLayout: ProductLayout) {
    setTheme((current) =>
      current ? { ...current, name: "Custom", productLayout } : current,
    );
    markEdited();
  }

  async function saveTheme() {
    if (!theme) return;
    setSaveError("");

    if (!isHexColor(theme.brandColor)) {
      setSaveError(
        "Your brand color needs a full 6-digit code, like #278A4B. Pick one of the colors or use the color picker.",
      );
      setActiveTab("colors");
      return;
    }

    if (!isHexColor(theme.backgroundColor)) {
      setSaveError(
        "Your background color needs a full 6-digit code, like #FFFFFF. Pick one of the colors or use the color picker.",
      );
      setActiveTab("colors");
      return;
    }

    try {
      const formData = new FormData();
      formData.append("brand_color", theme.brandColor);
      formData.append("background_color", theme.backgroundColor);
      formData.append("product_layout", theme.productLayout);

      await updateStore(formData).unwrap();

      const nextTheme = {
        ...theme,
        name: matchPreset(theme)?.name ?? "Custom",
      };
      setTheme(nextTheme);
      setSavedTheme(nextTheme);
      setSaved(true);
      setPreviewOpen(false);
      setTimeout(() => setSaved(false), 4000);
    } catch (error) {
      console.error(error);
      setSaveError(
        "We couldn't save your changes. Check your connection and try again.",
      );
    }
  }

  function resetTheme() {
    if (!savedTheme) return;
    setTheme({ ...savedTheme });
    markEdited();
  }

  /* ------------------------------ Page states ----------------------------- */

  if (isError) {
    return (
      <div className="flex min-h-[70vh] items-center justify-center px-6">
        <div className="max-w-md text-center">
          <div className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-full bg-red-50 text-red-600">
            <X size={22} />
          </div>
          <h2 className="text-lg font-semibold text-neutral-900">
            We couldn&apos;t load your store settings
          </h2>
          <p className="mt-2 text-sm text-neutral-500">
            Check your connection, then try again.
          </p>
          <button
            type="button"
            onClick={() => refetch()}
            className={cx(
              "mt-5 h-11 rounded-full bg-neutral-950 px-6 text-sm font-semibold text-white hover:bg-neutral-800",
              focusRing,
            )}
          >
            Try again
          </button>
        </div>
      </div>
    );
  }

  if (userDataLoading || !theme) {
    return (
      <div className="flex min-h-[70vh] items-center justify-center">
        <div className="flex flex-col items-center gap-3">
          <div className="h-8 w-8 animate-spin rounded-full border-2 border-neutral-200 border-t-neutral-900" />
          <p className="text-sm text-neutral-500">
            Loading your store settings...
          </p>
        </div>
      </div>
    );
  }

  const tabs = [
    { id: "themes", label: "Looks", icon: Sparkles },
    { id: "colors", label: "Colors", icon: Palette },
    { id: "layout", label: "Products", icon: LayoutGrid },
  ] as const;

  return (
    <div className="min-h-screen">
      {/* Header */}
      <header className="sticky top-0 z-40 border-b border-neutral-200/80 bg-[#F6F7F9]/95 backdrop-blur-xl">
        <div className="mx-auto flex max-w-full items-center justify-between gap-4 px-4 py-3 sm:px-6 lg:px-8">
          <div className="min-w-0">
            <div className="flex items-center gap-2">
              <h1 className="truncate text-base font-semibold text-neutral-950">
                Customize your store
              </h1>
              <span
                className={cx(
                  "shrink-0 rounded-full px-2 py-0.5 text-[11px] font-medium",
                  hasChanges
                    ? "bg-amber-50 text-amber-700"
                    : "bg-emerald-50 text-emerald-700",
                )}
              >
                {hasChanges ? "Not saved yet" : "All changes saved"}
              </span>
            </div>
            <p className="mt-0.5 text-xs text-neutral-500">
              Pick a look, adjust colors, then save. Customers see your changes
              after you save.
            </p>
          </div>

          <div className="hidden items-center gap-2 xl:flex">
            {hasChanges && (
              <button
                type="button"
                onClick={resetTheme}
                disabled={isUpdating}
                className={cx(
                  "flex h-10 items-center gap-2 rounded-lg border border-neutral-200 bg-white px-4 text-sm font-medium text-neutral-700 hover:bg-neutral-50 disabled:opacity-50",
                  focusRing,
                )}
              >
                <RotateCcw size={15} />
                Undo changes
              </button>
            )}
            <SaveButton
              hasChanges={hasChanges}
              isUpdating={isUpdating}
              saved={saved}
              onClick={saveTheme}
            />
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-[1600px] px-4 py-5 pb-32 sm:px-6 lg:px-8 lg:py-7 xl:pb-7">
        <div aria-live="polite">
          {saveError && (
            <motion.div
              initial={{ opacity: 0, y: -8 }}
              animate={{ opacity: 1, y: 0 }}
              role="alert"
              className="mb-5 flex items-start gap-3 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700"
            >
              <X size={18} className="mt-0.5 shrink-0" />
              <span>{saveError}</span>
            </motion.div>
          )}

          {saved && (
            <motion.div
              initial={{ opacity: 0, y: -8 }}
              animate={{ opacity: 1, y: 0 }}
              role="status"
              className="mb-5 flex items-start gap-3 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-800"
            >
              <Check size={18} className="mt-0.5 shrink-0" />
              <span>Saved. Your store now uses this look.</span>
            </motion.div>
          )}
        </div>

        <div className="grid gap-6 xl:grid-cols-[400px_minmax(0,1fr)]">
          {/* Settings */}
          <aside className="min-w-0">
            <section className="overflow-hidden rounded-2xl border border-neutral-200 bg-white shadow-sm">
              <div
                role="tablist"
                aria-label="Appearance settings"
                className="flex border-b border-neutral-200 px-2 pt-2"
              >
                {tabs.map((tab) => {
                  const Icon = tab.icon;
                  const active = activeTab === tab.id;
                  return (
                    <button
                      key={tab.id}
                      type="button"
                      role="tab"
                      aria-selected={active}
                      aria-controls={`panel-${tab.id}`}
                      onClick={() => setActiveTab(tab.id)}
                      className={cx(
                        "relative flex min-h-[44px] flex-1 items-center justify-center gap-2 rounded-t-lg px-2 text-sm font-semibold transition",
                        active
                          ? "text-neutral-950"
                          : "text-neutral-500 hover:text-neutral-800",
                        focusRing,
                      )}
                    >
                      <Icon size={16} />
                      {tab.label}
                      {active && (
                        <motion.span
                          layoutId="appearance-tab-indicator"
                          className="absolute inset-x-0 bottom-[-1px] h-0.5 rounded-full bg-neutral-950"
                        />
                      )}
                    </button>
                  );
                })}
              </div>

              {/* Looks */}
              {activeTab === "themes" && (
                <div id="panel-themes" role="tabpanel">
                  <PanelHeader
                    title="Pick a look"
                    description="Choose a ready-made style. You can still change the colors and product layout afterwards."
                    badge={selectedPreset?.name}
                  />

                  <div className="flex gap-2 overflow-x-auto px-5 pt-4">
                    {FILTERS.map((filter) => (
                      <button
                        key={filter}
                        type="button"
                        onClick={() => {
                          setThemeFilter(filter);
                          setShowAllThemes(false);
                        }}
                        aria-pressed={themeFilter === filter}
                        className={cx(
                          "min-h-[36px] shrink-0 rounded-full px-4 text-xs font-medium transition",
                          themeFilter === filter
                            ? "bg-neutral-950 text-white"
                            : "bg-neutral-100 text-neutral-600 hover:bg-neutral-200",
                          focusRing,
                        )}
                      >
                        {filter}
                      </button>
                    ))}
                  </div>

                  <div className="grid grid-cols-2 gap-3 p-4">
                    {visibleThemes.map((p) => {
                      const selected =
                        sameColor(theme.brandColor, p.brandColor) &&
                        sameColor(theme.backgroundColor, p.backgroundColor) &&
                        theme.productLayout === p.productLayout;

                      return (
                        <button
                          key={p.name}
                          type="button"
                          onClick={() => selectPreset(p)}
                          aria-pressed={selected}
                          className={cx(
                            "overflow-hidden rounded-xl border text-left transition",
                            selected
                              ? "border-neutral-950 ring-2 ring-neutral-950/10"
                              : "border-neutral-200 hover:border-neutral-400",
                            focusRing,
                          )}
                        >
                          <MiniStore preset={p} selected={selected} />
                          <div className="border-t border-neutral-100 bg-white px-3 py-2.5">
                            <p className="truncate text-sm font-semibold text-neutral-900">
                              {p.name}
                            </p>
                            <p className="mt-0.5 line-clamp-1 text-xs text-neutral-500">
                              {p.description}
                            </p>
                          </div>
                        </button>
                      );
                    })}
                  </div>

                  {totalInFilter > 6 && (
                    <div className="border-t border-neutral-100 px-4 py-2">
                      <button
                        type="button"
                        onClick={() => setShowAllThemes((v) => !v)}
                        className={cx(
                          "flex min-h-[44px] w-full items-center justify-center gap-1.5 text-sm font-semibold text-neutral-700 hover:text-neutral-950",
                          focusRing,
                        )}
                      >
                        {showAllThemes
                          ? "Show fewer looks"
                          : `Show all ${totalInFilter} looks`}
                        <ChevronRight
                          size={15}
                          className={cx(
                            "transition-transform",
                            showAllThemes && "rotate-90",
                          )}
                        />
                      </button>
                    </div>
                  )}
                </div>
              )}

              {/* Colors */}
              {activeTab === "colors" && (
                <div id="panel-colors" role="tabpanel">
                  <PanelHeader
                    title="Choose your colors"
                    description="Your brand color is used for buttons, prices and highlights. The background sits behind your products."
                  />

                  <div className="space-y-6 p-5">
                    <ColorField
                      label="Brand color"
                      description="Buttons, prices and highlights"
                      value={theme.brandColor}
                      swatches={BRAND_SWATCHES}
                      onChange={(v) => updateColor("brandColor", v)}
                    />

                    <ColorField
                      label="Background color"
                      description="The page behind your products"
                      value={theme.backgroundColor}
                      swatches={BACKGROUND_SWATCHES}
                      onChange={(v) => updateColor("backgroundColor", v)}
                    />

                    <div
                      role="status"
                      className={cx(
                        "flex items-start gap-3 rounded-xl border px-4 py-3",
                        readabilityIsGood
                          ? "border-emerald-100 bg-emerald-50"
                          : "border-amber-200 bg-amber-50",
                      )}
                    >
                      <span
                        className={cx(
                          "mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full text-[11px] font-bold",
                          readabilityIsGood
                            ? "bg-emerald-100 text-emerald-700"
                            : "bg-amber-100 text-amber-700",
                        )}
                      >
                        {readabilityIsGood ? (
                          <Check size={12} strokeWidth={3} />
                        ) : (
                          "!"
                        )}
                      </span>
                      <div>
                        <p
                          className={cx(
                            "text-sm font-semibold",
                            readabilityIsGood
                              ? "text-emerald-800"
                              : "text-amber-800",
                          )}
                        >
                          {readabilityIsGood
                            ? "Easy to read"
                            : "Prices may be hard to read"}
                        </p>
                        <p
                          className={cx(
                            "mt-0.5 text-xs leading-5",
                            readabilityIsGood
                              ? "text-emerald-700"
                              : "text-amber-700",
                          )}
                        >
                          {readabilityIsGood
                            ? "Your brand color stands out well on this background."
                            : "Your brand color is too close to the background. Try a darker brand color or a lighter background."}
                        </p>
                      </div>
                    </div>
                  </div>
                </div>
              )}

              {/* Products */}
              {activeTab === "layout" && (
                <div id="panel-layout" role="tabpanel">
                  <PanelHeader
                    title="How should products appear?"
                    description="Choose how your products are arranged on your store."
                  />

                  <div className="space-y-2 p-4">
                    {LAYOUT_OPTIONS.map((option) => {
                      const selected = theme.productLayout === option.id;
                      return (
                        <button
                          key={option.id}
                          type="button"
                          onClick={() => updateLayout(option.id)}
                          aria-pressed={selected}
                          className={cx(
                            "flex min-h-[64px] w-full items-center gap-3 rounded-xl border p-3 text-left transition",
                            selected
                              ? "border-neutral-950 bg-neutral-50"
                              : "border-neutral-200 hover:border-neutral-400",
                            focusRing,
                          )}
                        >
                          <LayoutThumbnail
                            layout={option.id}
                            brandColor={theme.brandColor}
                            backgroundColor={theme.backgroundColor}
                          />
                          <div className="min-w-0 flex-1">
                            <p className="text-sm font-semibold text-neutral-900">
                              {option.name}
                            </p>
                            <p className="mt-0.5 text-xs leading-5 text-neutral-500">
                              {option.description}
                            </p>
                          </div>
                          {selected && (
                            <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-neutral-950 text-white">
                              <Check size={13} strokeWidth={3} />
                            </span>
                          )}
                        </button>
                      );
                    })}
                  </div>
                </div>
              )}
            </section>
          </aside>

          {/* Desktop preview */}
          <section className="hidden min-w-0 xl:block">
            <div className="sticky top-[88px]">
              <div className="overflow-hidden rounded-2xl border border-neutral-200 bg-white shadow-sm">
                <div className="flex items-center justify-between gap-3 border-b border-neutral-200 px-5 py-3">
                  <div className="flex items-center gap-3">
                    <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-neutral-100">
                      <Eye size={15} className="text-neutral-600" />
                    </div>
                    <div>
                      <h2 className="text-sm font-semibold text-neutral-900">
                        Preview of your store
                      </h2>
                      <p className="text-xs text-neutral-500">
                        Updates as you make changes. Nothing is live until you
                        save.
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center gap-1 rounded-lg bg-neutral-100 p-1">
                    <PreviewDeviceButton
                      active={previewDevice === "desktop"}
                      onClick={() => setPreviewDevice("desktop")}
                      icon={<Monitor size={14} />}
                      label="Computer"
                    />
                    <PreviewDeviceButton
                      active={previewDevice === "mobile"}
                      onClick={() => setPreviewDevice("mobile")}
                      icon={<Smartphone size={14} />}
                      label="Phone"
                    />
                  </div>
                </div>

                <div className="min-h-[680px] bg-[#ECEEF1] p-6 lg:p-8">
                  <div
                    className={cx(
                      "mx-auto transition-all duration-500",
                      previewDevice === "desktop" ? "w-full" : "max-w-[390px]",
                    )}
                  >
                    {previewDevice === "mobile" ? (
                      <PhonePreview theme={theme} store={store} />
                    ) : (
                      <DesktopPreview theme={theme} store={store} />
                    )}
                  </div>
                </div>
              </div>
            </div>
          </section>
        </div>
      </main>

      {/* Phone and tablet action bar */}
      <div className="fixed inset-x-0 bottom-0 z-50 border-t border-neutral-200 bg-white/95 p-3 pb-[max(0.75rem,env(safe-area-inset-bottom))] shadow-[0_-10px_30px_rgba(0,0,0,0.08)] backdrop-blur-xl xl:hidden">
        <div className="mx-auto flex max-w-xl items-center gap-2">
          <button
            type="button"
            onClick={() => setPreviewOpen(true)}
            className={cx(
              "flex h-12 flex-1 items-center justify-center gap-2 rounded-xl border border-neutral-300 text-sm font-semibold text-neutral-800 hover:bg-neutral-50",
              focusRing,
            )}
          >
            <Eye size={17} />
            Preview store
          </button>

          <button
            type="button"
            onClick={saveTheme}
            disabled={!hasChanges || isUpdating}
            className={cx(
              "flex h-12 flex-1 items-center justify-center gap-2 rounded-xl text-sm font-semibold transition",
              hasChanges
                ? "bg-neutral-950 text-white hover:bg-neutral-800"
                : "bg-neutral-200 text-neutral-500",
              focusRing,
            )}
          >
            {isUpdating ? (
              <>
                <span className="h-4 w-4 animate-spin rounded-full border-2 border-white/30 border-t-white" />
                Saving...
              </>
            ) : (
              <>
                <Save size={16} />
                Save changes
              </>
            )}
          </button>
        </div>

        {hasChanges && (
          <button
            type="button"
            onClick={resetTheme}
            disabled={isUpdating}
            className={cx(
              "mx-auto mt-2 flex min-h-[36px] items-center gap-1.5 text-xs font-medium text-neutral-600 underline",
              focusRing,
            )}
          >
            <RotateCcw size={13} />
            Undo changes
          </button>
        )}
      </div>

      {/* Phone and tablet preview sheet */}
      <AnimatePresence>
        {previewOpen && (
          <motion.div
            initial={{ y: "100%" }}
            animate={{ y: 0 }}
            exit={{ y: "100%" }}
            transition={{ type: "tween", duration: 0.25 }}
            role="dialog"
            aria-modal="true"
            aria-label="Preview of your store"
            className="fixed inset-0 z-[60] flex flex-col bg-white xl:hidden"
          >
            <div className="flex items-center justify-between gap-3 border-b border-neutral-200 px-4 py-3">
              <div>
                <h2 className="text-sm font-semibold text-neutral-900">
                  Preview of your store
                </h2>
                <p className="text-xs text-neutral-500">
                  {hasChanges
                    ? "Not live until you save."
                    : "This is how your store looks now."}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setPreviewOpen(false)}
                className={cx(
                  "flex h-11 items-center gap-1.5 rounded-full border border-neutral-300 px-4 text-sm font-semibold text-neutral-800",
                  focusRing,
                )}
              >
                <X size={16} />
                Close
              </button>
            </div>

            <div className="flex-1 overflow-y-auto bg-[#ECEEF1]">
              <div className="mx-auto max-w-[480px] bg-white shadow-sm">
                <Storefront theme={theme} store={store} mobile />
              </div>
            </div>

            <div className="border-t border-neutral-200 bg-white p-3 pb-[max(0.75rem,env(safe-area-inset-bottom))]">
              <div className="mx-auto flex max-w-xl gap-2">
                <button
                  type="button"
                  onClick={() => setPreviewOpen(false)}
                  className={cx(
                    "h-12 flex-1 rounded-xl border border-neutral-300 text-sm font-semibold text-neutral-800",
                    focusRing,
                  )}
                >
                  Keep editing
                </button>
                <button
                  type="button"
                  onClick={saveTheme}
                  disabled={!hasChanges || isUpdating}
                  className={cx(
                    "h-12 flex-1 rounded-xl text-sm font-semibold",
                    hasChanges
                      ? "bg-neutral-950 text-white"
                      : "bg-neutral-200 text-neutral-500",
                    focusRing,
                  )}
                >
                  {isUpdating ? "Saving..." : "Save changes"}
                </button>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/* Small pieces                                                               */
/* -------------------------------------------------------------------------- */

function SaveButton({
  hasChanges,
  isUpdating,
  saved,
  onClick,
}: {
  hasChanges: boolean;
  isUpdating: boolean;
  saved: boolean;
  onClick: () => void;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      disabled={!hasChanges || isUpdating}
      className={cx(
        "flex h-10 items-center gap-2 rounded-lg px-5 text-sm font-semibold transition",
        hasChanges
          ? "bg-neutral-950 text-white shadow-sm hover:bg-neutral-800"
          : "bg-neutral-200 text-neutral-500",
        focusRing,
      )}
    >
      {isUpdating ? (
        <>
          <span className="h-3.5 w-3.5 animate-spin rounded-full border-2 border-white/30 border-t-white" />
          Saving...
        </>
      ) : saved ? (
        <>
          <Check size={15} />
          Saved
        </>
      ) : (
        <>
          <Save size={15} />
          Save changes
        </>
      )}
    </button>
  );
}

function PanelHeader({
  title,
  description,
  badge,
}: {
  title: string;
  description: string;
  badge?: string;
}) {
  return (
    <div className="border-b border-neutral-100 px-5 py-4">
      <div className="flex items-start justify-between gap-3">
        <div>
          <h2 className="text-base font-semibold text-neutral-950">{title}</h2>
          <p className="mt-1 text-sm leading-5 text-neutral-500">
            {description}
          </p>
        </div>
        {badge && (
          <span className="shrink-0 rounded-full bg-neutral-100 px-2.5 py-1 text-xs font-semibold text-neutral-700">
            {badge}
          </span>
        )}
      </div>
    </div>
  );
}

function MiniStore({
  preset: p,
  selected,
}: {
  preset: ThemePreset;
  selected: boolean;
}) {
  return (
    <div
      className="relative h-[104px] overflow-hidden p-2.5"
      style={{ backgroundColor: p.backgroundColor }}
    >
      <div className="mb-2 flex items-center justify-between">
        <div className="h-2 w-8 rounded-full bg-neutral-900/80" />
        <div
          className="h-4 w-4 rounded-full"
          style={{ backgroundColor: p.brandColor }}
        />
      </div>

      <div
        className={cx(
          "grid h-[58px] gap-1.5",
          p.productLayout === "spacious" ? "grid-cols-1" : "grid-cols-2",
        )}
      >
        {[0, 1, 2, 3].map((item) => (
          <div key={item} className="rounded-[5px] bg-white/90 shadow-sm">
            <div
              className="h-5 rounded-t-[5px]"
              style={{ backgroundColor: `${p.brandColor}18` }}
            />
          </div>
        ))}
      </div>

      {selected && (
        <div className="absolute right-2 top-2 flex h-5 w-5 items-center justify-center rounded-full bg-neutral-950 text-white shadow-sm">
          <Check size={12} strokeWidth={3} />
        </div>
      )}
    </div>
  );
}

function ColorField({
  label,
  description,
  value,
  swatches,
  onChange,
}: {
  label: string;
  description: string;
  value: string;
  swatches: string[];
  onChange: (value: string) => void;
}) {
  const valid = isHexColor(value);
  const inputId = `color-${label.replace(/\s+/g, "-").toLowerCase()}`;

  return (
    <div>
      <p className="text-sm font-semibold text-neutral-900">{label}</p>
      <p className="mt-0.5 text-xs text-neutral-500">{description}</p>

      <div
        className="mt-3 flex flex-wrap gap-2"
        role="group"
        aria-label={`${label} suggestions`}
      >
        {swatches.map((color) => {
          const active = valid && sameColor(value, color);
          return (
            <button
              key={color}
              type="button"
              onClick={() => onChange(color)}
              aria-label={`Use ${color}`}
              aria-pressed={active}
              className={cx(
                "flex h-10 w-10 items-center justify-center rounded-full border transition",
                active
                  ? "border-neutral-950 ring-2 ring-neutral-950/20"
                  : "border-black/15 hover:scale-105",
                focusRing,
              )}
              style={{ backgroundColor: color }}
            >
              {active && (
                <Check
                  size={16}
                  strokeWidth={3}
                  color={getContrastText(color)}
                />
              )}
            </button>
          );
        })}
      </div>

      <div
        className={cx(
          "mt-3 flex items-center gap-3 rounded-xl border bg-white p-2",
          valid
            ? "border-neutral-200 focus-within:border-neutral-500"
            : "border-red-300",
        )}
      >
        <label className="relative h-10 w-10 shrink-0 cursor-pointer overflow-hidden rounded-lg border border-black/10">
          <span className="sr-only">Open color picker for {label}</span>
          <input
            type="color"
            value={valid ? value : "#000000"}
            onChange={(event) => onChange(event.target.value.toUpperCase())}
            className="absolute inset-[-8px] h-[calc(100%+16px)] w-[calc(100%+16px)] cursor-pointer opacity-0"
          />
          <span
            className="block h-full w-full"
            style={{ backgroundColor: valid ? value : "#000000" }}
          />
        </label>

        <div className="min-w-0 flex-1">
          <label
            htmlFor={inputId}
            className="block text-[11px] text-neutral-500"
          >
            Or type a color code
          </label>
          <input
            id={inputId}
            value={value}
            onChange={(event) => onChange(event.target.value)}
            maxLength={7}
            spellCheck={false}
            autoCapitalize="characters"
            className="w-full bg-transparent font-mono text-sm font-medium uppercase text-neutral-900 outline-none placeholder:text-neutral-300"
            placeholder="#278A4B"
          />
        </div>
      </div>

      {!valid && (
        <p className="mt-1.5 text-xs text-red-600">
          Enter a full color code with 6 characters, like #278A4B.
        </p>
      )}
    </div>
  );
}

function LayoutThumbnail({
  layout,
  brandColor,
  backgroundColor,
}: {
  layout: ProductLayout;
  brandColor: string;
  backgroundColor: string;
}) {
  const items = layout === "spacious" ? 2 : layout === "editorial" ? 3 : 4;

  return (
    <div
      className="flex h-12 w-[68px] shrink-0 overflow-hidden rounded-lg border border-neutral-200 p-1.5"
      style={{ backgroundColor }}
    >
      <div
        className={cx(
          "grid w-full gap-1",
          layout === "spacious" ? "grid-cols-1" : "grid-cols-2",
        )}
      >
        {Array.from({ length: items }).map((_, index) => (
          <div
            key={index}
            className={cx(
              "overflow-hidden rounded-[3px] bg-white",
              layout === "editorial" && index === 0 && "col-span-2",
            )}
          >
            <div
              className="h-full min-h-[6px]"
              style={{
                backgroundColor: `${brandColor}${layout === "editorial" && index === 0 ? "35" : "18"}`,
              }}
            />
          </div>
        ))}
      </div>
    </div>
  );
}

function PreviewDeviceButton({
  active,
  onClick,
  icon,
  label,
}: {
  active: boolean;
  onClick: () => void;
  icon: React.ReactNode;
  label: string;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-pressed={active}
      className={cx(
        "flex h-8 items-center gap-1.5 rounded-md px-3 text-xs font-semibold transition",
        active
          ? "bg-white text-neutral-900 shadow-sm"
          : "text-neutral-500 hover:text-neutral-800",
        focusRing,
      )}
    >
      {icon}
      {label}
    </button>
  );
}

/* -------------------------------------------------------------------------- */
/* Preview                                                                    */
/* -------------------------------------------------------------------------- */

function DesktopPreview({
  theme,
  store,
}: {
  theme: StoreTheme;
  store: StoreInfo;
}) {
  return (
    <div className="overflow-hidden rounded-xl border border-neutral-300 bg-white shadow-2xl shadow-black/10">
      <div className="flex h-10 items-center gap-2 border-b border-neutral-200 bg-[#F8F8F8] px-4">
        <span className="h-2.5 w-2.5 rounded-full bg-[#FF5F57]" />
        <span className="h-2.5 w-2.5 rounded-full bg-[#FEBC2E]" />
        <span className="h-2.5 w-2.5 rounded-full bg-[#28C840]" />
        <div className="mx-auto flex h-6 max-w-md flex-1 items-center justify-center rounded-md border border-neutral-200 bg-white px-3">
          <span className="truncate text-[10px] text-neutral-500">
            lumished.com/{store.slug ?? "your-store"}
          </span>
        </div>
        <div className="w-[54px]" />
      </div>
      <Storefront theme={theme} store={store} />
    </div>
  );
}

function PhonePreview({
  theme,
  store,
}: {
  theme: StoreTheme;
  store: StoreInfo;
}) {
  return (
    <div className="mx-auto max-w-[370px]">
      <div className="rounded-[38px] bg-[#161616] p-2 shadow-2xl shadow-black/20">
        <div className="overflow-hidden rounded-[31px] bg-white">
          <div className="flex h-7 items-center justify-center bg-white">
            <div className="h-4 w-24 rounded-full bg-black" />
          </div>
          <div className="max-h-[650px] overflow-hidden">
            <Storefront theme={theme} store={store} mobile />
          </div>
        </div>
      </div>
    </div>
  );
}

function Storefront({
  theme,
  store,
  mobile = false,
}: {
  theme: StoreTheme;
  store: StoreInfo;
  mobile?: boolean;
}) {
  const buttonText = getContrastText(theme.brandColor);

  const gridClass =
    theme.productLayout === "compact"
      ? "grid grid-cols-2 gap-2.5"
      : theme.productLayout === "spacious"
        ? "grid grid-cols-1 gap-5"
        : theme.productLayout === "editorial"
          ? "grid grid-cols-2 gap-x-3 gap-y-6"
          : "grid grid-cols-2 gap-3";

  return (
    <div
      className="min-h-[640px]"
      style={{ backgroundColor: theme.backgroundColor }}
    >
      <header className="border-b border-black/[0.06] bg-white/80 backdrop-blur-xl">
        <div
          className={cx(
            "mx-auto flex items-center justify-between gap-5",
            mobile ? "px-4 py-3" : "max-w-6xl px-6 py-4",
          )}
        >
          <div className="flex min-w-0 items-center gap-3">
            <div
              className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl text-sm font-bold"
              style={{ backgroundColor: theme.brandColor, color: buttonText }}
            >
              {store.name.charAt(0).toUpperCase()}
            </div>
            <div className="min-w-0">
              <h3 className="truncate text-sm font-bold text-neutral-950">
                {store.name}
              </h3>
              <p className="truncate text-[11px] text-neutral-500">
                Shop our latest products
              </p>
            </div>
          </div>

          <div
            className="relative flex h-9 w-9 shrink-0 items-center justify-center rounded-full"
            style={{ backgroundColor: theme.brandColor, color: buttonText }}
            aria-label="Cart with 2 items"
          >
            <ShoppingCart size={16} />
            <span className="absolute -right-1 -top-1 flex h-4 min-w-[16px] items-center justify-center rounded-full bg-white px-1 text-[9px] font-bold text-neutral-900 shadow ring-1 ring-black/10">
              2
            </span>
          </div>
        </div>
      </header>

      <div
        className={cx("mx-auto", mobile ? "px-4 py-7" : "max-w-6xl px-6 py-10")}
      >
        <div className="flex items-end justify-between gap-5">
          <div>
            <h2
              className={cx(
                "font-bold tracking-tight text-neutral-950",
                mobile ? "text-xl" : "text-2xl",
              )}
            >
              Our collection
            </h2>
            <p className="mt-1 max-w-md text-xs leading-5 text-neutral-600">
              Add what you like to your cart, then send your order on WhatsApp.
            </p>
          </div>

          {!mobile && (
            <div className="hidden items-center rounded-lg border border-black/[0.07] bg-white px-3 py-2 sm:flex">
              <Search size={13} className="text-neutral-400" />
              <span className="ml-2 text-[11px] text-neutral-500">
                Search products
              </span>
            </div>
          )}
        </div>

        <div className="mt-6 flex gap-2 overflow-hidden">
          {["All", "Fashion", "Accessories", "Electronics"].map(
            (category, index) => (
              <div
                key={category}
                className="shrink-0 rounded-full px-3 py-1.5 text-[10px] font-semibold"
                style={{
                  backgroundColor:
                    index === 0 ? theme.brandColor : "rgba(0,0,0,0.05)",
                  color: index === 0 ? buttonText : "rgba(0,0,0,0.6)",
                }}
              >
                {category}
              </div>
            ),
          )}
        </div>

        <div className={cx("mt-7", gridClass)}>
          {MOCK_PRODUCTS.map((product, index) => (
            <PreviewProductCard
              key={product.name}
              product={product}
              index={index}
              theme={theme}
              symbol={store.symbol}
              storeName={store.name}
              buttonText={buttonText}
            />
          ))}
        </div>
      </div>

      <footer className="border-t border-black/[0.06] px-6 py-6 text-center">
        <div className="flex items-center justify-center gap-2">
          <Store size={12} className="text-neutral-500" />
          <span className="text-[10px] font-medium text-neutral-500">
            Powered by Lumished
          </span>
        </div>
      </footer>
    </div>
  );
}

function PreviewProductCard({
  product,
  index,
  theme,
  symbol,
  storeName,
  buttonText,
}: {
  product: (typeof MOCK_PRODUCTS)[number];
  index: number;
  theme: StoreTheme;
  symbol: string;
  storeName: string;
  buttonText: string;
}) {
  const featured = theme.productLayout === "editorial" && index === 0;

  return (
    <article
      className={cx(
        "overflow-hidden rounded-xl border border-black/[0.06] bg-white shadow-sm",
        featured && "col-span-2",
      )}
    >
      <div
        className={cx(
          "relative overflow-hidden",
          theme.productLayout === "spacious"
            ? "aspect-[2/1]"
            : featured
              ? "aspect-[2.3/1]"
              : "aspect-square",
        )}
        style={{
          background: `linear-gradient(135deg, ${theme.brandColor}18, ${theme.brandColor}05)`,
        }}
      >
        <div
          className="absolute inset-[15%] rounded-full opacity-70"
          style={{ backgroundColor: `${theme.brandColor}16` }}
        />
        <div
          className="absolute bottom-[18%] left-[24%] h-[42%] w-[52%] rotate-[-7deg] rounded-[18%]"
          style={{ backgroundColor: `${theme.brandColor}32` }}
        />
        <div
          className="absolute right-3 top-3 rounded-full px-2 py-1 text-[9px] font-semibold"
          style={{ backgroundColor: theme.brandColor, color: buttonText }}
        >
          {product.category}
        </div>
      </div>

      <div className={cx("p-3", theme.productLayout === "compact" && "p-2.5")}>
        <p className="text-xs font-bold" style={{ color: theme.brandColor }}>
          {symbol}
          {product.price.toLocaleString()}
        </p>
        <h3 className="mt-1 line-clamp-1 text-xs font-semibold text-neutral-900">
          {product.name}
        </h3>
        <p className="mt-0.5 line-clamp-1 text-[10px] text-neutral-500">
          Quality product from {storeName}.
        </p>

        <button
          type="button"
          tabIndex={-1}
          className="mt-3 flex w-full items-center justify-center gap-1.5 rounded-lg px-3 py-2 text-[10px] font-semibold"
          style={{ backgroundColor: theme.brandColor, color: buttonText }}
        >
          <ShoppingCart size={11} />
          Add to cart
        </button>
      </div>
    </article>
  );
}
