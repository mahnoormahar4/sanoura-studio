"use client";

import { useEffect, useState } from "react";
import { LogOut } from "lucide-react";
import { supabase } from "@/lib/supabase";
import { inputCls, btnPrimary } from "@/components/admin/ui";
import Overview from "@/components/admin/Overview";
import Orders from "@/components/admin/Orders";
import Products from "@/components/admin/Products";
import Reviews from "@/components/admin/Reviews";
import Discounts from "@/components/admin/Discounts";
import Settings from "@/components/admin/Settings";

const TABS = [
  { id: "overview", label: "Overview", Comp: Overview },
  { id: "orders", label: "Orders", Comp: Orders },
  { id: "products", label: "Products", Comp: Products },
  { id: "reviews", label: "Reviews", Comp: Reviews },
  { id: "discounts", label: "Discounts", Comp: Discounts },
  { id: "settings", label: "Settings", Comp: Settings },
];

export default function AdminPage() {
  const [session, setSession] = useState(undefined);
  const [tab, setTab] = useState("overview");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    supabase.auth.getSession().then(({ data }) => setSession(data.session));
    const { data: sub } = supabase.auth.onAuthStateChange((_e, s) => setSession(s));
    return () => sub.subscription.unsubscribe();
  }, []);

  const login = async (e) => {
    e.preventDefault();
    setError("");
    setBusy(true);
    const { error } = await supabase.auth.signInWithPassword({ email, password });
    if (error) setError("Wrong email or password.");
    setBusy(false);
  };

  if (session === undefined) {
    return <p className="py-32 text-center text-plum/70">Loading...</p>;
  }

  if (!session) {
    return (
      <div className="mx-auto max-w-sm px-4 py-20">
        <h1 className="text-center font-script text-5xl font-bold text-lavender-deep">Admin</h1>
        <form onSubmit={login} className="mt-8 space-y-3 rounded-3xl bg-white p-6 ring-1 ring-blush/60">
          <input
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="Email"
            required
            className={inputCls}
          />
          <input
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder="Password"
            required
            className={inputCls}
          />
          {error && <p className="text-xs text-red-600">{error}</p>}
          <button disabled={busy} className={`${btnPrimary} w-full py-3 text-sm`}>
            {busy ? "Signing in..." : "Sign in"}
          </button>
        </form>
      </div>
    );
  }

  const Active = TABS.find((t) => t.id === tab).Comp;

  return (
    <div className="mx-auto max-w-6xl px-4 py-8">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="font-script text-4xl font-bold text-lavender-deep">Dashboard</h1>
        <button
          onClick={() => supabase.auth.signOut()}
          className="flex items-center gap-1 text-xs text-plum/70 hover:text-lavender-deep"
        >
          <LogOut size={14} /> Sign out
        </button>
      </div>

      <div className="mt-5 flex gap-1 overflow-x-auto rounded-full bg-lavender/60 p-1">
        {TABS.map((t) => (
          <button
            key={t.id}
            onClick={() => setTab(t.id)}
            className={`flex-1 whitespace-nowrap rounded-full px-4 py-2 text-xs font-semibold transition ${
              tab === t.id ? "bg-white shadow" : "text-plum/70"
            }`}
          >
            {t.label}
          </button>
        ))}
      </div>

      <div className="mt-6">
        <Active key={tab} />
      </div>
    </div>
  );
}