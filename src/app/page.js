import Link from "next/link";
import { supabase } from "@/lib/supabase";
import FadeIn from "@/components/FadeIn";
import { Sparkles, Palette, Truck, Gift } from "lucide-react";

export const revalidate = 60;

const beadColors = ["#C9B6E4", "#F4C2D7", "#A9D6F5", "#FFF3E0"];

const categoryEmoji = {
  Bracelets: "💎",
  "Keychains & Charms": "🍇",
  "Crochet Accessories": "👛",
  "Plush & Dolls": "🧸",
  "Gift Sets": "🎁",
};

export default async function Home() {
  const { data: categories } = await supabase.from("categories").select("*");

  return (
    <>
      {/* HERO */}
      <section className="relative overflow-hidden bg-gradient-to-br from-blush via-cream to-lavender">
        <div className="mx-auto grid max-w-6xl items-center gap-10 px-4 py-16 md:grid-cols-2 md:py-24">
          <FadeIn>
            <span className="inline-flex items-center gap-2 rounded-full bg-white/70 px-4 py-1 text-xs font-medium text-lavender-deep">
              <Sparkles size={14} /> A 9-year-old&apos;s dream, parent-run
            </span>
            <h1 className="mt-5 font-script text-5xl font-bold leading-tight text-plum md:text-7xl">
              Handmade by a dreamer. Designed by you.
            </h1>
            <p className="mt-5 max-w-md text-base leading-relaxed text-plum/80">
              Beaded bracelets, crochet keychains and customised gifts, made
              with love and shipped across Pakistan.
            </p>
            <div className="mt-8 flex flex-wrap gap-3">
              <Link
                href="/builder"
                className="rounded-full bg-lavender-deep px-7 py-3 text-sm font-semibold text-white shadow-lg shadow-lavender-deep/30 transition hover:-translate-y-0.5 hover:shadow-xl"
              >
                Design your bracelet
              </Link>
              <Link
                href="/shop"
                className="rounded-full border-2 border-lavender-deep px-7 py-3 text-sm font-semibold text-lavender-deep transition hover:bg-white/60"
              >
                Shop the collection
              </Link>
            </div>
          </FadeIn>

          {/* Bead ring visual */}
          <div className="flex justify-center">
            <div className="animate-float relative h-72 w-72">
              <div className="animate-spin-slow absolute inset-0">
                {Array.from({ length: 12 }).map((_, i) => (
                  <span
                    key={i}
                    className="absolute left-1/2 top-1/2 -ml-4 -mt-4 h-8 w-8 rounded-full shadow-md"
                    style={{
                      background: beadColors[i % 4],
                      transform: `rotate(${i * 30}deg) translateY(-120px)`,
                    }}
                  />
                ))}
              </div>
              <div className="absolute inset-0 flex items-center justify-center">
                <div className="flex h-28 w-28 items-center justify-center rounded-full bg-white/80 shadow-inner">
                  <span className="font-script text-6xl font-bold text-lavender-deep">S</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* CATEGORIES */}
      <section className="mx-auto max-w-6xl px-4 py-16">
        <FadeIn>
          <h2 className="text-center font-script text-4xl font-bold text-lavender-deep">
            Shop by category
          </h2>
          <p className="mt-2 text-center text-sm text-plum/70">
            Find the perfect piece for you or someone special
          </p>
        </FadeIn>

        <div className="mt-10 grid grid-cols-2 gap-4 md:grid-cols-5">
          {categories?.map((c, i) => (
            <FadeIn key={c.category_id} delay={i * 0.1}>
              <Link
                href={`/shop?category=${encodeURIComponent(c.name)}`}
                className="group flex flex-col items-center rounded-3xl bg-white p-6 text-center shadow-sm ring-1 ring-blush/60 transition hover:-translate-y-1 hover:shadow-lg"
              >
                <span className="text-4xl transition group-hover:scale-110">
                  {categoryEmoji[c.name] || "💜"}
                </span>
                <span className="mt-3 font-semibold">{c.name}</span>
                <span className="mt-1 text-xs text-plum/60">{c.description}</span>
              </Link>
            </FadeIn>
          ))}
        </div>
      </section>

      {/* HOW IT WORKS */}
      <section className="bg-lavender/50 py-16">
        <div className="mx-auto max-w-6xl px-4">
          <FadeIn>
            <h2 className="text-center font-script text-4xl font-bold text-lavender-deep">
              How it works
            </h2>
          </FadeIn>
          <div className="mt-10 grid gap-6 md:grid-cols-3">
            {[
              { icon: Palette, title: "1. Design it", text: "Pick your beads, charms and initial in our bracelet builder, and see it live." },
              { icon: Gift, title: "2. We handmake it", text: "Every piece is crafted by hand with care, just for you." },
              { icon: Truck, title: "3. Delivered to you", text: "Track your order online. Free delivery above Rs. 3,000." },
            ].map((s, i) => (
              <FadeIn key={s.title} delay={i * 0.15}>
                <div className="rounded-3xl bg-white p-7 text-center shadow-sm">
                  <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-blush">
                    <s.icon className="text-lavender-deep" />
                  </div>
                  <h3 className="mt-4 font-semibold">{s.title}</h3>
                  <p className="mt-2 text-sm text-plum/70">{s.text}</p>
                </div>
              </FadeIn>
            ))}
          </div>
        </div>
      </section>

      {/* STORY */}
      <section className="mx-auto max-w-3xl px-4 py-16 text-center">
        <FadeIn>
          <h2 className="font-script text-4xl font-bold text-lavender-deep">Our story</h2>
          <p className="mt-4 leading-relaxed text-plum/80">
            Sanoura Studio began with a 9-year-old girl, a box of beads and a big
            dream. Every bracelet and keychain is handmade with love, and no two
            pieces are exactly the same. Our family helps with orders and
            delivery, so she can keep doing what she loves most: creating.
          </p>
          <Link
            href="/about"
            className="mt-6 inline-block rounded-full bg-blush-deep px-7 py-3 text-sm font-semibold text-white transition hover:-translate-y-0.5"
          >
            Meet the dreamer
          </Link>
        </FadeIn>
      </section>
    </>
  );
}