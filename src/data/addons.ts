import { Coffee, Headphones, Keyboard, Pizza, Video, Zap } from "lucide-react";
import type { Addon } from "@/types/arena";

export const ADDONS: readonly Addon[] = [
  { id: "energy", name: "Energy drink", price: 149, unit: "unit", icon: Zap },
  { id: "coldbrew", name: "Cold brew", price: 129, unit: "unit", icon: Coffee },
  { id: "combo", name: "Combo meal", price: 349, unit: "unit", icon: Pizza },
  { id: "kit", name: "Pro peripheral kit", price: 99, unit: "session", icon: Keyboard },
  { id: "headset", name: "Studio headset", price: 79, unit: "session", icon: Headphones },
  { id: "overlay", name: "Stream overlay", price: 199, unit: "session", icon: Video },
];
