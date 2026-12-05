import { Palette } from "lucide-react";
import { Credits, creditPanel } from "./credits";

export function Footer() {
  return (
    <footer className="foot">
      <button
        type="button"
        className="credits-trigger"
        aria-haspopup="dialog"
        popoverTarget={creditPanel}
      >
        <Palette size={19} strokeWidth={1.8} aria-hidden="true" />
        Créditos das artes
      </button>
      <Credits />
    </footer>
  );
}
