export class ShopError extends Error {
  constructor(message: string) {
    super(message);
    this.name = "ShopError";
  }
}

export function toActionError(error: unknown, fallback = "Something went wrong. Please try again.") {
  if (error instanceof ShopError) return error.message;
  console.error(error);
  return fallback;
}
