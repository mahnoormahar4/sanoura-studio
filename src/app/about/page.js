import Link from "next/link";
import { Heart, Sparkles, Users } from "lucide-react";

export const metadata = { title: "About | Sanoura Studio" };

const values = [
  {
    icon: Sparkles,
    title: "Handmade, always",
    text: "Every bracelet, charm and crochet piece is made by hand, so no two are exactly alike.",
  },
  {
    icon: Heart,
    title: "Made with love",
    text: "Sanoura Studio started with a box of beads and a big dream, and it still feels that way.",
  },
  {
    icon: Users,
    title: "Family run",
    text: "Our family looks after orders, delivery and customer messages, so our young founder can keep creating.",
  },
];

export default function AboutPage() {
  return (
    <div className="mx-auto max-w-3xl px-4 py-12">
      <h1 className="text-center font-script text-5xl font-bold text-lavender-deep">Our Story</h1>

      <div className="mt-8 space-y-4 text-center leading-relaxed text-plum/80">
        <p>
          Sanoura Studio is a handmade jewellery and accessories brand founded by Sanober, a
          9-year-old dreamer who loves beads, colours and crochet.
        </p>
        <p>
          What began as a hobby at home grew into a little studio that makes beaded bracelets,
          charms, crochet keychains and customised gifts, shipped across Pakistan.
        </p>
        <p>
          Because she is still a child, this is a parent-run business. Her family handles the
          website, orders and delivery, and Sanober stays the creative heart of every piece.
        </p>
      </div>

      <div className="mt-12 grid gap-4 sm:grid-cols-3">
        {values.map((v) => (
          <div key={v.title} className="rounded-3xl bg-white p-6 text-center ring-1 ring-blush/60">
            <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-blush">
              <v.icon className="text-lavender-deep" size={22} />
            </div>
            <h2 className="mt-3 font-semibold">{v.title}</h2>
            <p className="mt-2 text-sm text-plum/70">{v.text}</p>
          </div>
        ))}
      </div>

      <div className="mt-12 rounded-3xl bg-lavender/50 p-6 text-center">
        <p className="font-script text-3xl font-bold text-lavender-deep">Design your own</p>
        <p className="mt-2 text-sm text-plum/80">
          Pick your beads, letters and charm in our bracelet builder, and we will handmake it for you.
        </p>
        <div className="mt-5 flex flex-wrap justify-center gap-3">
          <Link href="/builder" className="rounded-full bg-lavender-deep px-7 py-3 text-sm font-semibold text-white">
            Start designing
          </Link>
          <Link href="/shop" className="rounded-full border-2 border-lavender-deep px-7 py-3 text-sm font-semibold text-lavender-deep">
            Shop the collection
          </Link>
        </div>
      </div>
    </div>
  );
}