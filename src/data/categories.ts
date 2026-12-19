import type { ProductCategory } from "../types/shopping";

export type CategoryConfig = {
  slug: "all" | ProductCategory;
  label: string;
  title: string;
  description: string;
};

export const CATEGORIES: CategoryConfig[] = [
  {
    slug: "all",
    label: "All",
    title: "The Edit",
    description: "Curated streetwear essentials, delivered before the plan starts.",
  },
  {
    slug: "tees",
    label: "Tees",
    title: "Tees",
    description: "Heavyweight cotton, relaxed silhouettes, built for everyday rotation.",
  },
  {
    slug: "sneakers",
    label: "Sneakers",
    title: "Sneakers",
    description: "Low-tops, runners, and canvas staples ready to lace up.",
  },
  {
    slug: "caps",
    label: "Caps",
    title: "Caps",
    description: "One-size finishing touches in washed twill and corduroy.",
  },
  {
    slug: "bottoms",
    label: "Bottoms",
    title: "Bottoms",
    description: "Wide-leg pleats, cargos, and straight denim with clean drape.",
  },
  {
    slug: "outerwear",
    label: "Outerwear",
    title: "Outerwear",
    description: "Cropped workwear layers and shells for late-evening plans.",
  },
];

export const VALID_CATEGORY_SLUGS = new Set<string>(
  CATEGORIES.map((c) => c.slug)
);
