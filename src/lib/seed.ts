import { DEV_ADMIN_EMAIL } from "@/lib/dev-credentials";
import type { CategoryId, StoreData } from "@/lib/types";

function photo(id: string) {
  return `https://images.unsplash.com/${id}?auto=format&fit=crop&w=1400&q=80`;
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
    slug: "chocolate-cake",
    name: "Chocolate Cake",
    description: "Dark chocolate sponge, chocolate ganache and a soft cocoa crumb. Serves 8–10.",
    price: 1850,
    category: "cakes",
    image: photo("photo-1578985545062-69928b1d9587"),
    featured: true,
    bestSeller: true,
  },
  {
    slug: "vanilla-cake",
    name: "Vanilla Cake",
    description: "Vanilla bean sponge with whipped vanilla buttercream and a clean, creamy finish. Serves 8–10.",
    price: 1650,
    category: "cakes",
    image: photo("photo-1535141192574-5d4897c12636"),
    featured: true,
  },
  {
    slug: "red-velvet-cake",
    name: "Red Velvet Cake",
    description: "Buttermilk velvet crumb, cream cheese frosting and a little cocoa. Serves 8–10.",
    price: 1890,
    compareAtPrice: 2100,
    category: "cakes",
    image: photo("photo-1616541823729-00fe0aacd32c"),
    featured: true,
    bestSeller: true,
  },
  {
    slug: "strawberry-cake",
    name: "Strawberry Cake",
    description: "Vanilla layers with fresh strawberry cream and fruit through the middle. Serves 8–10.",
    price: 1950,
    category: "cakes",
    image: photo("photo-1565958011703-44f9829ba187"),
    featured: true,
  },
  {
    slug: "cheesecake",
    name: "Cheesecake",
    description: "Baked vanilla cheesecake on a biscuit base, finished with a light berry gloss. Serves 8.",
    price: 2250,
    category: "cakes",
    image: photo("photo-1533134486753-c833f0ed4866"),
    featured: true,
    bestSeller: true,
  },
  {
    slug: "chocolate-cupcakes",
    name: "Chocolate Cupcakes",
    description: "Chocolate sponge topped with a swirl of chocolate buttercream. Priced each.",
    price: 85,
    category: "cupcakes",
    image: photo("photo-1614707267537-b85aaf00c4b7"),
  },
  {
    slug: "vanilla-cupcakes",
    name: "Vanilla Cupcakes",
    description: "Soft vanilla cakes with a tall swirl of vanilla buttercream. Priced each.",
    price: 75,
    category: "cupcakes",
    image: photo("photo-1486427944299-d1955d23e34d"),
  },
  {
    slug: "oreo-cupcakes",
    name: "Oreo Cupcakes",
    description: "Cookies-and-cream frosting on a chocolate base, finished with biscuit crumb. Priced each.",
    price: 80,
    compareAtPrice: 95,
    category: "cupcakes",
    image: photo("photo-1603532648955-039310d9ed75"),
    bestSeller: true,
  },
  {
    slug: "strawberry-cupcakes",
    name: "Strawberry Cupcakes",
    description: "Strawberry buttercream on a soft vanilla cake. Priced each.",
    price: 90,
    category: "cupcakes",
    image: photo("photo-1563729784474-d77dbb933a9e"),
    featured: true,
  },
  {
    slug: "chocolate-chip-cookies",
    name: "Chocolate Chip Cookies",
    description: "A box of six cookies with soft centres and pools of chocolate.",
    price: 250,
    category: "cookies",
    image: photo("photo-1499636136210-6f4ee915583e"),
    bestSeller: true,
  },
  {
    slug: "oreo-cookies",
    name: "Oreo Cookies",
    description: "A box of six chocolate cookies with a cookies-and-cream filling.",
    price: 280,
    category: "cookies",
    image: photo("photo-1558961363-fa8fdf82db35"),
  },
  {
    slug: "double-chocolate-cookies",
    name: "Double Chocolate Cookies",
    description: "A box of six dark cookies with extra chocolate chunks.",
    price: 270,
    category: "cookies",
    image: photo("photo-1618923850107-d1a234d7a73a"),
    featured: true,
  },
  {
    slug: "brownies",
    name: "Brownies",
    description: "A box of four fudgy chocolate brownies with a crackly top.",
    price: 280,
    compareAtPrice: 320,
    category: "other",
    image: photo("photo-1607920591413-4ec007e70023"),
    featured: true,
    bestSeller: true,
  },
  {
    slug: "doughnuts",
    name: "Doughnuts",
    description: "Soft yeast doughnuts with a vanilla glaze. Priced each.",
    price: 70,
    category: "other",
    image: photo("photo-1551024601-bec78aea704b"),
    bestSeller: true,
  },
  {
    slug: "waffles",
    name: "Waffles",
    description: "A golden waffle with berry compote and syrup. Prepared to order and best eaten fresh.",
    price: 180,
    category: "other",
    image: photo("photo-1562376552-0d160a2f238d"),
    featured: true,
  },
  {
    slug: "pancakes",
    name: "Pancakes",
    description: "A stack of three fluffy pancakes with syrup on the side. Prepared to order.",
    price: 160,
    category: "other",
    image: photo("photo-1567620905732-2d1ec7ab7445"),
  },
  {
    slug: "ice-cream",
    name: "Ice Cream",
    description: "Two scoops of vanilla or chocolate ice cream. Tell us the flavour in your order notes.",
    price: 120,
    category: "other",
    image: photo("photo-1497034825429-c15c198c53c4"),
  },
  {
    slug: "milkshakes",
    name: "Milkshakes",
    description: "A thick chocolate, vanilla or strawberry shake, blended to order. Add the flavour in your notes.",
    price: 150,
    category: "other",
    image: photo("photo-1572490122747-3968b75cc699"),
  },
  {
    slug: "cake-pops",
    name: "Cake Pops",
    description: "A box of six cake pops, dipped in chocolate and finished with sprinkles.",
    price: 300,
    category: "other",
    image: photo("photo-1612203985729-70726954388c"),
  },
];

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
    reviews: [
      {
        id: crypto.randomUUID(),
        name: "Awa J.",
        rating: 5,
        text: "The red velvet is the cake I order for every family Sunday. Moist, not too sweet, and it arrived still perfect.",
        approved: true,
        createdAt,
      },
      {
        id: crypto.randomUUID(),
        name: "Fatou S.",
        rating: 5,
        text: "Cupcakes for my daughter's school treat. Beautifully packed, and the children finished every last one.",
        approved: true,
        createdAt,
      },
      {
        id: crypto.randomUUID(),
        name: "Lamin T.",
        rating: 4,
        text: "The chocolate chip cookies taste like they just left the oven. I ordered a second box the same week.",
        approved: true,
        createdAt,
      },
      {
        id: crypto.randomUUID(),
        name: "Isatou C.",
        rating: 5,
        text: "We had the cheesecake for a birthday dinner. Elegant, creamy, and delivered right on time.",
        approved: true,
        createdAt,
      },
    ],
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
      phone: "+220 000 0000",
      whatsapp: "+220 000 0000",
      email: "hello@lulutreats.gm",
      instagram: "https://instagram.com/lulutreats",
      facebook: "https://facebook.com/lulutreats",
      address: "Kairaba Avenue, Serrekunda, The Gambia",
      hours: "Monday – Saturday, 9:00 – 20:00\nSunday, 11:00 – 18:00",
      about:
        "LULU TREATS is a small patisserie in Serrekunda. We bake in short batches each morning — butter cakes, cupcakes, cookies and a few extra treats — then deliver them across Greater Banjul while they are still at their best.\n\nNothing sits in a display case all day. If you can taste the chocolate, it was melted today. If you ordered a cake, it was frosted for you.\n\nA little sweetness, made properly.",
      deliveryFee: 75,
      freeDeliveryThreshold: 2000,
      mobileMoneyEnabled: false,
      mobileMoneyProvider: "Wave / Afrimoney",
      mobileMoneyNumber: "+220 000 0000",
      announcement: "Baked fresh every morning · Delivery across Greater Banjul",
      ownerPasswordIsDefault: true,
    },
    users: [
      {
        id: crypto.randomUUID(),
        email: DEV_ADMIN_EMAIL,
        name: "Lulu Treats",
        phone: "+220 000 0000",
        passwordHash,
        role: "admin",
        createdAt,
      },
    ],
    messages: [],
  };
}
