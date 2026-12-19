import type { ProductCategory, ProductVibe } from "../types/shopping";

export type CategoryConfig = {
  slug: "all" | ProductCategory;
  label: string;
  eyebrow: string;
  title: string;
  description: string;
  heroImage: string;
  heroAlt: string;
  secondaryHeroImage?: string;
  secondaryHeroAlt?: string;
};

export const CATEGORIES: CategoryConfig[] = [
  {
    slug: "all",
    label: "All",
    eyebrow: "New season drop • 60-min mock delivery",
    title: "Curated drops, delivered fast.",
    description:
      "Curated streetwear essentials, delivered before the plan starts. Free delivery above ₹999, easy size edits, and transparent pricing.",
    heroImage: "/products/out-cocoa-hoodie-lifestyle.webp",
    heroAlt: "Model wearing heavyweight cocoa oversized hoodie in studio",
    secondaryHeroImage: "/products/btm-charcoal-wide-lifestyle.webp",
    secondaryHeroAlt:
      "Model wearing wide-leg stone-ivory tailored trousers and olive shirt in warm studio",
  },
  {
    slug: "tees",
    label: "Tees",
    eyebrow: "Category edit • 5 styles",
    title: "Tees",
    description:
      "Heavyweight cotton, relaxed silhouettes, and clean neutral washes built for everyday rotation.",
    heroImage: "/products/tee-noir-oversized-lifestyle.webp",
    heroAlt: "Model wearing heavyweight black oversized crew-neck t-shirt",
  },
  {
    slug: "sneakers",
    label: "Sneakers",
    eyebrow: "Category edit • 4 styles",
    title: "Sneakers",
    description:
      "Sculpted leather low-tops, chunky creams, and clean canvas staples ready to lace up.",
    heroImage: "/products/snk-cloud-leather-lifestyle.webp",
    heroAlt: "Model wearing sculpted white chunky leather sneakers on concrete bench",
  },
  {
    slug: "caps",
    label: "Caps",
    eyebrow: "Category edit • 2 styles",
    title: "Caps",
    description:
      "One-size logo-free finishing touches in crisp cotton and breathable mesh.",
    heroImage: "/products/cap-matte-black-lifestyle.webp",
    heroAlt: "Model wearing blank white and black mesh trucker cap",
  },
  {
    slug: "bottoms",
    label: "Bottoms",
    eyebrow: "Category edit • 3 styles",
    title: "Bottoms",
    description:
      "Wide-leg pleats, stone tailored trousers, and olive utility cargos with clean drape.",
    heroImage: "/products/btm-stone-cargo-lifestyle.webp",
    heroAlt: "Waist-down studio view of olive utility cargo pants",
  },
  {
    slug: "outerwear",
    label: "Outerwear",
    eyebrow: "Category edit • 2 styles",
    title: "Outerwear",
    description:
      "Heavyweight fleece hoodies and relaxed leather layers built for late-evening plans.",
    heroImage: "/products/out-noir-leather-lifestyle.webp",
    heroAlt: "Model wearing relaxed matte black leather jacket on studio stool",
  },
];

export const VIBE_OPTIONS: { value: ProductVibe; label: string }[] = [
  { value: "street", label: "Street" },
  { value: "minimal", label: "Minimal" },
  { value: "party", label: "Party" },
  { value: "everyday", label: "Everyday" },
];

export const VALID_CATEGORY_SLUGS = new Set<string>(
  CATEGORIES.map((c) => c.slug)
);
