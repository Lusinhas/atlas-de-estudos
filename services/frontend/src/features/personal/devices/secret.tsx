import { useState } from "react";

import { useOperation } from "@/application/data/controls";
import { Button, OperationNotice, Panel } from "@/ui";

export function Secret({ phrase, hide }: { phrase: string; hide: () => void }) {
  const [image, setImage] = useState("");
  const operation = useOperation();

  function showCode() {
    void operation.run(async () => {
      const qr = await import("qrcode");
      const url = await qr.toDataURL(phrase, { width: 256, margin: 4 });
      setImage(url);
    });
  }

  return (
    <Panel className="stack secretPanel">
      <h3>Frase de sincronização</h3>
      <p>Informe esta frase apenas no aparelho que você deseja conectar.</p>
      <output className="catalogNotice" aria-label="Frase de sincronização">
        {phrase}
      </output>
      {image && (
        <img
          alt="Código QR da frase de sincronização"
          src={image}
          width={256}
          height={256}
        />
      )}
      <div className="actions">
        <Button
          disabled={operation.busy}
          onClick={() =>
            operation.run(() => navigator.clipboard.writeText(phrase), "Frase copiada.")
          }
        >
          Copiar frase
        </Button>
        {!image && (
          <Button variant="light" disabled={operation.busy} onClick={showCode}>
            Exibir código QR
          </Button>
        )}
        <Button variant="light" onClick={hide}>
          Ocultar frase
        </Button>
      </div>
      <OperationNotice message={operation.message} />
    </Panel>
  );
}
