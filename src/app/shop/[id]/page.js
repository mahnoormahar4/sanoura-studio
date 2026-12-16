import Link from "next/link";
import { notFound } from "next/navigation";
import { Star, ArrowLeft } from "lucide-react";
import { supabase } from "@/lib/supabase";
import ProductGallery from "@/components/ProductGallery";
import AddToCart from "@/components/AddToCart";
import ReviewForm from "@/components/ReviewForm";
import { formatPrice, averageRating, firstImage } from "@/lib/format";

export async function generateMetadata({ params }) {
  const { id } = await params;
  const { data } = await supabase.from("products").select("name").eq("product_id", id).single();
  return { title: data ? `${data.name} | Sanoura Studio` : "Product | Sanoura Studio" };
}

export default async function ProductPage({ params }) {
  const { id } = await params;

  const { data: product } = await supabase
    .from("products")
    .select("*, categories(name), product_images(*), reviews(*)")
    .eq("product_id", id)
    .eq("is_active", true)
    .single();

  if (!product) notFound();

  const rating = averageRating(product.reviews);
  const image = firstImage(product.product_images);

  return (
    <div className="mx-auto max-w-5xl px-4 py-10">
      <Link href="/shop" className="inline-flex items-center gap-1 text-sm text-plum/70 hover:text-lavender-deep">
        <ArrowLeft size={16} /> Back to shop
      </Link>

      <div className="mt-6 grid gap-10 md:grid-cols-2">
        <ProductGallery images={product.product_images} name={product.name} />

        <div>
          <p className="text-xs font-medium uppercase tracking-wide text-lavender-deep">
            {product.categories?.name}
          </p>
          <h1 className="mt-1 text-3xl font-semibold">{product.name}</h1>

          <div className="mt-2 flex items-center gap-1 text-sm text-plum/70">
            <Star size={16} className={rating ? "fill-amber-400 text-amber-400" : "text-plum/30"} />
            {rating
              ? `${rating.toFixed(1)} (${product.reviews.length} reviews)`
              : "No reviews yet"}
          </div>

          <p className="mt-4 text-2xl font-semibold text-lavender-deep">{formatPrice(product.price)}</p>
          <p className="mt-4 leading-relaxed text-plum/80">{product.description}</p>

          <p className="mt-4 text-sm">
            {product.is_customizable
              ? "Made to order, just for you"
              : product.stock_qty > 0
              ? product.stock_qty <= 5
                ? `Only ${product.stock_qty} left!`
                : "In stock"
              : "Currently sold out"}
          </p>

          <AddToCart product={product} image={image} />

          <ul className="mt-8 space-y-1 text-xs text-plum/60">
            <li>Handmade, so slight variations make every piece unique</li>
            <li>Free delivery above Rs. 3,000 across Pakistan</li>
          </ul>
        </div>
      </div>

      <section className="mt-16">
        <h2 className="font-script text-3xl font-bold text-lavender-deep">Reviews</h2>
        {product.reviews.length === 0 ? (
          <p className="mt-3 text-sm text-plum/70">Be the first to review this piece!</p>
        ) : (
          <div className="mt-4 space-y-3">
            {product.reviews.map((r) => (
              <div key={r.review_id} className="rounded-2xl bg-white p-4 ring-1 ring-blush/60">
                <div className="flex items-center justify-between">
                  <p className="text-sm font-semibold">{r.reviewer_name}</p>
                  <div className="flex">
                    {Array.from({ length: r.rating }).map((_, i) => (
                      <Star key={i} size={14} className="fill-amber-400 text-amber-400" />
                    ))}
                  </div>
                </div>
                {r.comment && <p className="mt-2 text-sm text-plum/80">{r.comment}</p>}
              </div>
            ))}
          </div>
        )}
        <ReviewForm productId={product.product_id} />
      </section>
    </div>
  );
}