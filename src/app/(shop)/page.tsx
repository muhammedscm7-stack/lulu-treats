import Image from "next/image";
import Link from "next/link";
import { Clock, MapPin, Phone } from "lucide-react";
import { onOffer, rankBestSellers } from "@/lib/catalog";
import { whatsappLink } from "@/lib/format";
import { getOrders, getProducts, getPublishedReviews, getSettings } from "@/lib/queries";
import { CATEGORIES, type CategoryId } from "@/lib/types";
import { ProductCard } from "@/components/product-card";
import { ReviewForm } from "@/components/review-form";
import { Stars } from "@/components/stars";
import { buttonClass, Container } from "@/components/ui";

export default async function HomePage() {
  const [products, reviews, orders, settings] = await Promise.all([
    getProducts(),
    getPublishedReviews(),
    getOrders(),
    getSettings(),
  ]);
  const featured = products.filter((product) => product.featured && product.available).slice(0, 4);
  const offers = products.filter((product) => product.available && onOffer(product)).slice(0, 4);
  const best = rankBestSellers(products, orders, 4);
  const paragraphs = settings.about.split(/\n\n+/);

  return (
    <>
      <section className="mx-auto grid max-w-6xl items-center gap-10 px-4 py-12 sm:px-6 lg:grid-cols-[1.05fr_0.95fr] lg:py-20">
        <div className="rise">
          <p className="text-xs font-semibold uppercase tracking-[0.28em] text-petal">Lulu Treats · Serrekunda</p>
          <h1 className="mt-4 max-w-xl font-display text-5xl leading-[1.02] text-chocolate sm:text-6xl lg:text-7xl">
            A Little Sweetness Goes a Long Way.
          </h1>
          <p className="mt-5 max-w-md text-lg leading-8 text-cocoa">Freshly made treats, delivered straight to your door.</p>
          <div className="mt-8 flex flex-wrap gap-3">
            <Link href="/menu" className={buttonClass()}>Order Now</Link>
            <a href={whatsappLink(settings.whatsapp, "Hello Lulu Treats, I would like to order.")} className={buttonClass("secondary")}>
              Order on WhatsApp
            </a>
          </div>
          <dl className="mt-10 grid max-w-lg grid-cols-3 gap-4 text-sm">
            <div>
              <dt className="text-cocoa">Baked</dt>
              <dd className="font-semibold">Every morning</dd>
            </div>
            <div>
              <dt className="text-cocoa">Delivery</dt>
              <dd className="font-semibold">Greater Banjul</dd>
            </div>
            <div>
              <dt className="text-cocoa">Collection</dt>
              <dd className="font-semibold">From the shop</dd>
            </div>
          </dl>
        </div>
        <div className="relative">
          <div className="relative aspect-[4/5] overflow-hidden rounded-[2rem] bg-blush shadow-card">
            <Image
              src="https://images.unsplash.com/photo-1578985545062-69928b1d9587?auto=format&fit=crop&w=1400&q=80"
              alt="A chocolate cake with glossy ganache"
              fill
              priority
              sizes="(max-width: 1024px) 100vw, 50vw"
              className="object-cover"
            />
          </div>
          <div className="absolute -bottom-5 left-4 max-w-xs rounded-3xl bg-foam p-4 shadow-card ring-1 ring-chocolate/10 sm:left-[-1.5rem]">
            <p className="text-xs font-semibold uppercase tracking-[0.16em] text-petal">Baked this morning</p>
            <p className="mt-1 font-display text-2xl">Chocolate, still warm in the crumb.</p>
          </div>
        </div>
      </section>

      <Container className="mt-16">
        <div className="flex items-end justify-between gap-4">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.2em] text-petal">The counter</p>
            <h2 className="mt-2 font-display text-4xl">Featured desserts</h2>
          </div>
          <Link href="/menu" className="text-sm font-semibold text-petal">See the menu</Link>
        </div>
        <div className="mt-6 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {featured.map((product) => (
            <ProductCard key={product.id} product={product} />
          ))}
        </div>
      </Container>

      <Container className="mt-20">
        <p className="text-xs font-semibold uppercase tracking-[0.2em] text-petal">Browse</p>
        <h2 className="mt-2 font-display text-4xl">Popular categories</h2>
        <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {CATEGORIES.map((category) => {
            const cover = products.find((product) => product.category === (category.id as CategoryId));
            return (
              <Link key={category.id} href={`/menu?category=${category.id}`} className="group relative min-h-56 overflow-hidden rounded-[1.7rem] bg-chocolate">
                {cover ? (
                  <Image src={cover.image} alt="" fill sizes="25vw" className="object-cover opacity-80 transition duration-500 group-hover:scale-105" />
                ) : null}
                <span className="absolute inset-0 bg-gradient-to-t from-chocolate via-chocolate/20 to-transparent" />
                <span className="absolute inset-x-0 bottom-0 p-5 text-cream">
                  <span className="block font-display text-3xl">{category.label}</span>
                  <span className="mt-1 block text-sm text-blush">{category.description}</span>
                </span>
              </Link>
            );
          })}
        </div>
      </Container>

      {offers.length > 0 ? (
        <Container className="mt-20">
          <p className="text-xs font-semibold uppercase tracking-[0.2em] text-petal">This week</p>
          <h2 className="mt-2 font-display text-4xl">Special offers</h2>
          <div className="mt-6 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {offers.map((product) => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>
        </Container>
      ) : null}

      <Container className="mt-20">
        <p className="text-xs font-semibold uppercase tracking-[0.2em] text-petal">Most loved</p>
        <h2 className="mt-2 font-display text-4xl">Best sellers</h2>
        <div className="mt-6 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {best.map((product) => (
            <ProductCard key={product.id} product={product} />
          ))}
        </div>
      </Container>

      <section className="mx-auto mt-20 grid max-w-6xl items-center gap-10 px-4 sm:px-6 lg:grid-cols-2">
        <div className="relative aspect-[5/4] overflow-hidden rounded-[2rem] bg-blush">
          <Image
            src="https://images.unsplash.com/photo-1488477181946-6428a0291777?auto=format&fit=crop&w=1400&q=80"
            alt="Berries and cream on a dessert table"
            fill
            sizes="(max-width: 1024px) 100vw, 50vw"
            className="object-cover"
          />
        </div>
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.2em] text-petal">Our kitchen</p>
          <h2 className="mt-2 font-display text-4xl sm:text-5xl">About Lulu Treats</h2>
          <div className="mt-5 space-y-4 text-base leading-7 text-cocoa">
            {paragraphs.map((paragraph) => (
              <p key={paragraph.slice(0, 24)}>{paragraph}</p>
            ))}
          </div>
        </div>
      </section>

      <Container className="mt-20">
        <p className="text-xs font-semibold uppercase tracking-[0.2em] text-petal">Kind words</p>
        <h2 className="mt-2 font-display text-4xl">Customer reviews</h2>
        <div className="mt-6 grid gap-4 lg:grid-cols-3">
          <div className="grid gap-4 sm:grid-cols-2 lg:col-span-2 lg:grid-cols-2">
            {reviews.slice(0, 4).map((review) => (
              <figure key={review.id} className="rounded-[1.6rem] bg-foam p-5 shadow-card ring-1 ring-chocolate/10">
                <Stars rating={review.rating} />
                <blockquote className="mt-3 text-sm leading-6 text-cocoa">“{review.text}”</blockquote>
                <figcaption className="mt-4 text-sm font-semibold">{review.name}</figcaption>
              </figure>
            ))}
          </div>
          <ReviewForm />
        </div>
      </Container>

      <Container className="mt-20">
        <div className="grid gap-6 rounded-[2rem] bg-chocolate px-6 py-8 text-cream sm:px-10 lg:grid-cols-3">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.2em] text-blush">Contact</p>
            <h2 className="mt-2 font-display text-4xl">Come by, or we will come to you.</h2>
          </div>
          <div className="space-y-3 text-sm text-blush">
            <p className="flex gap-2"><MapPin className="mt-0.5 h-4 w-4" /> {settings.address}</p>
            <p className="flex gap-2 whitespace-pre-line"><Clock className="mt-0.5 h-4 w-4" /> {settings.hours}</p>
            <p className="flex gap-2"><Phone className="mt-0.5 h-4 w-4" /> <a href={`tel:${settings.phone.replace(/\s/g, "")}`}>{settings.phone}</a></p>
          </div>
          <div className="flex flex-col items-start gap-3">
            <Link href="/contact" className={buttonClass("secondary")}>Contact the shop</Link>
            <Link href="/menu" className="text-sm font-semibold text-blush">Order Now</Link>
          </div>
        </div>
      </Container>
    </>
  );
}
