import "server-only";

import bcrypt from "bcryptjs";
import type { PostgrestError } from "@supabase/supabase-js";
import { initialAdminPassword } from "@/lib/dev-credentials";
import { ShopError } from "@/lib/errors";
import { buildInitialStore } from "@/lib/seed";
import { getServiceClient } from "@/lib/supabase/admin";
import type {
  ContactMessage,
  Coupon,
  Order,
  OrderStatus,
  Product,
  Review,
  ShopSettings,
  User,
} from "@/lib/types";
import type { Database } from "@/lib/db/types";

type ProductRow = {
  id: string;
  slug: string;
  name: string;
  description: string;
  price: number;
  compare_at_price: number | null;
  category: Product["category"];
  image: string;
  available: boolean;
  featured: boolean;
  best_seller: boolean;
  created_at: string;
};

type OrderRow = {
  id: string;
  order_number: string;
  user_id: string | null;
  customer_name: string;
  phone: string;
  email: string;
  address: string;
  notes: string;
  fulfillment: Order["fulfillment"];
  payment_method: Order["paymentMethod"];
  items: Order["items"];
  subtotal: number;
  delivery_fee: number;
  discount: number;
  coupon_code: string | null;
  total: number;
  status: OrderStatus;
  created_at: string;
  updated_at: string;
};

type ReviewRow = {
  id: string;
  name: string;
  rating: number;
  body: string;
  approved: boolean;
  created_at: string;
};

type CouponRow = {
  id: string;
  code: string;
  type: Coupon["type"];
  value: number;
  min_order: number;
  active: boolean;
  expires_at: string | null;
};

type SettingsRow = {
  id: string;
  phone: string;
  whatsapp: string;
  email: string;
  instagram: string;
  facebook: string;
  address: string;
  hours: string;
  about: string;
  delivery_fee: number;
  free_delivery_threshold: number;
  mobile_money_enabled: boolean;
  mobile_money_provider: string;
  mobile_money_number: string;
  announcement: string;
  owner_password_is_default: boolean;
};

type UserRow = {
  id: string;
  email: string;
  name: string;
  phone: string;
  password_hash: string;
  role: User["role"];
  created_at: string;
};

type MessageRow = {
  id: string;
  name: string;
  phone: string;
  email: string;
  body: string;
  read: boolean;
  created_at: string;
};

function fail(error: PostgrestError, fallback = "The shop database could not be reached. Please try again."): never {
  console.error(error);
  if (error.code === "42P01" || /does not exist/i.test(error.message)) {
    throw new ShopError("Supabase tables are missing. Run supabase/schema.sql in the SQL editor, then refresh.");
  }
  if (error.code === "23505") throw new ShopError("That record already exists.");
  throw new ShopError(fallback);
}

function productFromRow(row: ProductRow): Product {
  return {
    id: row.id,
    slug: row.slug,
    name: row.name,
    description: row.description,
    price: row.price,
    compareAtPrice: row.compare_at_price,
    category: row.category,
    image: row.image,
    available: row.available,
    featured: row.featured,
    bestSeller: row.best_seller,
    createdAt: row.created_at,
  };
}

function productToRow(product: Product): ProductRow {
  return {
    id: product.id,
    slug: product.slug,
    name: product.name,
    description: product.description,
    price: product.price,
    compare_at_price: product.compareAtPrice,
    category: product.category,
    image: product.image,
    available: product.available,
    featured: product.featured,
    best_seller: product.bestSeller,
    created_at: product.createdAt,
  };
}

function orderFromRow(row: OrderRow): Order {
  return {
    id: row.id,
    orderNumber: row.order_number,
    userId: row.user_id,
    customerName: row.customer_name,
    phone: row.phone,
    email: row.email,
    address: row.address,
    notes: row.notes,
    fulfillment: row.fulfillment,
    paymentMethod: row.payment_method,
    items: row.items ?? [],
    subtotal: row.subtotal,
    deliveryFee: row.delivery_fee,
    discount: row.discount,
    couponCode: row.coupon_code,
    total: row.total,
    status: row.status,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  };
}

function orderToRow(order: Order): OrderRow {
  return {
    id: order.id,
    order_number: order.orderNumber,
    user_id: order.userId,
    customer_name: order.customerName,
    phone: order.phone,
    email: order.email,
    address: order.address,
    notes: order.notes,
    fulfillment: order.fulfillment,
    payment_method: order.paymentMethod,
    items: order.items,
    subtotal: order.subtotal,
    delivery_fee: order.deliveryFee,
    discount: order.discount,
    coupon_code: order.couponCode,
    total: order.total,
    status: order.status,
    created_at: order.createdAt,
    updated_at: order.updatedAt,
  };
}

function reviewFromRow(row: ReviewRow): Review {
  return {
    id: row.id,
    name: row.name,
    rating: row.rating,
    text: row.body,
    approved: row.approved,
    createdAt: row.created_at,
  };
}

function couponFromRow(row: CouponRow): Coupon {
  return {
    id: row.id,
    code: row.code,
    type: row.type,
    value: row.value,
    minOrder: row.min_order,
    active: row.active,
    expiresAt: row.expires_at,
  };
}

function settingsFromRow(row: SettingsRow): ShopSettings {
  return {
    phone: row.phone,
    whatsapp: row.whatsapp,
    email: row.email,
    instagram: row.instagram,
    facebook: row.facebook,
    address: row.address,
    hours: row.hours,
    about: row.about,
    deliveryFee: row.delivery_fee,
    freeDeliveryThreshold: row.free_delivery_threshold,
    mobileMoneyEnabled: row.mobile_money_enabled,
    mobileMoneyProvider: row.mobile_money_provider,
    mobileMoneyNumber: row.mobile_money_number,
    announcement: row.announcement,
    ownerPasswordIsDefault: row.owner_password_is_default,
  };
}

function settingsToRow(settings: ShopSettings): SettingsRow {
  return {
    id: "default",
    phone: settings.phone,
    whatsapp: settings.whatsapp,
    email: settings.email,
    instagram: settings.instagram,
    facebook: settings.facebook,
    address: settings.address,
    hours: settings.hours,
    about: settings.about,
    delivery_fee: settings.deliveryFee,
    free_delivery_threshold: settings.freeDeliveryThreshold,
    mobile_money_enabled: settings.mobileMoneyEnabled,
    mobile_money_provider: settings.mobileMoneyProvider,
    mobile_money_number: settings.mobileMoneyNumber,
    announcement: settings.announcement,
    owner_password_is_default: settings.ownerPasswordIsDefault,
  };
}

function userFromRow(row: UserRow): User {
  return {
    id: row.id,
    email: row.email,
    name: row.name,
    phone: row.phone,
    passwordHash: row.password_hash,
    role: row.role,
    createdAt: row.created_at,
  };
}

function messageFromRow(row: MessageRow): ContactMessage {
  return {
    id: row.id,
    name: row.name,
    phone: row.phone,
    email: row.email,
    body: row.body,
    read: row.read,
    createdAt: row.created_at,
  };
}

let ready: Promise<void> | null = null;

async function ensureReady() {
  if (!ready) {
    ready = bootstrap().catch((error) => {
      ready = null;
      throw error;
    });
  }
  return ready;
}

async function bootstrap() {
  const supabase = getServiceClient();
  const existing = await supabase.from("products").select("id", { count: "exact", head: true });
  if (existing.error) fail(existing.error);

  if ((existing.count ?? 0) === 0) {
    const passwordHash = await bcrypt.hash(initialAdminPassword(), 10);
    const store = buildInitialStore(passwordHash);
    const insertedProducts = await supabase.from("products").insert(store.products.map(productToRow));
    if (insertedProducts.error) fail(insertedProducts.error);
    const insertedReviews = await supabase.from("reviews").insert(
      store.reviews.map((review) => ({
        id: review.id,
        name: review.name,
        rating: review.rating,
        body: review.text,
        approved: review.approved,
        created_at: review.createdAt,
      })),
    );
    if (insertedReviews.error) fail(insertedReviews.error);
    const insertedCoupons = await supabase.from("coupons").insert(
      store.coupons.map((coupon) => ({
        id: coupon.id,
        code: coupon.code,
        type: coupon.type,
        value: coupon.value,
        min_order: coupon.minOrder,
        active: coupon.active,
        expires_at: coupon.expiresAt,
      })),
    );
    if (insertedCoupons.error) fail(insertedCoupons.error);
    const insertedSettings = await supabase.from("settings").insert(settingsToRow(store.settings));
    if (insertedSettings.error) fail(insertedSettings.error);
    const admin = store.users[0];
    const insertedAdmin = await supabase.from("app_users").insert({
      id: admin.id,
      email: admin.email,
      name: admin.name,
      phone: admin.phone,
      password_hash: admin.passwordHash,
      role: admin.role,
      created_at: admin.createdAt,
    });
    if (insertedAdmin.error) fail(insertedAdmin.error);
    return;
  }

  const settings = await supabase.from("settings").select("id").eq("id", "default").maybeSingle();
  if (settings.error) fail(settings.error);
  if (!settings.data) {
    const defaults = buildInitialStore("x").settings;
    const inserted = await supabase.from("settings").insert(settingsToRow(defaults));
    if (inserted.error) fail(inserted.error);
  }

  const admins = await supabase.from("app_users").select("id").eq("role", "admin").limit(1);
  if (admins.error) fail(admins.error);
  if (!admins.data?.length) {
    const passwordHash = await bcrypt.hash(initialAdminPassword(), 10);
    const admin = buildInitialStore(passwordHash).users[0];
    const inserted = await supabase.from("app_users").insert({
      id: admin.id,
      email: admin.email,
      name: admin.name,
      phone: admin.phone,
      password_hash: admin.passwordHash,
      role: admin.role,
      created_at: admin.createdAt,
    });
    if (inserted.error) fail(inserted.error);
  }
}

function db() {
  return getServiceClient();
}

export const supabaseDb: Database = {
  async listProducts() {
    await ensureReady();
    const result = await db().from("products").select("*").order("created_at", { ascending: true });
    if (result.error) fail(result.error);
    return (result.data as ProductRow[]).map(productFromRow);
  },
  async getProduct(id) {
    await ensureReady();
    const result = await db().from("products").select("*").eq("id", id).maybeSingle();
    if (result.error) fail(result.error);
    return result.data ? productFromRow(result.data as ProductRow) : null;
  },
  async getProductBySlug(slug) {
    await ensureReady();
    const result = await db().from("products").select("*").eq("slug", slug).maybeSingle();
    if (result.error) fail(result.error);
    return result.data ? productFromRow(result.data as ProductRow) : null;
  },
  async createProduct(input) {
    await ensureReady();
    const product: Product = {
      ...input,
      id: crypto.randomUUID(),
      createdAt: new Date().toISOString(),
    };
    const result = await db().from("products").insert(productToRow(product)).select("*").single();
    if (result.error) fail(result.error, "This treat could not be saved.");
    return productFromRow(result.data as ProductRow);
  },
  async updateProduct(id, input) {
    await ensureReady();
    const existing = await this.getProduct(id);
    if (!existing) throw new ShopError("This treat could not be found.");
    const product: Product = { ...existing, ...input, id, createdAt: existing.createdAt };
    const result = await db().from("products").update(productToRow(product)).eq("id", id).select("*").single();
    if (result.error) fail(result.error, "This treat could not be saved.");
    return productFromRow(result.data as ProductRow);
  },
  async deleteProduct(id) {
    await ensureReady();
    const result = await db().from("products").delete().eq("id", id).select("id");
    if (result.error) fail(result.error);
    if (!result.data?.length) throw new ShopError("This treat could not be found.");
  },
  async listOrders() {
    await ensureReady();
    const result = await db().from("orders").select("*").order("created_at", { ascending: false });
    if (result.error) fail(result.error);
    return (result.data as OrderRow[]).map(orderFromRow);
  },
  async getOrder(id) {
    await ensureReady();
    const result = await db().from("orders").select("*").eq("id", id).maybeSingle();
    if (result.error) fail(result.error);
    return result.data ? orderFromRow(result.data as OrderRow) : null;
  },
  async getOrderByNumber(orderNumber) {
    await ensureReady();
    const result = await db()
      .from("orders")
      .select("*")
      .eq("order_number", orderNumber.trim().toUpperCase())
      .maybeSingle();
    if (result.error) fail(result.error);
    return result.data ? orderFromRow(result.data as OrderRow) : null;
  },
  async createOrder(order) {
    await ensureReady();
    const result = await db().from("orders").insert(orderToRow(order)).select("*").single();
    if (result.error) fail(result.error, "The order could not be saved.");
    return orderFromRow(result.data as OrderRow);
  },
  async updateOrderStatus(id, status) {
    await ensureReady();
    const result = await db()
      .from("orders")
      .update({ status, updated_at: new Date().toISOString() })
      .eq("id", id)
      .select("*")
      .maybeSingle();
    if (result.error) fail(result.error);
    if (!result.data) throw new ShopError("This order could not be found.");
    return orderFromRow(result.data as OrderRow);
  },
  async listOrdersForCustomer(userId, email) {
    await ensureReady();
    const wanted = email.trim().toLowerCase();
    const byUser = await db().from("orders").select("*").eq("user_id", userId);
    if (byUser.error) fail(byUser.error);
    const byEmail = wanted
      ? await db().from("orders").select("*").eq("email", wanted)
      : { data: [], error: null };
    if (byEmail.error) fail(byEmail.error);
    const merged = new Map<string, OrderRow>();
    for (const row of [...(byUser.data as OrderRow[]), ...((byEmail.data ?? []) as OrderRow[])]) {
      merged.set(row.id, row);
    }
    return [...merged.values()].map(orderFromRow).sort((a, b) => b.createdAt.localeCompare(a.createdAt));
  },
  async listReviews(approvedOnly) {
    await ensureReady();
    let query = db().from("reviews").select("*").order("created_at", { ascending: false });
    if (approvedOnly) query = query.eq("approved", true);
    const result = await query;
    if (result.error) fail(result.error);
    return (result.data as ReviewRow[]).map(reviewFromRow);
  },
  async createReview(input) {
    await ensureReady();
    const row = {
      id: crypto.randomUUID(),
      name: input.name,
      rating: input.rating,
      body: input.text,
      approved: input.approved,
      created_at: new Date().toISOString(),
    };
    const result = await db().from("reviews").insert(row).select("*").single();
    if (result.error) fail(result.error);
    return reviewFromRow(result.data as ReviewRow);
  },
  async setReviewApproval(id, approved) {
    await ensureReady();
    const result = await db().from("reviews").update({ approved }).eq("id", id).select("id");
    if (result.error) fail(result.error);
    if (!result.data?.length) throw new ShopError("This review could not be found.");
  },
  async deleteReview(id) {
    await ensureReady();
    const result = await db().from("reviews").delete().eq("id", id);
    if (result.error) fail(result.error);
  },
  async listCoupons() {
    await ensureReady();
    const result = await db().from("coupons").select("*").order("code");
    if (result.error) fail(result.error);
    return (result.data as CouponRow[]).map(couponFromRow);
  },
  async findCoupon(code) {
    await ensureReady();
    const result = await db().from("coupons").select("*").eq("code", code.trim().toUpperCase()).maybeSingle();
    if (result.error) fail(result.error);
    return result.data ? couponFromRow(result.data as CouponRow) : null;
  },
  async createCoupon(input) {
    await ensureReady();
    const row = {
      id: crypto.randomUUID(),
      code: input.code.toUpperCase(),
      type: input.type,
      value: input.value,
      min_order: input.minOrder,
      active: input.active,
      expires_at: input.expiresAt,
    };
    const result = await db().from("coupons").insert(row).select("*").single();
    if (result.error) fail(result.error, "That coupon could not be saved.");
    return couponFromRow(result.data as CouponRow);
  },
  async updateCoupon(id, input) {
    await ensureReady();
    const row = {
      code: input.code.toUpperCase(),
      type: input.type,
      value: input.value,
      min_order: input.minOrder,
      active: input.active,
      expires_at: input.expiresAt,
    };
    const result = await db().from("coupons").update(row).eq("id", id).select("*").maybeSingle();
    if (result.error) fail(result.error, "That coupon could not be saved.");
    if (!result.data) throw new ShopError("This coupon could not be found.");
    return couponFromRow(result.data as CouponRow);
  },
  async deleteCoupon(id) {
    await ensureReady();
    const result = await db().from("coupons").delete().eq("id", id);
    if (result.error) fail(result.error);
  },
  async getSettings() {
    await ensureReady();
    const result = await db().from("settings").select("*").eq("id", "default").maybeSingle();
    if (result.error) fail(result.error);
    if (!result.data) throw new ShopError("Shop settings are missing. Run supabase/schema.sql and refresh.");
    return settingsFromRow(result.data as SettingsRow);
  },
  async updateSettings(input) {
    await ensureReady();
    const result = await db().from("settings").upsert(settingsToRow(input)).select("*").single();
    if (result.error) fail(result.error, "Settings could not be saved.");
    return settingsFromRow(result.data as SettingsRow);
  },
  async findUserByEmail(email) {
    await ensureReady();
    const result = await db().from("app_users").select("*").eq("email", email.trim().toLowerCase()).maybeSingle();
    if (result.error) fail(result.error);
    return result.data ? userFromRow(result.data as UserRow) : null;
  },
  async findUserById(id) {
    await ensureReady();
    const result = await db().from("app_users").select("*").eq("id", id).maybeSingle();
    if (result.error) fail(result.error);
    return result.data ? userFromRow(result.data as UserRow) : null;
  },
  async createUser(input) {
    await ensureReady();
    const row = {
      id: crypto.randomUUID(),
      email: input.email.toLowerCase(),
      name: input.name,
      phone: input.phone,
      password_hash: input.passwordHash,
      role: input.role,
      created_at: new Date().toISOString(),
    };
    const result = await db().from("app_users").insert(row).select("*").single();
    if (result.error) {
      if (result.error.code === "23505") throw new ShopError("An account with that email already exists.");
      fail(result.error);
    }
    return userFromRow(result.data as UserRow);
  },
  async updateUser(id, patch) {
    await ensureReady();
    const changes: Record<string, string> = {};
    if (patch.name != null) changes.name = patch.name;
    if (patch.phone != null) changes.phone = patch.phone;
    if (patch.passwordHash != null) changes.password_hash = patch.passwordHash;
    const result = await db().from("app_users").update(changes).eq("id", id).select("*").maybeSingle();
    if (result.error) fail(result.error);
    if (!result.data) throw new ShopError("This account could not be found.");
    return userFromRow(result.data as UserRow);
  },
  async listCustomers() {
    await ensureReady();
    const result = await db().from("app_users").select("*").eq("role", "customer").order("created_at", { ascending: false });
    if (result.error) fail(result.error);
    return (result.data as UserRow[]).map(userFromRow);
  },
  async listMessages() {
    await ensureReady();
    const result = await db().from("messages").select("*").order("created_at", { ascending: false });
    if (result.error) fail(result.error);
    return (result.data as MessageRow[]).map(messageFromRow);
  },
  async createMessage(input) {
    await ensureReady();
    const row = {
      id: crypto.randomUUID(),
      name: input.name,
      phone: input.phone,
      email: input.email,
      body: input.body,
      read: false,
      created_at: new Date().toISOString(),
    };
    const result = await db().from("messages").insert(row).select("*").single();
    if (result.error) fail(result.error);
    return messageFromRow(result.data as MessageRow);
  },
  async markMessageRead(id) {
    await ensureReady();
    const result = await db().from("messages").update({ read: true }).eq("id", id);
    if (result.error) fail(result.error);
  },
  async deleteMessage(id) {
    await ensureReady();
    const result = await db().from("messages").delete().eq("id", id);
    if (result.error) fail(result.error);
  },
  async exportStore() {
    const [products, orders, reviews, coupons, settings, users, messages] = await Promise.all([
      this.listProducts(),
      this.listOrders(),
      this.listReviews(false),
      this.listCoupons(),
      this.getSettings(),
      this.listCustomers(),
      this.listMessages(),
    ]);
    const admins = await db().from("app_users").select("*").eq("role", "admin");
    if (admins.error) fail(admins.error);
    return {
      products,
      orders,
      reviews,
      coupons,
      settings,
      users: [...(admins.data as UserRow[]).map(userFromRow), ...users],
      messages,
    };
  },
};
