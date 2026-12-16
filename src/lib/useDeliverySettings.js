"use client";

import { useEffect, useState } from "react";
import { supabase } from "@/lib/supabase";

export function useDeliverySettings() {
  const [s, setS] = useState({ fee: 250, threshold: 3000 });

  useEffect(() => {
    supabase
      .from("settings")
      .select("*")
      .then(({ data }) => {
        if (!data) return;
        const m = Object.fromEntries(data.map((r) => [r.key, Number(r.value)]));
        setS({
          fee: m.delivery_fee ?? 250,
          threshold: m.free_delivery_threshold ?? 3000,
        });
      });
  }, []);

  return s;
}