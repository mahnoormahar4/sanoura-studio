import Link from "next/link";
import { redirect } from "next/navigation";
import { CheckCircle2, MessageCircle } from "lucide-react";
import { WHATSAPP_NUMBER } from "@/lib/config";

export const metadata = { title: "Order placed | Sanoura Studio" };

export default async function OrderSuccess({ searchParams }) {
  const { code, total } = await searchParams;
  if (!code) redirect("/shop");

  const text = `Hi Sanoura Studio! I just placed order ${code}${total ? ` (Total: Rs. ${Number(total).toLocaleString("en-PK")})` : ""}.`;
  const wa = `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(text)}`;

  return (
    <div className="mx-auto max-w-lg px-4 py-20 text-center">
      <CheckCircle2 size={64} className="mx-auto text-green-600" />
      <h1 className="mt-4 font-script text-5xl font-bold text-lavender-deep">Thank you!</h1>
      <p className="mt-2 text-sm text-plum/80">Your order has been placed and is being prepared with love.</p>

      <div className="mt-8 rounded-3xl bg-white p-6 ring-1 ring-blush/60">
        <p className="text-xs uppercase tracking-wide text-plum/60">Your order ID</p>
        <p className="mt-1 text-3xl font-semibold text-lavender-deep">{code}</p>
        <p className="mt-2 text-xs text-plum/60">Save this ID. You will need it, with your phone number, to track your order.</p>
      </div>

      <div className="mt-6 flex flex-col gap-3">
        <a
          href={wa}
          target="_blank"
          rel="noreferrer"
          className="flex items-center justify-center gap-2 rounded-full bg-green-600 py-3 text-sm font-semibold text-white transition hover:-translate-y-0.5"
        >
          <MessageCircle size={18} /> Confirm on WhatsApp
        </a>
        <Link href={`/track?code=${encodeURIComponent(code)}`} className="rounded-full border-2 border-lavender-deep py-3 text-sm font-semibold text-lavender-deep">
          Track my order
        </Link>
        <Link href="/shop" className="text-sm text-plum/70 hover:text-lavender-deep">Continue shopping</Link>
      </div>
    </div>
  );
}