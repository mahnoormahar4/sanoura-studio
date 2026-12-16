"use client";

import Link from "next/link";
import { useState } from "react";
import { Heart, ShoppingBag, Menu, X } from "lucide-react";
import { useStore } from "@/components/StoreProvider";

const links = [
  { href: "/", label: "Home" },
  { href: "/shop", label: "Shop" },
  { href: "/builder", label: "Design Your Bracelet" },
  { href: "/track", label: "Track Order" },
  { href: "/about", label: "About" },
];

export default function Navbar() {
  const [open, setOpen] = useState(false);
  const { cartCount, wishlist } = useStore();

  return (
    <header className="sticky top-0 z-50 border-b border-blush/60 bg-cream/85 backdrop-blur-md">
      <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-3">
        <Link href="/" className="font-script text-3xl font-bold text-lavender-deep">
          Sanoura Studio
        </Link>

        <nav className="hidden items-center gap-7 text-sm font-medium md:flex">
          {links.map((l) => (
            <Link
              key={l.href}
              href={l.href}
              className="transition hover:text-lavender-deep"
            >
              {l.label}
            </Link>
          ))}
        </nav>

        <div className="flex items-center gap-3">
          <Link href="/wishlist" aria-label="Wishlist" className="relative rounded-full p-2 hover:bg-blush/50">
            <Heart size={20} />
            {wishlist.length > 0 && (
              <span className="absolute -right-0.5 -top-0.5 flex h-4 min-w-4 items-center justify-center rounded-full bg-blush-deep px-1 text-[10px] font-semibold text-white">
                {wishlist.length}
              </span>
            )}
          </Link>
          <Link href="/cart" aria-label="Cart" className="relative rounded-full p-2 hover:bg-blush/50">
            <ShoppingBag size={20} />
            {cartCount > 0 && (
              <span className="absolute -right-0.5 -top-0.5 flex h-4 min-w-4 items-center justify-center rounded-full bg-lavender-deep px-1 text-[10px] font-semibold text-white">
                {cartCount}
              </span>
            )}
          </Link>
          <button
            className="rounded-full p-2 hover:bg-blush/50 md:hidden"
            onClick={() => setOpen(!open)}
            aria-label="Menu"
          >
            {open ? <X size={22} /> : <Menu size={22} />}
          </button>
        </div>
      </div>

      {open && (
        <nav className="flex flex-col gap-1 border-t border-blush/60 bg-cream px-4 py-3 md:hidden">
          {links.map((l) => (
            <Link
              key={l.href}
              href={l.href}
              onClick={() => setOpen(false)}
              className="rounded-lg px-3 py-2 text-sm font-medium hover:bg-blush/40"
            >
              {l.label}
            </Link>
          ))}
        </nav>
      )}
    </header>
  );
}