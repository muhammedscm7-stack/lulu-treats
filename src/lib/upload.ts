import "server-only";

import fs from "fs/promises";
import path from "path";
import { ShopError } from "@/lib/errors";
import { getServiceClient, isSupabaseConfigured } from "@/lib/supabase/admin";

const allowed = new Map([
  ["image/jpeg", "jpg"],
  ["image/png", "png"],
  ["image/webp", "webp"],
  ["image/gif", "gif"],
]);

export async function storeImage(file: File) {
  const extension = allowed.get(file.type);
  if (!extension) throw new ShopError("Please upload a JPEG, PNG, WebP or GIF image.");
  if (file.size > 4 * 1024 * 1024) throw new ShopError("Images need to be under 4MB.");

  const bytes = Buffer.from(await file.arrayBuffer());
  const filename = `${Date.now()}-${crypto.randomUUID()}.${extension}`;

  if (isSupabaseConfigured()) {
    const supabase = getServiceClient();
    const objectPath = `products/${filename}`;
    const { error } = await supabase.storage.from("product-images").upload(objectPath, bytes, {
      contentType: file.type,
      upsert: false,
    });
    if (error) {
      if (/bucket/i.test(error.message)) {
        throw new ShopError("The product-images storage bucket is missing. Run supabase/schema.sql, then try again.");
      }
      throw new ShopError("The photo could not be uploaded. Please try again.");
    }
    const { data } = supabase.storage.from("product-images").getPublicUrl(objectPath);
    return data.publicUrl;
  }

  const directory = path.join(process.cwd(), "public", "uploads");
  await fs.mkdir(directory, { recursive: true });
  await fs.writeFile(path.join(directory, filename), bytes);
  return `/uploads/${filename}`;
}
