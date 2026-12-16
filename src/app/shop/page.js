import Link from "next/link";
import { Search } from "lucide-react";
import { supabase } from "@/lib/supabase";
import ProductCard from "@/components/ProductCard";

export const metadata = { title: "Shop | Sanoura Studio" };

const sorts = [
  { value: "newest", label: "Newest" },
  { value: "price_asc", label: "Price: low to high" },
  { value: "price_desc", label: "Price: high to low" },
];

export default async function ShopPage({ searchParams }) {
  const { category, q, sort = "newest" } = await searchParams;

  const { data: categories } = await supabase.from("categories").select("*");

  let query = supabase
    .from("products")
    .select("*, product_images(image_url, sort_order), reviews(rating)")
    .eq("is_active", true);

  const activeCategory = categories?.find((c) => c.name === category);
  if (activeCategory) query = query.eq("category_id", activeCategory.category_id);
  if (q) query = query.ilike("name", `%${q}%`);

  if (sort === "price_asc") query = query.order("price", { ascending: true });
  else if (sort === "price_desc") query = query.order("price", { ascending: false });
  else query = query.order("created_at", { ascending: false });

  const { data: products, error } = await query;

  const href = (params) => {
    const sp = new URLSearchParams();
    const merged = { category, q, sort, ...params };
    Object.entries(merged).forEach(([k, v]) => v && sp.set(k, v));
    return `/shop?${sp.toString()}`;
  };

  return (
    <div className="mx-auto max-w-6xl px-4 py-10">
      <h1 className="text-center font-script text-5xl font-bold text-lavender-deep">Shop</h1>
      <p className="mt-2 text-center text-sm text-plum/70">
        Handmade pieces, made with love
      </p>

      <form action="/shop" className="mx-auto mt-8 flex max-w-md items-center gap-2 rounded-full bg-white px-4 py-2 shadow-sm ring-1 ring-blush/60">
        <Search size={18} className="text-plum/50" />
        <input
          name="q"
          defaultValue={q || ""}
          placeholder="Search bracelets, keychains..."
          className="w-full bg-transparent text-sm outline-none"
        />
        {category && <input type="hidden" name="category" value={category} />}
      </form>

      <div className="mt-6 flex flex-wrap justify-center gap-2">
        <Link
          href={href({ category: "" })}
          className={`rounded-full px-5 py-2 text-sm font-medium transition ${
            !activeCategory ? "bg-lavender-deep text-white" : "bg-white ring-1 ring-blush/60 hover:bg-blush/40"
          }`}
        >
          All
        </Link>
        {categories?.map((c) => (
          <Link
            key={c.category_id}
            href={href({ category: c.name })}
            className={`rounded-full px-5 py-2 text-sm font-medium transition ${
              activeCategory?.category_id === c.category_id
                ? "bg-lavender-deep text-white"
                : "bg-white ring-1 ring-blush/60 hover:bg-blush/40"
            }`}
          >
            {c.name}
          </Link>
        ))}
      </div>

      <div className="mt-6 flex flex-wrap items-center justify-between gap-3 text-sm">
        <p className="text-plum/70">{products?.length || 0} products</p>
        <div className="flex flex-wrap gap-2">
          {sorts.map((s) => (
            <Link
              key={s.value}
              href={href({ sort: s.value })}
              className={`rounded-full px-3 py-1 text-xs font-medium ${
                sort === s.value ? "bg-blush text-plum" : "text-plum/60 hover:text-lavender-deep"
              }`}
            >
              {s.label}
            </Link>
          ))}
        </div>
      </div>

      {error && <p className="mt-6 text-center text-red-600">Error: {error.message}</p>}

      {products?.length === 0 ? (
        <p className="mt-16 text-center text-plum/70">No products found. Try another search 💜</p>
      ) : (
        <div className="mt-6 grid grid-cols-2 gap-4 md:grid-cols-3 lg:grid-cols-4">
          {products?.map((p) => (
            <ProductCard key={p.product_id} product={p} />
          ))}
        </div>
      )}
    </div>
  );
}