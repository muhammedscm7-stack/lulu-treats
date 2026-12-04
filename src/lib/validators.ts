import { z } from "zod";

const phone = z
  .string()
  .trim()
  .min(7, "Enter a valid phone number.")
  .max(20, "Enter a valid phone number.")
  .regex(/^[0-9+\s()-]+$/, "Enter a valid phone number.");

export function checkoutSchema(mobileMoneyEnabled: boolean) {
  return z
    .object({
      customerName: z.string().trim().min(2, "Please enter your full name.").max(80),
      phone,
      email: z.union([z.literal(""), z.string().trim().email("Enter a valid email address.")]),
      address: z.string().trim().max(240),
      notes: z.string().trim().max(400, "Order notes need to be under 400 characters."),
      fulfillment: z.enum(["delivery", "collection"]),
      paymentMethod: z.enum(["cod", "collection", "mobile_money"]),
      couponCode: z.string().trim().max(40),
      items: z
        .array(
          z.object({
            productId: z.string().min(1),
            quantity: z.number().int().min(1).max(20),
          }),
        )
        .min(1, "Your cart is empty.")
        .max(30),
    })
    .superRefine((data, ctx) => {
      if (data.fulfillment === "delivery" && data.address.trim().length < 8) {
        ctx.addIssue({ code: "custom", message: "Enter the full delivery address.", path: ["address"] });
      }
      if (data.fulfillment === "delivery" && data.paymentMethod === "collection") {
        ctx.addIssue({
          code: "custom",
          message: "Pay on collection is only available when you collect in person.",
          path: ["paymentMethod"],
        });
      }
      if (data.fulfillment === "collection" && data.paymentMethod === "cod") {
        ctx.addIssue({
          code: "custom",
          message: "Cash on delivery is only available for delivery orders.",
          path: ["paymentMethod"],
        });
      }
      if (data.paymentMethod === "mobile_money" && !mobileMoneyEnabled) {
        ctx.addIssue({
          code: "custom",
          message: "Mobile money is not available right now.",
          path: ["paymentMethod"],
        });
      }
    });
}

export const registerSchema = z.object({
  name: z.string().trim().min(2, "Please enter your name.").max(80),
  email: z.string().trim().email("Enter a valid email address.").max(120),
  phone,
  password: z.string().min(8, "Use at least 8 characters.").max(72),
});

export const loginSchema = z.object({
  email: z.string().trim().email("Enter the email on your account."),
  password: z.string().min(1, "Enter your password."),
});

export const reviewSchema = z.object({
  name: z.string().trim().min(2, "Please add your name.").max(60),
  rating: z.number().int().min(1).max(5),
  text: z.string().trim().min(10, "Tell us a little more about your order.").max(500),
});

export const contactSchema = z.object({
  name: z.string().trim().min(2, "Please add your name.").max(80),
  phone,
  email: z.union([z.literal(""), z.string().trim().email("Enter a valid email address.")]),
  body: z.string().trim().min(10, "Write a short message so we know how to help.").max(800),
});

export const profileSchema = z.object({
  name: z.string().trim().min(2, "Please enter your name.").max(80),
  phone,
});

export const passwordSchema = z.object({
  currentPassword: z.string().min(1, "Enter your current password."),
  newPassword: z.string().min(8, "Use at least 8 characters.").max(72),
});

export const couponSchema = z.object({
  code: z
    .string()
    .trim()
    .min(3, "Use at least 3 characters.")
    .max(20)
    .regex(/^[a-zA-Z0-9]+$/, "Use letters and numbers only."),
  type: z.enum(["percent", "fixed"]),
  value: z.number().positive("Enter a discount greater than zero."),
  minOrder: z.number().min(0),
  active: z.boolean(),
  expiresAt: z.string().nullable(),
});

export const settingsSchema = z.object({
  phone: z.string().trim().min(7).max(30),
  whatsapp: z.string().trim().min(7).max(30),
  email: z.string().trim().email("Enter a valid shop email."),
  instagram: z.string().trim().max(160),
  facebook: z.string().trim().max(160),
  address: z.string().trim().min(6, "Add the shop address.").max(200),
  hours: z.string().trim().min(4).max(400),
  about: z.string().trim().min(20).max(2000),
  deliveryFee: z.number().min(0).max(10000),
  freeDeliveryThreshold: z.number().min(0).max(100000),
  mobileMoneyEnabled: z.boolean(),
  mobileMoneyProvider: z.string().trim().max(60),
  mobileMoneyNumber: z.string().trim().max(30),
  announcement: z.string().trim().max(180),
});

export function firstIssue(error: z.ZodError) {
  return error.issues[0]?.message ?? "Please check the form and try again.";
}
