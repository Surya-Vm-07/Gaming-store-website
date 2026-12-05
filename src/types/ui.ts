export type SoundName = "tick" | "select" | "success" | "error";
export type CursorVariant = "default" | "link" | "view" | "book" | "snap";
export type ToastTone = "info" | "success" | "error";

export interface Toast {
  id: string;
  title: string;
  body?: string;
  tone: ToastTone;
}

export interface NavLink {
  href: "/" | "/arena" | "/store" | "/esports";
  label: string;
}
