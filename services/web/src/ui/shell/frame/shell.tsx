import type { ReactNode } from "react";

import "../../styles";
import "../design";
import { Header } from "../head";
import { Footer } from "./footer";

export function Shell({ children }: { children: ReactNode }) {
  return (
    <div className="atlas-shell">
      <a className="atlas-skip" href="#conteudo">
        Ir para o conteúdo
      </a>
      <Header />
      <main id="conteudo" tabIndex={-1}>
        {children}
      </main>
      <Footer />
    </div>
  );
}
