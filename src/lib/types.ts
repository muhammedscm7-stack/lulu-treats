export const CATEGORIES = [
  {
    id: "pastries",
    label: "Pastries",
    description: "Pies, cinnamon rolls, puff puff and spring rolls from our kitchen.",
  },
  {
    id: "plates",
    label: "Plates",
    description: "Wings, shrimp and a full box, ready to eat.",
  },
  {
    id: "cakes",
    label: "Cakes",
    description: "Layer cakes finished for birthdays, Sundays and every reason in between.",
  },
  {
    id: "cupcakes",
    label: "Cupcakes",
    description: "Small cakes with tall frosting, boxed and ready to share.",
  },
  {
    id: "cookies",
    label: "Cookies",
    description: "Boxes of six, baked until the edges are just crisp.",
  },
  {
    id: "other",
    label: "Other Treats",
    description: "Brownies, doughnuts, waffles, shakes and cake pops.",
  },
] as const;

export type CategoryId = (typeof CATEGORIES)[number]["id"];

export type Product = {
  id: string;
  slug: string;
  name: string;
  description: string;
  price: number;
  compareAtPrice: number | null;
  category: CategoryId;
  image: string;
  available: boolean;
  featured: boolean;
  bestSeller: boolean;
  createdAt: string;
};

export type ProductInput = Omit<Product, "id" | "slug" | "createdAt"> & {
  slug?: string;
};

export type Fulfillment = "delivery" | "collection";
export type PaymentMethod = "cod" | "collection" | "mobile_money";
export type OrderStatus =
  | "received"
  | "preparing"
  | "ready"
  | "out_for_delivery"
  | "delivered"
  | "rejected";

export type OrderItem = {
  productId: string;
  name: string;
  price: number;
  quantity: number;
  image: string;
};

export type Order = {
  id: string;
  orderNumber: string;
  userId: string | null;
  customerName: string;
  phone: string;
  email: string;
  address: string;
  notes: string;
  fulfillment: Fulfillment;
  paymentMethod: PaymentMethod;
  items: OrderItem[];
  subtotal: number;
  deliveryFee: number;
  discount: number;
  couponCode: string | null;
  total: number;
  status: OrderStatus;
  createdAt: string;
  updatedAt: string;
};

export type Review = {
  id: string;
  name: string;
  rating: number;
  text: string;
  approved: boolean;
  createdAt: string;
};

export type Coupon = {
  id: string;
  code: string;
  type: "percent" | "fixed";
  value: number;
  minOrder: number;
  active: boolean;
  expiresAt: string | null;
};

export type PublicCoupon = Pick<Coupon, "code" | "type" | "value" | "minOrder">;

export type ShopSettings = {
  phone: string;
  whatsapp: string;
  email: string;
  instagram: string;
  facebook: string;
  address: string;
  hours: string;
  about: string;
  deliveryFee: number;
  freeDeliveryThreshold: number;
  mobileMoneyEnabled: boolean;
  mobileMoneyProvider: string;
  mobileMoneyNumber: string;
  announcement: string;
  ownerPasswordIsDefault: boolean;
};

export type UserRole = "customer" | "admin";

export type User = {
  id: string;
  email: string;
  name: string;
  phone: string;
  passwordHash: string;
  role: UserRole;
  createdAt: string;
};

export type SessionUser = {
  id: string;
  email: string;
  name: string;
  phone: string;
  role: UserRole;
};

export type ContactMessage = {
  id: string;
  name: string;
  phone: string;
  email: string;
  body: string;
  read: boolean;
  createdAt: string;
};

export type StoreData = {
  products: Product[];
  orders: Order[];
  reviews: Review[];
  coupons: Coupon[];
  settings: ShopSettings;
  users: User[];
  messages: ContactMessage[];
};

export type ActionResult<T = undefined> =
  | { ok: true; data?: T; message?: string }
  | { ok: false; error: string };
