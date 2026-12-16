import { Dancing_Script, Poppins } from "next/font/google";
import "./globals.css";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import { StoreProvider } from "@/components/StoreProvider";

const dancing = Dancing_Script({
  subsets: ["latin"],
  variable: "--font-dancing",
  weight: ["600", "700"],
});

const poppins = Poppins({
  subsets: ["latin"],
  variable: "--font-poppins",
  weight: ["300", "400", "500", "600"],
});

export const metadata = {
  title: "Sanoura Studio | Handmade Jewellery & Accessories",
  description:
    "Handmade beaded bracelets, crochet keychains and customised gifts. Handmade by a dreamer, designed by you. Ships nationwide in Pakistan.",
};

export default function RootLayout({ children }) {
  return (
    <html lang="en" className={`${dancing.variable} ${poppins.variable}`}>
      <body className="font-sans antialiased">
        <StoreProvider>
          <Navbar />
          <main className="min-h-screen">{children}</main>
          <Footer />
        </StoreProvider>
      </body>
    </html>
  );
}