import Link from "next/link";

export const metadata = { title: "FAQ | Sanoura Studio" };

const faqs = [
  {
    q: "How long does delivery take?",
    a: "Ready-made pieces are usually dispatched within 2 to 3 days. Custom bracelets are made to order, so please allow a few extra days. Delivery across Pakistan then takes about 3 to 5 working days.",
  },
  {
    q: "What does delivery cost?",
    a: "Delivery is a flat Rs. 250, and it is free on orders of Rs. 3,000 or more.",
  },
  {
    q: "How can I pay?",
    a: "You can pay by Cash on Delivery, bank transfer, JazzCash or Easypaisa. For transfers, you upload a screenshot of your payment at checkout.",
  },
  {
    q: "Can I design my own bracelet?",
    a: "Yes! Use the bracelet builder to choose your size, beads, letters and charm. Each custom bracelet is handmade for you.",
  },
  {
    q: "Are the pieces exactly like the photos?",
    a: "Every piece is handmade, so there can be tiny differences in bead shade or placement. That is what makes each one unique.",
  },
  {
    q: "How do I track my order?",
    a: "After ordering you get an order ID like SAN-1001. Enter it with your phone number on the Track Order page to see where your order is.",
  },
  {
    q: "What if something is wrong with my order?",
    a: "Please message us on WhatsApp or Instagram with your order ID and a photo. We will make it right.",
  },
];

export default function FaqPage() {
  return (
    <div className="mx-auto max-w-2xl px-4 py-12">
      <h1 className="text-center font-script text-5xl font-bold text-lavender-deep">FAQ</h1>
      <p className="mt-2 text-center text-sm text-plum/70">Quick answers to common questions</p>

      <div className="mt-8 space-y-3">
        {faqs.map((f) => (
          <details key={f.q} className="group rounded-2xl bg-white p-5 ring-1 ring-blush/60">
            <summary className="flex cursor-pointer list-none items-center justify-between gap-3 text-sm font-semibold">
              {f.q}
              <span className="text-lavender-deep transition group-open:rotate-45">+</span>
            </summary>
            <p className="mt-3 text-sm leading-relaxed text-plum/80">{f.a}</p>
          </details>
        ))}
      </div>

      <p className="mt-8 text-center text-sm text-plum/70">
        Still have a question?{" "}
        <a href="https://www.instagram.com/sanourastudio" target="_blank" rel="noreferrer" className="font-medium text-lavender-deep underline">
          Message us on Instagram
        </a>{" "}
        or <Link href="/track" className="font-medium text-lavender-deep underline">track your order</Link>.
      </p>
    </div>
  );
}