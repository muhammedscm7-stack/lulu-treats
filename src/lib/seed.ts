import { DEV_ADMIN_EMAIL } from "@/lib/dev-credentials";
import type { CategoryId, Product, StoreData } from "@/lib/types";

function kitchen(file: string) {
  return `/photos/${file}`;
}

type SeedProduct = {
  slug: string;
  name: string;
  description: string;
  price: number;
  compareAtPrice?: number;
  category: CategoryId;
  image: string;
  featured?: boolean;
  bestSeller?: boolean;
};

const products: SeedProduct[] = [
  {
    slug: "cinnamon-rolls",
    name: "Cinnamon Rolls",
    description: "Soft rolls with a cinnamon swirl and a ribbon of icing, baked in our tray. Priced each.",
    price: 80,
    category: "pastries",
    image: kitchen("cinnamon-rolls.jpg"),
    featured: true,
    bestSeller: true,
  },
  {
    slug: "cheese-pastries",
    name: "Cheese Pastries",
    description: "Golden pastries with a cheese filling and a scatter of herbs. Priced each.",
    price: 75,
    category: "pastries",
    image: kitchen("cheese-pastries.jpg"),
    featured: true,
  },
  {
    slug: "lulu-pies",
    name: "Lulu Pies",
    description: "A sealed tray of four pies, packed with the Lulu sticker and ready to take home.",
    price: 200,
    category: "pastries",
    image: kitchen("lulu-pies.jpg"),
    featured: true,
    bestSeller: true,
  },
  {
    slug: "wings-meal",
    name: "Wings Meal",
    description: "Crispy glazed wings with chips, fresh salad and a pot of sauce.",
    price: 450,
    category: "plates",
    image: kitchen("wings-meal.jpg"),
    featured: true,
    bestSeller: true,
  },
  {
    slug: "shrimp-box",
    name: "Shrimp Box",
    description: "Glazed shrimp with a grilled fillet, salad and sauce, packed in a box.",
    price: 550,
    category: "plates",
    image: kitchen("shrimp-box.jpg"),
    bestSeller: true,
  },
  {
    slug: "puff-puff",
    name: "Puff Puff",
    description: "A box of warm, golden puff puff.",
    price: 150,
    category: "pastries",
    image: kitchen("puff-puff.jpg"),
    bestSeller: true,
  },
  {
    slug: "spring-rolls",
    name: "Spring Rolls",
    description: "A sealed tray of spring rolls, packed to go.",
    price: 180,
    category: "pastries",
    image: kitchen("spring-rolls.jpg"),
  },
  {
    slug: "folded-pies",
    name: "Folded Pies",
    description: "A sealed tray of three folded pies, packed with the Lulu sticker.",
    price: 180,
    category: "pastries",
    image: kitchen("folded-pies.jpg"),
  },
  {
    slug: "pastry-box",
    name: "Pastry Box",
    description: "Two cheese pastries with a sachet of sauce.",
    price: 160,
    category: "plates",
    image: kitchen("pastry-box.jpg"),
  },
  {
    slug: "snack-box",
    name: "Snack Box",
    description: "A cheese pastry, puff puff and a pot of sauce.",
    price: 200,
    category: "plates",
    image: kitchen("snack-box.jpg"),
  },
  {
    slug: "puff-puff-and-corn",
    name: "Puff Puff and Corn",
    description: "Four puff puff, a roasted corn cob and a pot of sauce.",
    price: 250,
    category: "plates",
    image: kitchen("puff-puff-and-corn.jpg"),
  },
  {
    slug: "dates",
    name: "Dates",
    description: "A small plate of dates, wrapped and ready to share.",
    price: 50,
    category: "pastries",
    image: kitchen("dates.jpg"),
  },
  {
    slug: "brownies",
    name: "Brownies",
    description: "A chocolate brownie tray from our kitchen. Priced for a box of four.",
    price: 280,
    compareAtPrice: 320,
    category: "pastries",
    image: kitchen("brownie-tray.jpg"),
    bestSeller: true,
  },
];

const kitchenSlugs = new Set([
  "cinnamon-rolls",
  "cheese-pastries",
  "lulu-pies",
  "wings-meal",
  "shrimp-box",
  "puff-puff",
  "spring-rolls",
  "folded-pies",
  "pastry-box",
  "snack-box",
  "puff-puff-and-corn",
  "dates",
  "brownies",
]);

export const retiredSlugs = new Set([
  "chocolate-cake",
  "vanilla-cake",
  "red-velvet-cake",
  "strawberry-cake",
  "cheesecake",
  "chocolate-cupcakes",
  "vanilla-cupcakes",
  "oreo-cupcakes",
  "strawberry-cupcakes",
  "chocolate-chip-cookies",
  "oreo-cookies",
  "double-chocolate-cookies",
  "doughnuts",
  "waffles",
  "pancakes",
  "ice-cream",
  "milkshakes",
  "cake-pops",
]);

const sampleReviewTexts = new Set([
  "The red velvet is the cake I order for every family Sunday. Moist, not too sweet, and it arrived still perfect.",
  "Cupcakes for my daughter's school treat. Beautifully packed, and the children finished every last one.",
  "The chocolate chip cookies taste like they just left the oven. I ordered a second box the same week.",
  "We had the cheesecake for a birthday dinner. Elegant, creamy, and delivered right on time.",
]);

export function withoutRetiredCatalogue(store: StoreData) {
  store.products = store.products.filter((product) => !retiredSlugs.has(product.slug));
  store.reviews = store.reviews.filter((review) => !sampleReviewTexts.has(review.text));
  const brownies = store.products.find((product) => product.slug === "brownies");
  if (brownies && brownies.category !== "pastries") brownies.category = "pastries";
}

export const BROWNIE_PHOTO = "/photos/brownie-tray.jpg";

export function missingKitchenProducts(existingSlugs: ReadonlySet<string>, createdAt: string): Product[] {
  return products
    .filter((product) => kitchenSlugs.has(product.slug) && !existingSlugs.has(product.slug))
    .map((product) => ({
      id: crypto.randomUUID(),
      slug: product.slug,
      name: product.name,
      description: product.description,
      price: product.price,
      compareAtPrice: product.compareAtPrice ?? null,
      category: product.category,
      image: product.image,
      available: true,
      featured: Boolean(product.featured),
      bestSeller: Boolean(product.bestSeller),
      createdAt,
    }));
}

export function buildInitialStore(passwordHash: string): StoreData {
  const createdAt = new Date().toISOString();

  return {
    products: products.map((product) => ({
      id: crypto.randomUUID(),
      slug: product.slug,
      name: product.name,
      description: product.description,
      price: product.price,
      compareAtPrice: product.compareAtPrice ?? null,
      category: product.category,
      image: product.image,
      available: true,
      featured: Boolean(product.featured),
      bestSeller: Boolean(product.bestSeller),
      createdAt,
    })),
    orders: [],
    reviews: [],
    coupons: [
      {
        id: crypto.randomUUID(),
        code: "SWEET10",
        type: "percent",
        value: 10,
        minOrder: 400,
        active: true,
        expiresAt: null,
      },
      {
        id: crypto.randomUUID(),
        code: "LULU50",
        type: "fixed",
        value: 50,
        minOrder: 300,
        active: true,
        expiresAt: null,
      },
      {
        id: crypto.randomUUID(),
        code: "WELCOME15",
        type: "percent",
        value: 15,
        minOrder: 800,
        active: true,
        expiresAt: null,
      },
    ],
    settings: {
      phone: "+220 289 2378",
      whatsapp: "+220 289 2378",
      email: "hello@lulutreats.gm",
      instagram: "https://instagram.com/lulutreats",
      facebook: "https://facebook.com/lulutreats",
      address: "Kairaba Avenue, Serrekunda, The Gambia",
      hours: "Monday – Saturday, 9:00 – 20:00\nSunday, 11:00 – 18:00",
      about:
        "LULU TREATS is a small kitchen in Serrekunda. We pack pies, pastries, puff puff, cinnamon rolls and full plates, then deliver them across Greater Banjul while they are still at their best.\n\nThe photos on this menu are from our own kitchen.\n\nA little sweetness, made properly.",
      deliveryFee: 75,
      freeDeliveryThreshold: 2000,
      mobileMoneyEnabled: false,
      mobileMoneyProvider: "Wave / Afrimoney",
      mobileMoneyNumber: "+220 289 2378",
      announcement: "Baked fresh every morning · Delivery across Greater Banjul",
      ownerPasswordIsDefault: true,
    },
    users: [
      {
        id: crypto.randomUUID(),
        email: DEV_ADMIN_EMAIL,
        name: "Lulu Treats",
        phone: "+220 289 2378",
        passwordHash,
        role: "admin",
        createdAt,
      },
    ],
    messages: [],
  };
}
