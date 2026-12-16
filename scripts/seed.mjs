import { createClient } from "@supabase/supabase-js";
import fs from "node:fs";
import path from "node:path";
import { catalog } from "./catalog.mjs";

const IMAGE_DIR = path.resolve("sanoura-images");
const mode = process.argv[2] || "preview";
const types = { ".jpg": "image/jpeg", ".jpeg": "image/jpeg", ".png": "image/png", ".webp": "image/webp" };

const files = fs.existsSync(IMAGE_DIR) ? fs.readdirSync(IMAGE_DIR) : [];
const findFile = (n) =>
  files.find((f) => new RegExp(`^0*${n}(\\D|$)`).test(path.parse(f).name) && types[path.extname(f).toLowerCase()]);
const slugify = (s) => s.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/(^-|-$)/g, "");

if (!files.length) {
  console.log("Folder sanoura-images not found or empty.");
  process.exit(1);
}

// ---------- PREVIEW ----------
if (mode === "preview") {
  const cards = catalog
    .map((p) => {
      const imgs = p.images
        .map((n) => {
          const f = findFile(n);
          return f
            ? `<img src="${f}" style="width:100%;border-radius:8px;margin-bottom:6px">`
            : `<p style="color:red">Photo ${n} not found</p>`;
        })
        .join("");
      return `<div style="border:1px solid #ddd;border-radius:12px;padding:10px">${imgs}
        <b>${p.name}</b><br>${p.category}<br>Rs. ${p.price.toLocaleString()} | photos: ${p.images.join(", ")}</div>`;
    })
    .join("");
  fs.writeFileSync(
    path.join(IMAGE_DIR, "preview.html"),
    `<html><body style="font-family:sans-serif;display:grid;grid-template-columns:repeat(auto-fill,minmax(220px,1fr));gap:14px;padding:14px">${cards}</body></html>`
  );
  console.log("Preview created: sanoura-images/preview.html (open it in your browser)");
  process.exit(0);
}

// ---------- UPLOAD / RESET ----------
const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL,
  process.env.SUPABASE_SERVICE_ROLE_KEY,
  { auth: { persistSession: false } }
);

if (mode === "reset") {
  const { error } = await supabase.from("products").delete().neq("product_id", "00000000-0000-0000-0000-000000000000");
  console.log(error ? "Reset failed: " + error.message : "All products deleted.");
  process.exit(0);
}

if (mode === "upload") {
  const { data: cats } = await supabase.from("categories").select("*");

  for (const p of catalog) {
    const cat = cats.find((c) => c.name === p.category);
    if (!cat) { console.log("Missing category:", p.category); continue; }

    const { data: existing } = await supabase.from("products").select("product_id").eq("name", p.name).maybeSingle();
    if (existing) { console.log("Skipped (exists):", p.name); continue; }

    const { data: prod, error } = await supabase
      .from("products")
      .insert({
        category_id: cat.category_id,
        name: p.name,
        description: p.description,
        price: p.price,
        stock_qty: p.stock,
        is_customizable: !!p.customizable,
      })
      .select()
      .single();
    if (error) { console.log("ERROR:", p.name, error.message); continue; }

    let order = 0;
    for (const n of p.images) {
      const file = findFile(n);
      if (!file) { console.log(`  photo ${n} not found for ${p.name}`); continue; }
      const full = path.join(IMAGE_DIR, file);
      if (fs.statSync(full).size > 5 * 1024 * 1024) {
        console.log(`  ${file} is over 5 MB, compress it first`);
        continue;
      }
      const ext = path.extname(file).toLowerCase();
      const storagePath = `${slugify(p.name)}/${order}${ext}`;
      const { error: upErr } = await supabase.storage
        .from("product-images")
        .upload(storagePath, fs.readFileSync(full), { contentType: types[ext], upsert: true });
      if (upErr) { console.log("  upload failed:", file, upErr.message); continue; }

      const { data: pub } = supabase.storage.from("product-images").getPublicUrl(storagePath);
      await supabase.from("product_images").insert({
        product_id: prod.product_id,
        image_url: pub.publicUrl,
        sort_order: order,
      });
      order++;
    }
    console.log("Added:", p.name);
  }
  console.log("Done.");
}