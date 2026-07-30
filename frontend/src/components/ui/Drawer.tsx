import { useEffect, type ReactNode } from "react";
import { createPortal } from "react-dom";
import { cn } from "./cn";

interface DrawerProps {
  open: boolean;
  onClose: () => void;
  side?: "start" | "end";
  children: ReactNode;
}

/** A slide-in panel anchored to the logical start/end edge (mirrors correctly under RTL since
 * "start"/"end" are used instead of "left"/"right"). Used for the mobile nav drawer. */
export function Drawer({ open, onClose, side = "start", children }: DrawerProps) {
  useEffect(() => {
    if (!open) return;
    function onKeyDown(e: KeyboardEvent) {
      if (e.key === "Escape") onClose();
    }
    document.addEventListener("keydown", onKeyDown);
    return () => document.removeEventListener("keydown", onKeyDown);
  }, [open, onClose]);

  if (!open) return null;

  return createPortal(
    <div className={cn("fixed inset-0 z-50 flex", side === "start" ? "justify-start" : "justify-end")}>
      <div className="fixed inset-0 bg-slate-900/50" onClick={onClose} aria-hidden="true" />
      <div className="relative flex h-full w-72 max-w-[80vw] flex-col bg-white shadow-xl">{children}</div>
    </div>,
    document.body,
  );
}
