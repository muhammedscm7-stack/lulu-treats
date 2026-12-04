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

export type Database = {
  listProducts(): Promise<Product[]>;
  getProduct(id: string): Promise<Product | null>;
  getProductBySlug(slug: string): Promise<Product | null>;
  createProduct(input: ProductInput & { slug: string }): Promise<Product>;
  updateProduct(id: string, input: ProductInput & { slug: string }): Promise<Product>;
  deleteProduct(id: string): Promise<void>;
  listOrders(): Promise<Order[]>;
  getOrder(id: string): Promise<Order | null>;
  getOrderByNumber(orderNumber: string): Promise<Order | null>;
  createOrder(order: Order): Promise<Order>;
  updateOrderStatus(id: string, status: OrderStatus): Promise<Order>;
  listOrdersForCustomer(userId: string, email: string): Promise<Order[]>;
  listReviews(approvedOnly: boolean): Promise<Review[]>;
  createReview(input: Omit<Review, "id" | "createdAt">): Promise<Review>;
  setReviewApproval(id: string, approved: boolean): Promise<void>;
  deleteReview(id: string): Promise<void>;
  listCoupons(): Promise<Coupon[]>;
  findCoupon(code: string): Promise<Coupon | null>;
  createCoupon(input: Omit<Coupon, "id">): Promise<Coupon>;
  updateCoupon(id: string, input: Omit<Coupon, "id">): Promise<Coupon>;
  deleteCoupon(id: string): Promise<void>;
  getSettings(): Promise<ShopSettings>;
  updateSettings(input: ShopSettings): Promise<ShopSettings>;
  findUserByEmail(email: string): Promise<User | null>;
  findUserById(id: string): Promise<User | null>;
  createUser(input: Omit<User, "id" | "createdAt">): Promise<User>;
  updateUser(id: string, patch: Partial<Pick<User, "name" | "phone" | "passwordHash">>): Promise<User>;
  listCustomers(): Promise<User[]>;
  listMessages(): Promise<ContactMessage[]>;
  createMessage(input: Omit<ContactMessage, "id" | "createdAt" | "read">): Promise<ContactMessage>;
  markMessageRead(id: string): Promise<void>;
  deleteMessage(id: string): Promise<void>;
  exportStore(): Promise<StoreData>;
};
