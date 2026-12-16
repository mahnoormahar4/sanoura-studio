"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { Shuffle, Undo2, Trash2, ShoppingBag, Check } from "lucide-react";
import { supabase } from "@/lib/supabase";
import { useStore } from "@/components/StoreProvider";
import { formatPrice } from "@/lib/format";

const BASE_PRICE = 700; // labour and packaging, beads are added on top

const SIZES = [
  { label: "Small", slots: 15, note: "wrist up to about 14 cm" },
  { label: "Medium", slots: 17, note: "wrist about 14 to 16 cm" },
  { label: "Large", slots: 19, note: "wrist about 16 to 18 cm" },
];

const TABS = [
  { id: "bead", label: "Beads" },
  { id: "letter", label: "Letters" },
  { id: "charm", label: "Charm" },
  { id: "string", label: "String" },
];

const CHARM_EMOJI = {
  Butterfly: "🦋",
  Heart: "💖",
  Star: "⭐",
  Moon: "🌙",
  Flower: "🌸",
};

export default function BuilderPage() {
  const { addToCart } = useStore();

  const [options, setOptions] = useState([]);
  const [productId, setProductId] = useState(null);
  const [loading, setLoading] = useState(true);

  const [sizeIdx, setSizeIdx] = useState(1);
  const [stringOpt, setStringOpt] = useState(null);
  const [slots, setSlots] = useState([]);
  const [charm, setCharm] = useState(null);
  const [tab, setTab] = useState("bead");
  const [added, setAdded] = useState(false);

  useEffect(() => {
    Promise.all([
      supabase.from("builder_options").select("*").eq("in_stock", true),
      supabase.from("products").select("product_id").eq("is_customizable", true).limit(1),
    ]).then(([opts, prod]) => {
      const list = opts.data || [];
      setOptions(list);
      setStringOpt(list.find((o) => o.type === "string") || null);
      setProductId(prod.data?.[0]?.product_id || null);
      setLoading(false);
    });
  }, []);

  const size = SIZES[sizeIdx];
  const byType = (t) =>
    options
      .filter((o) => o.type === t)
      .sort((a, b) => (t === "letter" ? a.name.localeCompare(b.name) : 0));

  const price =
    BASE_PRICE +
    (stringOpt?.extra_price || 0) +
    slots.reduce((n, s) => n + s.extra_price, 0) +
    (charm?.extra_price || 0);

  const full = slots.length === size.slots;
  const word = slots.filter((s) => s.type === "letter").map((s) => s.name).join("");

  const changeSize = (i) => {
    setSizeIdx(i);
    setSlots((prev) => prev.slice(0, SIZES[i].slots));
  };

  const addSlot = (o) => {
    if (slots.length < size.slots) setSlots([...slots, o]);
  };
  const removeSlot = (i) => setSlots(slots.filter((_, idx) => idx !== i));
  const undo = () => setSlots(slots.slice(0, -1));
  const clear = () => {
    setSlots([]);
    setCharm(null);
  };

  const surprise = () => {
    const beads = byType("bead");
    if (!beads.length) return;
    const filled = [...slots];
    while (filled.length < size.slots) {
      filled.push(beads[Math.floor(Math.random() * beads.length)]);
    }
    setSlots(filled);
  };

  const pick = (o) => {
    if (tab === "bead" || tab === "letter") addSlot(o);
    else if (tab === "charm") setCharm(charm?.option_id === o.option_id ? null : o);
    else if (tab === "string") setStringOpt(o);
  };

  const isSelected = (o) =>
    (tab === "charm" && charm?.option_id === o.option_id) ||
    (tab === "string" && stringOpt?.option_id === o.option_id);

  const handleAdd = () => {
    if (!full) return;
    const design = {
      size: size.label,
      string: stringOpt?.name || null,
      beads: slots.map((s) => ({ type: s.type, name: s.name, colour: s.colour_hex })),
      charm: charm?.name || null,
      letters: word,
    };
    addToCart({
      key: `custom-${Date.now()}`,
      product_id: productId,
      name: word ? `Custom Bracelet (${word})` : "Custom Bracelet",
      price,
      image: null,
      quantity: 1,
      stock: 99,
      custom_design: design,
    });
    setAdded(true);
    setTimeout(() => setAdded(false), 2000);
  };

  // ----- preview geometry -----
  const N = size.slots;
  const cx = 160, cy = 150, R = 110;
  const spacing = 2 * R * Math.sin(Math.PI / N);
  const r = Math.min(24, (spacing / 2) * 0.92);
  const pos = (i) => {
    const a = -Math.PI / 2 + (i / N) * 2 * Math.PI;
    return { x: cx + R * Math.cos(a), y: cy + R * Math.sin(a) };
  };

  if (loading) return <p className="py-32 text-center text-plum/70">Loading the builder...</p>;

  const shown = byType(tab);

  return (
    <div className="mx-auto max-w-6xl px-4 py-10">
      <h1 className="text-center font-script text-5xl font-bold text-lavender-deep">
        Design Your Bracelet
      </h1>
      <p className="mt-2 text-center text-sm text-plum/70">
        Pick your size, string, beads, letters and charm. Handmade just for you.
      </p>

      <div className="mt-10 grid gap-8 lg:grid-cols-2">
        {/* PREVIEW */}
        <div className="rounded-3xl bg-white p-5 shadow-sm ring-1 ring-blush/60 lg:sticky lg:top-24 lg:self-start">
          <svg viewBox="0 0 320 340" className="mx-auto w-full max-w-sm">
            <circle cx={cx} cy={cy} r={R} fill="none" stroke="#b9a6d6" strokeWidth="5" />
            <circle cx={cx} cy={cy} r={R} fill="none" stroke={stringOpt?.colour_hex || "#E8E8E8"} strokeWidth="3" />

            {Array.from({ length: N }).map((_, i) => {
              const { x, y } = pos(i);
              const s = slots[i];
              if (!s) {
                return (
                  <circle key={i} cx={x} cy={y} r={r} fill="none" stroke="#c9b6e4" strokeWidth="1.5" strokeDasharray="3 3" />
                );
              }
              const isLetter = s.type === "letter";
              return (
                <g key={i} onClick={() => removeSlot(i)} style={{ cursor: "pointer" }}>
                  <circle cx={x} cy={y} r={r} fill={s.colour_hex} stroke="rgba(74,53,102,0.25)" strokeWidth="1.5" />
                  {isLetter ? (
                    <text x={x} y={y + r * 0.35} textAnchor="middle" fontSize={r * 1.1} fontWeight="700" fill="#4a3566">
                      {s.name}
                    </text>
                  ) : (
                    <circle cx={x - r * 0.3} cy={y - r * 0.3} r={r * 0.25} fill="white" opacity="0.55" />
                  )}
                </g>
              );
            })}

            {charm && (
              <g>
                <line x1={cx} y1={cy + R + r} x2={cx} y2={cy + R + r + 14} stroke="#b9a6d6" strokeWidth="2" />
                <text x={cx} y={cy + R + r + 42} textAnchor="middle" fontSize="30">
                  {CHARM_EMOJI[charm.name] || "✨"}
                </text>
              </g>
            )}

            <text x={cx} y={cy + 6} textAnchor="middle" fontSize="13" fill="#4a3566" opacity="0.6">
              {slots.length} / {N} beads
            </text>
          </svg>

          <p className="mt-1 text-center text-xs text-plum/60">Tap a bead on the bracelet to remove it</p>

          <div className="mt-4 flex flex-wrap justify-center gap-2">
            <button onClick={undo} disabled={!slots.length} className="flex items-center gap-1 rounded-full bg-cream px-4 py-2 text-xs font-medium ring-1 ring-blush/60 disabled:opacity-40">
              <Undo2 size={14} /> Undo
            </button>
            <button onClick={clear} disabled={!slots.length && !charm} className="flex items-center gap-1 rounded-full bg-cream px-4 py-2 text-xs font-medium ring-1 ring-blush/60 disabled:opacity-40">
              <Trash2 size={14} /> Clear
            </button>
            <button onClick={surprise} disabled={full} className="flex items-center gap-1 rounded-full bg-blush px-4 py-2 text-xs font-medium disabled:opacity-40">
              <Shuffle size={14} /> Surprise me
            </button>
          </div>
        </div>

        {/* CONTROLS */}
        <div>
          <p className="mb-2 text-sm font-semibold">1. Choose your size</p>
          <div className="grid grid-cols-3 gap-2">
            {SIZES.map((s, i) => (
              <button
                key={s.label}
                onClick={() => changeSize(i)}
                className={`rounded-2xl p-3 text-center text-sm transition ${
                  i === sizeIdx ? "bg-lavender-deep text-white" : "bg-white ring-1 ring-blush/60 hover:bg-blush/30"
                }`}
              >
                <span className="block font-semibold">{s.label}</span>
                <span className="block text-[11px] opacity-80">{s.note}</span>
              </button>
            ))}
          </div>

          <p className="mb-2 mt-6 text-sm font-semibold">2. Build it</p>
          <div className="flex gap-1 rounded-full bg-lavender/60 p-1">
            {TABS.map((t) => (
              <button
                key={t.id}
                onClick={() => setTab(t.id)}
                className={`flex-1 rounded-full py-2 text-xs font-semibold transition ${
                  tab === t.id ? "bg-white shadow" : "text-plum/70"
                }`}
              >
                {t.label}
              </button>
            ))}
          </div>

          <div className="mt-4 grid max-h-72 grid-cols-3 gap-2 overflow-y-auto pr-1 sm:grid-cols-4">
            {shown.map((o) => (
              <button
                key={o.option_id}
                onClick={() => pick(o)}
                className={`flex flex-col items-center rounded-2xl p-2 text-center transition hover:-translate-y-0.5 ${
                  isSelected(o) ? "bg-blush ring-2 ring-lavender-deep" : "bg-white ring-1 ring-blush/60"
                }`}
              >
                {tab === "charm" ? (
                  <span className="text-3xl">{CHARM_EMOJI[o.name] || "✨"}</span>
                ) : tab === "letter" ? (
                  <span className="flex h-9 w-9 items-center justify-center rounded-full bg-white text-sm font-bold ring-1 ring-plum/20">
                    {o.name}
                  </span>
                ) : (
                  <span className="h-9 w-9 rounded-full ring-1 ring-plum/20" style={{ background: o.colour_hex }} />
                )}
                {tab !== "letter" && <span className="mt-1 text-[11px] font-medium leading-tight">{o.name}</span>}
                <span className="text-[10px] text-plum/60">
                  {o.extra_price ? `+${formatPrice(o.extra_price)}` : "Included"}
                </span>
              </button>
            ))}
          </div>

          {/* SUMMARY */}
          <div className="mt-6 rounded-3xl bg-white p-5 ring-1 ring-blush/60">
            <div className="space-y-1 text-sm">
              <div className="flex justify-between"><span>Base (handmade)</span><span>{formatPrice(BASE_PRICE)}</span></div>
              <div className="flex justify-between"><span>String: {stringOpt?.name}</span><span>{stringOpt?.extra_price ? formatPrice(stringOpt.extra_price) : "Included"}</span></div>
              <div className="flex justify-between"><span>Beads and letters ({slots.length})</span><span>{formatPrice(slots.reduce((n, s) => n + s.extra_price, 0))}</span></div>
              {charm && <div className="flex justify-between"><span>Charm: {charm.name}</span><span>{formatPrice(charm.extra_price)}</span></div>}
              {word && <div className="flex justify-between text-plum/70"><span>Your letters</span><span className="font-semibold">{word}</span></div>}
            </div>
            <div className="mt-3 flex items-center justify-between border-t border-blush/60 pt-3">
              <span className="font-semibold">Total</span>
              <span className="text-2xl font-semibold text-lavender-deep">{formatPrice(price)}</span>
            </div>

            <button
              onClick={handleAdd}
              disabled={!full}
              className="mt-4 flex w-full items-center justify-center gap-2 rounded-full bg-lavender-deep py-3 text-sm font-semibold text-white shadow-lg shadow-lavender-deep/30 transition hover:-translate-y-0.5 disabled:cursor-not-allowed disabled:opacity-40"
            >
              {added ? <Check size={16} /> : <ShoppingBag size={16} />}
              {added ? "Added to cart!" : full ? "Add to cart" : `Add ${size.slots - slots.length} more to finish`}
            </button>

            {added && (
              <Link href="/cart" className="mt-3 block text-center text-sm font-medium text-lavender-deep underline">
                View cart
              </Link>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}