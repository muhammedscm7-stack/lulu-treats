import "server-only";

import fs from "fs/promises";
import path from "path";
import bcrypt from "bcryptjs";
import { initialAdminPassword } from "@/lib/dev-credentials";
import { ShopError } from "@/lib/errors";
import { BROWNIE_PHOTO, buildInitialStore, missingKitchenProducts, withoutRetiredCatalogue } from "@/lib/seed";
import type {
  ContactMessage,
  Coupon,
  Order,
  OrderStatus,
  Product,
  ProductInput,
  Review,
  ShopSettings,
  StoreData,
  User,
} from "@/lib/types";
import type { Database } from "@/lib/db/types";

const dataFile = path.join(process.cwd(), "data", "store.json");

let chain: Promise<unknown> = Promise.resolve();

function exclusive<T>(fn: () => Promise<T>): Promise<T> {
  const run = chain.then(fn, fn);
  chain = run.then(
    () => undefined,
    () => undefined,
  );
  return run;
}

function clone<T>(value: T): T {
  return structuredClone(value);
}

function migrate(store: StoreData): StoreData {
  store.messages ??= [];
  store.orders ??= [];
  store.reviews ??= [];
  store.coupons ??= [];
  store.users ??= [];
  store.products ??= [];
  store.settings ??= buildInitialStore("").settings;
  store.settings.freeDeliveryThreshold ??= 2000;
  store.settings.mobileMoneyEnabled ??= false;
  store.settings.mobileMoneyProvider ??= "Wave / Afrimoney";
  store.settings.mobileMoneyNumber ??= store.settings.whatsapp ?? "";
  store.settings.announcement ??= "";
  store.settings.ownerPasswordIsDefault ??= false;

  withoutRetiredCatalogue(store);

  const additions = missingKitchenProducts(new Set(store.products.map((product) => product.slug)), new Date().toISOString());
  if (additions.length > 0) store.products = [...additions, ...store.products];

  const brownies = store.products.find((product) => product.slug === "brownies");
  if (brownies && !brownies.image.startsWith("/photos/")) brownies.image = BROWNIE_PHOTO;

  const shopNumber = buildInitialStore("").settings.phone;
  const previousNumbers = new Set(["2200000000", "2202892378", "2892378", "0000000", "872891218"]);
  const digits = (value: string) => value.replace(/\D/g, "");
  if (previousNumbers.has(digits(store.settings.phone))) {
    store.settings.phone = shopNumber;
    store.settings.whatsapp = shopNumber;
    store.settings.mobileMoneyNumber = shopNumber;
  }
  for (const user of store.users) {
    if (user.role === "admin" && previousNumbers.has(digits(user.phone))) user.phone = shopNumber;
  }
  if (store.settings.mobileMoneyProvider === "Wave / Afrimoney") {
    store.settings.mobileMoneyEnabled = true;
    store.settings.mobileMoneyProvider = "Wave";
  }
  const retiredCoupons = new Set(["SWEET10", "LULU50", "WELCOME15"]);
  store.coupons = store.coupons.filter((coupon) => !retiredCoupons.has(coupon.code.toUpperCase()));
  const shop = buildInitialStore("").settings;
  const oldAddresses = new Set([
    "Kairaba Avenue, Serrekunda, The Gambia",
    "Serrekunda, The Gambia",
  ]);
  if (oldAddresses.has(store.settings.address.trim())) store.settings.address = shop.address;
  if (
    store.settings.about.startsWith("LULU TREATS is a small patisserie in Serrekunda.") ||
    store.settings.about.includes("Cakes and smaller sweets are baked to order as well.")
  ) {
    store.settings.about = shop.about;
  } else if (store.settings.about.includes("in Serrekunda")) {
    store.settings.about = store.settings.about.replaceAll("in Serrekunda", "in Fajara");
  }
  return store;
}

async function writeUnlocked(store: StoreData) {
  await fs.mkdir(path.dirname(dataFile), { recursive: true });
  await fs.writeFile(dataFile, JSON.stringify(store, null, 2), "utf8");
}

async function readUnlocked(): Promise<StoreData> {
  try {
    const raw = await fs.readFile(dataFile, "utf8");
    const parsed = JSON.parse(raw) as StoreData;
    const before = JSON.stringify(parsed);
    const store = migrate(parsed);
    if (JSON.stringify(store) !== before) await writeUnlocked(store);
    return store;
  } catch (error) {
    const code = (error as NodeJS.ErrnoException).code;
    if (code !== "ENOENT") throw error;
    const passwordHash = await bcrypt.hash(initialAdminPassword(), 10);
    const store = buildInitialStore(passwordHash);
    await writeUnlocked(store);
    console.info("LULU TREATS catalogue created in data/store.json");
    return store;
  }
}

function requireProduct(store: StoreData, id: string) {
  const product = store.products.find((item) => item.id === id);
  if (!product) throw new ShopError("This treat could not be found.");
  return product;
}

export const localDb: Database = {
  async listProducts() {
    return exclusive(async () => clone((await readUnlocked()).products));
  },
  async getProduct(id) {
    return exclusive(async () => clone((await readUnlocked()).products.find((item) => item.id === id) ?? null));
  },
  async getProductBySlug(slug) {
    return exclusive(async () => clone((await readUnlocked()).products.find((item) => item.slug === slug) ?? null));
  },
  async createProduct(input: ProductInput & { slug: string }) {
    return exclusive(async () => {
      const store = await readUnlocked();
      const product: Product = {
        id: crypto.randomUUID(),
        slug: input.slug,
        name: input.name,
        description: input.description,
        price: input.price,
        compareAtPrice: input.compareAtPrice,
        category: input.category,
        image: input.image,
        available: input.available,
        featured: input.featured,
        bestSeller: input.bestSeller,
        createdAt: new Date().toISOString(),
      };
      store.products.unshift(product);
      await writeUnlocked(store);
      return clone(product);
    });
  },
  async updateProduct(id, input) {
    return exclusive(async () => {
      const store = await readUnlocked();
      const product = requireProduct(store, id);
      Object.assign(product, {
        slug: input.slug,
        name: input.name,
        description: input.description,
        price: input.price,
        compareAtPrice: input.compareAtPrice,
        category: input.category,
        image: input.image,
        available: input.available,
        featured: input.featured,
        bestSeller: input.bestSeller,
      });
      await writeUnlocked(store);
      return clone(product);
    });
  },
  async deleteProduct(id) {
    return exclusive(async () => {
      const store = await readUnlocked();
      const before = store.products.length;
      store.products = store.products.filter((item) => item.id !== id);
      if (store.products.length === before) throw new ShopError("This treat could not be found.");
      await writeUnlocked(store);
    });
  },
  async listOrders() {
    return exclusive(async () =>
      clone((await readUnlocked()).orders.sort((a, b) => b.createdAt.localeCompare(a.createdAt))),
    );
  },
  async getOrder(id) {
    return exclusive(async () => clone((await readUnlocked()).orders.find((item) => item.id === id) ?? null));
  },
  async getOrderByNumber(orderNumber) {
    const wanted = orderNumber.trim().toUpperCase();
    return exclusive(async () =>
      clone((await readUnlocked()).orders.find((item) => item.orderNumber.toUpperCase() === wanted) ?? null),
    );
  },
  async createOrder(order: Order) {
    return exclusive(async () => {
      const store = await readUnlocked();
      store.orders.unshift(order);
      await writeUnlocked(store);
      return clone(order);
    });
  },
  async updateOrderStatus(id, status: OrderStatus) {
    return exclusive(async () => {
      const store = await readUnlocked();
      const order = store.orders.find((item) => item.id === id);
      if (!order) throw new ShopError("This order could not be found.");
      order.status = status;
      order.updatedAt = new Date().toISOString();
      await writeUnlocked(store);
      return clone(order);
    });
  },
  async listOrdersForCustomer(userId, email) {
    const wanted = email.trim().toLowerCase();
    return exclusive(async () =>
      clone(
        (await readUnlocked()).orders
          .filter((order) => order.userId === userId || (wanted && order.email.toLowerCase() === wanted))
          .sort((a, b) => b.createdAt.localeCompare(a.createdAt)),
      ),
    );
  },
  async listReviews(approvedOnly) {
    return exclusive(async () => {
      const reviews = (await readUnlocked()).reviews.filter((review) => (approvedOnly ? review.approved : true));
      return clone(reviews.sort((a, b) => b.createdAt.localeCompare(a.createdAt)));
    });
  },
  async createReview(input) {
    return exclusive(async () => {
      const store = await readUnlocked();
      const review: Review = { ...input, id: crypto.randomUUID(), createdAt: new Date().toISOString() };
      store.reviews.unshift(review);
      await writeUnlocked(store);
      return clone(review);
    });
  },
  async setReviewApproval(id, approved) {
    return exclusive(async () => {
      const store = await readUnlocked();
      const review = store.reviews.find((item) => item.id === id);
      if (!review) throw new ShopError("This review could not be found.");
      review.approved = approved;
      await writeUnlocked(store);
    });
  },
  async deleteReview(id) {
    return exclusive(async () => {
      const store = await readUnlocked();
      store.reviews = store.reviews.filter((item) => item.id !== id);
      await writeUnlocked(store);
    });
  },
  async listCoupons() {
    return exclusive(async () => clone((await readUnlocked()).coupons));
  },
  async findCoupon(code) {
    const wanted = code.trim().toUpperCase();
    return exclusive(async () =>
      clone((await readUnlocked()).coupons.find((item) => item.code.toUpperCase() === wanted) ?? null),
    );
  },
  async createCoupon(input) {
    return exclusive(async () => {
      const store = await readUnlocked();
      if (store.coupons.some((item) => item.code.toUpperCase() === input.code.toUpperCase())) {
        throw new ShopError("That coupon code already exists.");
      }
      const coupon: Coupon = { ...input, id: crypto.randomUUID(), code: input.code.toUpperCase() };
      store.coupons.unshift(coupon);
      await writeUnlocked(store);
      return clone(coupon);
    });
  },
  async updateCoupon(id, input) {
    return exclusive(async () => {
      const store = await readUnlocked();
      const coupon = store.coupons.find((item) => item.id === id);
      if (!coupon) throw new ShopError("This coupon could not be found.");
      if (store.coupons.some((item) => item.id !== id && item.code.toUpperCase() === input.code.toUpperCase())) {
        throw new ShopError("That coupon code already exists.");
      }
      Object.assign(coupon, { ...input, code: input.code.toUpperCase() });
      await writeUnlocked(store);
      return clone(coupon);
    });
  },
  async deleteCoupon(id) {
    return exclusive(async () => {
      const store = await readUnlocked();
      store.coupons = store.coupons.filter((item) => item.id !== id);
      await writeUnlocked(store);
    });
  },
  async getSettings() {
    return exclusive(async () => clone((await readUnlocked()).settings));
  },
  async updateSettings(input: ShopSettings) {
    return exclusive(async () => {
      const store = await readUnlocked();
      store.settings = input;
      await writeUnlocked(store);
      return clone(store.settings);
    });
  },
  async findUserByEmail(email) {
    const wanted = email.trim().toLowerCase();
    return exclusive(async () =>
      clone((await readUnlocked()).users.find((user) => user.email.toLowerCase() === wanted) ?? null),
    );
  },
  async findUserById(id) {
    return exclusive(async () => clone((await readUnlocked()).users.find((user) => user.id === id) ?? null));
  },
  async createUser(input) {
    return exclusive(async () => {
      const store = await readUnlocked();
      if (store.users.some((user) => user.email.toLowerCase() === input.email.toLowerCase())) {
        throw new ShopError("An account with that email already exists.");
      }
      const user: User = {
        ...input,
        email: input.email.toLowerCase(),
        id: crypto.randomUUID(),
        createdAt: new Date().toISOString(),
      };
      store.users.push(user);
      await writeUnlocked(store);
      return clone(user);
    });
  },
  async updateUser(id, patch) {
    return exclusive(async () => {
      const store = await readUnlocked();
      const user = store.users.find((item) => item.id === id);
      if (!user) throw new ShopError("This account could not be found.");
      if (patch.name != null) user.name = patch.name;
      if (patch.phone != null) user.phone = patch.phone;
      if (patch.passwordHash != null) user.passwordHash = patch.passwordHash;
      await writeUnlocked(store);
      return clone(user);
    });
  },
  async listCustomers() {
    return exclusive(async () =>
      clone((await readUnlocked()).users.filter((user) => user.role === "customer")),
    );
  },
  async listMessages() {
    return exclusive(async () =>
      clone((await readUnlocked()).messages.sort((a, b) => b.createdAt.localeCompare(a.createdAt))),
    );
  },
  async createMessage(input) {
    return exclusive(async () => {
      const store = await readUnlocked();
      const message: ContactMessage = {
        ...input,
        id: crypto.randomUUID(),
        read: false,
        createdAt: new Date().toISOString(),
      };
      store.messages.unshift(message);
      await writeUnlocked(store);
      return clone(message);
    });
  },
  async markMessageRead(id) {
    return exclusive(async () => {
      const store = await readUnlocked();
      const message = store.messages.find((item) => item.id === id);
      if (!message) return;
      message.read = true;
      await writeUnlocked(store);
    });
  },
  async deleteMessage(id) {
    return exclusive(async () => {
      const store = await readUnlocked();
      store.messages = store.messages.filter((item) => item.id !== id);
      await writeUnlocked(store);
    });
  },
  async exportStore() {
    return exclusive(async () => clone(await readUnlocked()));
  },
};
