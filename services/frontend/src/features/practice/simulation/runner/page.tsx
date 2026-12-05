import { useEffect, useState } from "react";
import { activeOwner, onOwnerChange } from "~/features/notebook/local";
import type { Catalog } from "~/features/practice/catalog/bank";
import { Banner, Frame } from "~/features/practice/ui";
import { Runner } from "./session";

export function Simulation({ catalog }: { catalog: Catalog }) {
  const [owner, setOwner] = useState("");
  const [message, show] = useState("");

  useEffect(() => {
    let active = true;
    const unsubscribe = onOwnerChange(() => {
      active = false;
      setOwner("");
      show("O caderno ativo mudou. Reabra o simulado para continuar.");
    });
    activeOwner()
      .then((id) => {
        if (active) {
          setOwner(id);
        }
      })
      .catch(() => {
        if (active) {
          show("Não foi possível abrir o caderno. Reabra o simulado para continuar.");
        }
      });

    return () => {
      active = false;
      unsubscribe();
    };
  }, []);

  return (
    <Frame label="Arquivo de provas" back="/provas">
      <Banner
        title="Simulados"
        description="Pratique com questões do acervo e confira seu desempenho."
        art="exams.webp"
      />
      {owner && <Runner key={owner} owner={owner} catalog={catalog} />}
      {message && (
        <p role="status">
          {message} <a href="/simulados">Reabrir simulado</a>
        </p>
      )}
    </Frame>
  );
}
