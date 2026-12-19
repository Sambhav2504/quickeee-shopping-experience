import type { ProductCategory, ProductVibe } from "../types/shopping";

export type CategoryConfig = {
  slug: "all" | ProductCategory;
  label: string;
  eyebrow: string;
  title: string;
  description: string;
  heroImage: string;
  heroAlt: string;
  heroPosition?: string;
  bannerImage?: string;
  bannerAlt?: string;
  bannerPosition?: string;
  secondaryHeroImage?: string;
  secondaryHeroAlt?: string;
};

export const CATEGORIES: CategoryConfig[] = [
  {
    slug: "all",
    label: "All",
    eyebrow: "Complete collection • 16 pieces",
    title: "All Pieces",
    description:
      "Every curated tee, sneaker, cap, bottom, and outerwear piece in one place. Free delivery above ₹999.",
    heroImage: "/products/out-cocoa-hoodie-lifestyle.webp",
    heroAlt: "Model wearing heavyweight cocoa oversized hoodie in studio",
    heroPosition: "object-[center_20%]",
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
    heroPosition: "object-[center_18%]",
    bannerImage: "/products/tee-chalk-relaxed-primary.webp",
    bannerAlt: "Crisp relaxed white cotton crew-neck tee close-up",
    bannerPosition: "object-[center_45%]",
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
    heroPosition: "object-[center_45%]",
    bannerImage: "/products/snk-cloud-leather-primary.webp",
    bannerAlt: "Sculpted white chunky leather sneakers close-up",
    bannerPosition: "object-[center_55%]",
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
    heroPosition: "object-[center_12%]",
    bannerImage: "/products/cap-matte-black-primary.webp",
    bannerAlt: "Blank white and black mesh trucker cap close-up",
    bannerPosition: "object-[center_42%]",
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
    heroPosition: "object-center",
    bannerImage: "/products/btm-stone-cargo-primary.webp",
    bannerAlt: "Olive utility cargo pants showing flap pockets and drape",
    bannerPosition: "object-[center_38%]",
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
    heroPosition: "object-[center_18%]",
    bannerImage: "/products/out-noir-leather-lifestyle.webp",
    bannerAlt: "Model wearing relaxed matte black leather jacket",
    bannerPosition: "object-[center_34%]",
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
