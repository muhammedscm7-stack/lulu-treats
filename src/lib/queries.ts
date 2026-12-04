import "server-only";

import { cache } from "react";
import { getDb } from "@/lib/db";

export const getProducts = cache(async () => getDb().listProducts());
export const getSettings = cache(async () => getDb().getSettings());
export const getPublishedReviews = cache(async () => getDb().listReviews(true));
export const getAllReviews = cache(async () => getDb().listReviews(false));
export const getOrders = cache(async () => getDb().listOrders());
export const getCoupons = cache(async () => getDb().listCoupons());
export const getMessages = cache(async () => getDb().listMessages());
export const getCustomers = cache(async () => getDb().listCustomers());
export const getProductBySlug = cache(async (slug: string) => getDb().getProductBySlug(slug));
export const getOrder = cache(async (id: string) => getDb().getOrder(id));
export const getOrderByNumber = cache(async (orderNumber: string) => getDb().getOrderByNumber(orderNumber));
