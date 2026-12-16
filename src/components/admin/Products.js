"use client";

import { useEffect, useState } from "react";
import { Plus, Trash2, X } from "lucide-react";
import { supabase } from "@/lib/supabase";
import { formatPrice, firstImage } from "@/lib/format";
import { inputCls, btnPrimary, btnGhost } from "@/components/admin/ui";

const TYPES = ["image/jpeg", "image/png", "image/webp"];
const slugify = (s) => s.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/(^-|-$)/g, "") || "product";

function ProductEditor({ product, categories, onDone, onCancel }) {
  const [f, setF] = useState({
    name: product?.name || "",
    category_id: product?.category_id || categories[0]?.category_id || "",
    price: product?.price ?? "",
    stock_qty: product?.stock_qty ?? 0,
    description: product?.description || "",
    is_customizable: product?.is_customizable || false,
    is_active: product?.is_active ?? true,
  });
  const [images, setImages] = useState(product?.product_images || []);
  const [files, setFiles] = useState([]);
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState("");
  const [confirmDel, setConfirmDel] = useState(false);

  const set = (k) => (e) => setF({ ...f, [k]: e.target.value });
  const check = (k) => (e) => setF({ ...f, [k]: e.target.checked });

  const save = async () => {
    setMsg("");
    if (f.name.trim().length < 2) return setMsg("Please enter a product name.");
    const price = Number(f.price);
    const stock = Number(f.stock_qty);
    if (!Number.isInteger(price) || price < 0) return setMsg("Price must be a whole number.");
    if (!Number.isInteger(stock) || stock < 0) return setMsg("Stock must be a whole number.");
    for (const file of files) {
      if (!TYPES.includes(file.type)) return setMsg("Photos must be JPG, PNG or WebP.");
      if (file.size > 5 * 1024 * 1024) return setMsg(`${file.name} is over 5 MB.`);
    }

    setBusy(true);
    const payload = {
      name: f.name.trim(),
      category_id: f.category_id || null,
      price,
      stock_qty: stock,
      description: f.description.trim() || null,
      is_customizable: f.is_customizable,
      is_active: f.is_active,
    };

    let id = product?.product_id;
    if (id) {
      const { error } = await supabase.from("products").update(payload).eq("product_id", id);
      if (error) { setBusy(false); return setMsg(error.message); }
    } else {
      const { data, error } = await supabase.from("products").insert(payload).select().single();
      if (error) { setBusy(false); return setMsg(error.message); }
      id = data.product_id;
    }

    for (let i = 0; i < files.length; i++) {
      const file = files[i];
      const ext = file.type === "image/png" ? "png" : file.type === "image/webp" ? "webp" : "jpg";
      const path = `${slugify(payload.name)}/${Date.now()}-${i}.${ext}`;
      const { error: upErr } = await supabase.storage
        .from("product-images")
        .upload(path, file, { contentType: file.type });
      if (upErr) { setBusy(false); return setMsg("Upload failed: " + upErr.message); }
      const { data: pub } = supabase.storage.from("product-images").getPublicUrl(path);
      await supabase.from("product_images").insert({
        product_id: id,
        image_url: pub.publicUrl,
        sort_order: images.length + i,
      });
    }
    setBusy(false);
    onDone();
  };

  const removeImage = async (img) => {
    await supabase.from("product_images").delete().eq("image_id", img.image_id);
    const part = img.image_url.split("/product-images/")[1];
    if (part) await supabase.storage.from("product-images").remove([decodeURIComponent(part)]);
    setImages(images.filter((x) => x.image_id !== img.image_id));
  };

  const deleteProduct = async () => {
    const { error } = await supabase.from("products").delete().eq("product_id", product.product_id);
    if (error) return setMsg(error.message);
    onDone();
  };

  return (
    <div className="rounded-3xl bg-white p-5 ring-1 ring-lavender-deep">
      <div className="flex items-center justify-between">
        <h2 className="font-semibold">{product ? "Edit product" : "New product"}</h2>
        <button onClick={onCancel} aria-label="Close"><X size={18} /></button>
      </div>

      <div className="mt-4 grid gap-3 sm:grid-cols-2">
        <div className="sm:col-span-2">
          <label className="mb-1 block text-xs font-medium">Name</label>
          <input value={f.name} onChange={set("name")} className={inputCls} />
        </div>
        <div>
          <label className="mb-1 block text-xs font-medium">Category</label>
          <select value={f.category_id} onChange={set("category_id")} className={inputCls}>
            {categories.map((c) => (
              <option key={c.category_id} value={c.category_id}>{c.name}</option>
            ))}
          </select>
        </div>
        <div className="grid grid-cols-2 gap-3">
          <div>
            <label className="mb-1 block text-xs font-medium">Price (Rs.)</label>
            <input type="number" min="0" value={f.price} onChange={set("price")} className={inputCls} />
          </div>
          <div>
            <label className="mb-1 block text-xs font-medium">Stock</label>
            <input type="number" min="0" value={f.stock_qty} onChange={set("stock_qty")} className={inputCls} />
          </div>
        </div>
        <div className="sm:col-span-2">
          <label className="mb-1 block text-xs font-medium">Description</label>
          <textarea rows={3} value={f.description} onChange={set("description")} className={inputCls} />
        </div>
        <label className="flex items-center gap-2 text-sm">
          <input type="checkbox" checked={f.is_active} onChange={check("is_active")} /> Visible in the shop
        </label>
        <label className="flex items-center gap-2 text-sm">
          <input type="checkbox" checked={f.is_customizable} onChange={check("is_customizable")} /> Made to order (customisable)
        </label>
      </div>

      <div className="mt-4">
        <p className="mb-2 text-xs font-medium">Photos</p>
        {images.length > 0 && (
          <div className="mb-3 flex flex-wrap gap-2">
            {[...images].sort((a, b) => a.sort_order - b.sort_order).map((img) => (
              <div key={img.image_id} className="relative">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={img.image_url} alt="" className="h-20 w-20 rounded-xl object-cover" />
                <button
                  onClick={() => removeImage(img)}
                  className="absolute -right-1 -top-1 rounded-full bg-red-500 p-1 text-white"
                  aria-label="Remove photo"
                >
                  <X size={10} />
                </button>
              </div>
            ))}
          </div>
        )}
        <input
          type="file"
          multiple
          accept="image/png,image/jpeg,image/webp"
          onChange={(e) => setFiles(Array.from(e.target.files || []))}
          className="block w-full text-xs file:mr-3 file:rounded-full file:border-0 file:bg-lavender-deep file:px-4 file:py-2 file:text-xs file:font-semibold file:text-white"
        />
        <p className="mt-1 text-[11px] text-plum/60">JPG, PNG or WebP, up to 5 MB each. The first photo is the cover.</p>
      </div>

      {msg && <p className="mt-3 rounded-xl bg-red-50 p-3 text-xs text-red-700">{msg}</p>}

      <div className="mt-5 flex flex-wrap items-center gap-2">
        <button onClick={save} disabled={busy} className={btnPrimary}>{busy ? "Saving..." : "Save"}</button>
        <button onClick={onCancel} className={btnGhost}>Cancel</button>
        {product && (
          confirmDel ? (
            <button onClick={deleteProduct} className="ml-auto rounded-full bg-red-600 px-4 py-2 text-xs font-semibold text-white">
              Yes, delete forever
            </button>
          ) : (
            <button onClick={() => setConfirmDel(true)} className="ml-auto flex items-center gap-1 text-xs text-red-600">
              <Trash2 size={14} /> Delete product
            </button>
          )
        )}
      </div>
    </div>
  );
}

export default function Products() {
  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [editing, setEditing] = useState(null); // product object, "new" or null
  const [loading, setLoading] = useState(true);
  const [version, setVersion] = useState(0);

  useEffect(() => {
    Promise.all([
      supabase
        .from("products")
        .select("*, categories(name), product_images(*)")
        .order("created_at", { ascending: false }),
      supabase.from("categories").select("*"),
    ]).then(([p, c]) => {
      setProducts(p.data || []);
      setCategories(c.data || []);
      setLoading(false);
    });
  }, [version]);

  const done = () => {
    setEditing(null);
    setVersion(version + 1);
  };

  if (loading) return <p className="text-sm text-plum/70">Loading products...</p>;

  if (editing) {
    return (
      <ProductEditor
        key={editing === "new" ? "new" : editing.product_id}
        product={editing === "new" ? null : editing}
        categories={categories}
        onDone={done}
        onCancel={() => setEditing(null)}
      />
    );
  }

  return (
    <div>
      <div className="flex items-center justify-between">
        <p className="text-sm text-plum/70">{products.length} products</p>
        <button onClick={() => setEditing("new")} className={`${btnPrimary} flex items-center gap-1`}>
          <Plus size={14} /> Add product
        </button>
      </div>

      <div className="mt-4 space-y-2">
        {products.map((p) => {
          const img = firstImage(p.product_images);
          return (
            <button
              key={p.product_id}
              onClick={() => setEditing(p)}
              className="flex w-full items-center gap-3 rounded-2xl bg-white p-3 text-left ring-1 ring-blush/60 transition hover:bg-blush/20"
            >
              <div className="flex h-14 w-14 shrink-0 items-center justify-center overflow-hidden rounded-xl bg-gradient-to-br from-blush to-lavender">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                {img ? <img src={img} alt="" className="h-full w-full object-cover" /> : "💎"}
              </div>
              <div className="flex-1">
                <p className="text-sm font-semibold">{p.name}</p>
                <p className="text-xs text-plum/60">{p.categories?.name}</p>
              </div>
              <div className="text-right text-xs">
                <p className="font-semibold text-lavender-deep">{formatPrice(p.price)}</p>
                <p className={p.stock_qty <= 2 && !p.is_customizable ? "text-amber-600" : "text-plum/60"}>
                  {p.is_customizable ? "Made to order" : `${p.stock_qty} in stock`}
                </p>
                {!p.is_active && <p className="text-red-600">Hidden</p>}
              </div>
            </button>
          );
        })}
      </div>
    </div>
  );
}