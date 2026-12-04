import Image from "next/image";

export function ProductImage({
  src,
  alt,
  priority = false,
  sizes = "(max-width: 768px) 100vw, 33vw",
}: {
  src: string;
  alt: string;
  priority?: boolean;
  sizes?: string;
}) {
  const optimized = src.startsWith("/") || src.includes("images.unsplash.com") || src.includes(".supabase.co");
  if (!optimized) {
    return (
      // User-supplied photo URLs are not limited to the image optimizer allow-list.
      // eslint-disable-next-line @next/next/no-img-element
      <img src={src} alt={alt} className="absolute inset-0 h-full w-full object-cover" />
    );
  }
  return <Image src={src} alt={alt} fill priority={priority} sizes={sizes} className="object-cover" />;
}
