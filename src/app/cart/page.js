"use client";

import Link from "next/link";
import { Minus, Plus, Trash2, Truck } from "lucide-react";
import { useStore } from "@/components/StoreProvider";
import { useDeliverySettings } from "@/lib/useDeliverySettings";
import { formatPrice } from "@/lib/format";

export default function CartPage() {
  const { cart, ready, cartSubtotal, updateQuantity, removeFromCart } = useStore();
  const { fee, threshold } = useDeliverySettings();

  if (!ready) return <p className="py-32 text-center text-plum/70">Loading your cart...</p>;

  if (cart.length === 0) {
    return (
      <div className="mx-auto max-w-md px-4 py-24 text-center">
        <p className="text-5xl">🛍️</p>
        <h1 className="mt-4 font-script text-4xl font-bold text-lavender-deep">Your cart is empty</h1>
        <p className="mt-2 text-sm text-plum/70">Find something you love in the shop.</p>
        <Link href="/shop" className="mt-6 inline-block rounded-full bg-lavender-deep px-7 py-3 text-sm font-semibold text-white">
          Browse the shop
        </Link>
      </div>
    );
  }

  const delivery = cartSubtotal >= threshold ? 0 : fee;
  const remaining = Math.max(0, threshold - cartSubtotal);
  const progress = Math.min(100, (cartSubtotal / threshold) * 100);

  return (
    <div className="mx-auto max-w-5xl px-4 py-10">
      <h1 className="text-center font-script text-5xl font-bold text-lavender-deep">Your Cart</h1>

      <div className="mt-10 grid gap-8 lg:grid-cols-3">
        <div className="space-y-3 lg:col-span-2">
          {cart.map((item) => (
            <div key={item.key} className="flex gap-4 rounded-3xl bg-white p-4 ring-1 ring-blush/60">
              <div className="flex h-24 w-24 shrink-0 items-center justify-center overflow-hidden rounded-2xl bg-gradient-to-br from-blush to-lavender text-3xl">
                {item.image ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img src={item.image} alt={item.name} className="h-full w-full object-cover" />
                ) : (
                  "💎"
                )}
              </div>

              <div className="flex flex-1 flex-col justify-between">
                <div>
                  <p className="font-semibold">{item.name}</p>
                  {item.custom_design && (
                    <p className="mt-1 text-xs text-plum/60">
                      {item.custom_design.size} size, {item.custom_design.string}
                      {item.custom_design.charm ? `, ${item.custom_design.charm} charm` : ""}
                      {item.custom_design.letters ? `, letters: ${item.custom_design.letters}` : ""}
                    </p>
                  )}
                  <p className="mt-1 text-sm text-lavender-deep">{formatPrice(item.price)}</p>
                </div>

                <div className="flex items-center justify-between">
                  <div className="flex items-center rounded-full bg-cream ring-1 ring-blush/60">
                    <button
                      onClick={() => updateQuantity(item.key, item.quantity - 1)}
                      className="p-2"
                      aria-label="Decrease"
                    >
                      <Minus size={14} />
                    </button>
                    <span className="w-6 text-center text-sm font-semibold">{item.quantity}</span>
                    <button
                      onClick={() => updateQuantity(item.key, Math.min(item.stock || 99, item.quantity + 1))}
                      className="p-2"
                      aria-label="Increase"
                    >
                      <Plus size={14} />
                    </button>
                  </div>
                  <button onClick={() => removeFromCart(item.key)} className="p-2 text-plum/60 hover:text-red-500" aria-label="Remove">
                    <Trash2 size={18} />
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>

        <div className="h-fit rounded-3xl bg-white p-5 ring-1 ring-blush/60 lg:sticky lg:top-24">
          <h2 className="font-semibold">Order summary</h2>

          <div className="mt-4 rounded-2xl bg-lavender/50 p-3 text-xs">
            <p className="flex items-center gap-2 font-medium">
              <Truck size={14} />
              {remaining > 0
                ? `Add ${formatPrice(remaining)} more for free delivery`
                : "You get free delivery!"}
            </p>
            <div className="mt-2 h-2 overflow-hidden rounded-full bg-white">
              <div className="h-full rounded-full bg-lavender-deep transition-all" style={{ width: `${progress}%` }} />
            </div>
          </div>

          <div className="mt-4 space-y-2 text-sm">
            <div className="flex justify-between"><span>Subtotal</span><span>{formatPrice(cartSubtotal)}</span></div>
            <div className="flex justify-between"><span>Delivery</span><span>{delivery === 0 ? "Free" : formatPrice(delivery)}</span></div>
            <div className="flex justify-between border-t border-blush/60 pt-3 text-base font-semibold">
              <span>Total</span><span className="text-lavender-deep">{formatPrice(cartSubtotal + delivery)}</span>
            </div>
          </div>
          <p className="mt-2 text-[11px] text-plum/60">Have a discount code? You can apply it at checkout.</p>

          <Link
            href="/checkout"
            className="mt-5 block rounded-full bg-lavender-deep py-3 text-center text-sm font-semibold text-white shadow-lg shadow-lavender-deep/30 transition hover:-translate-y-0.5"
          >
            Proceed to checkout
          </Link>
          <Link href="/shop" className="mt-3 block text-center text-xs text-plum/70 hover:text-lavender-deep">
            Continue shopping
          </Link>
        </div>
      </div>
    </div>
  );
}