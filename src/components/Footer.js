import Link from "next/link";

export default function Footer() {
  return (
    <footer className="mt-20 bg-lavender/60">
      <div className="mx-auto grid max-w-6xl gap-8 px-4 py-12 md:grid-cols-3">
        <div>
          <p className="font-script text-3xl font-bold text-lavender-deep">Sanoura Studio</p>
          <p className="mt-2 text-sm leading-relaxed">
            Handmade by a dreamer, designed by you. Beaded bracelets, crochet
            keychains and customised gifts, shipped across Pakistan.
          </p>
        </div>

        <div>
          <p className="mb-3 font-semibold">Explore</p>
          <ul className="space-y-2 text-sm">
            <li><Link href="/shop" className="hover:text-lavender-deep">Shop</Link></li>
            <li><Link href="/builder" className="hover:text-lavender-deep">Design Your Bracelet</Link></li>
            <li><Link href="/track" className="hover:text-lavender-deep">Track Order</Link></li>
            <li><Link href="/faq" className="hover:text-lavender-deep">FAQ</Link></li>
          </ul>
        </div>

        <div>
          <p className="mb-3 font-semibold">Get in touch</p>
          <ul className="space-y-2 text-sm">
            <li>
              <a href="https://www.instagram.com/sanourastudio" target="_blank" rel="noreferrer" className="hover:text-lavender-deep">
                Instagram: @sanourastudio
              </a>
            </li>
            <li>Orders via website or WhatsApp</li>
            <li>Parent-run business 💜</li>
          </ul>
        </div>
      </div>

      <div className="border-t border-lavender-deep/20 py-4 text-center text-xs">
        © {new Date().getFullYear()} Sanoura Studio. Made with love.
      </div>
    </footer>
  );
}