import { useEffect, useState } from "react";
import { Page, Section } from "../../../ui/styles";
import { adminJson, fault } from "../client";
import { Upload } from "./upload";

type Asset = { key: string; bytes?: number; mime?: string };

export function Assets() {
  const [assets, setAssets] = useState<Asset[]>();
  const [failure, setFailure] = useState("");
  const [query, setQuery] = useState(() => new AbortController());

  useEffect(() => {
    const task = new AbortController();
    const signal = AbortSignal.any([task.signal, query.signal]);
    void adminJson<{ items: Asset[] }>("/assets", { signal }).then(
      (result) => {
        if (!signal.aborted) {
          setAssets(result.items ?? []);
        }
      },
      (error) => {
        if (!signal.aborted) {
          setFailure(fault(error));
        }
      },
    );

    return () => task.abort();
  }, [query]);

  function refresh() {
    query.abort();
    setFailure("");
    setQuery(new AbortController());
  }

  return (
    <Page
      title="Arquivos"
      description="Consulte e envie os arquivos públicos do acervo."
      back={{ href: "/admin", label: "Área editorial" }}
    >
      <Upload onSaved={refresh} />
      <Section title="Arquivos do acervo">
        {failure && <p role="alert">{failure}</p>}
        {!assets && !failure && <p role="status">Carregando arquivos…</p>}
        {assets?.length === 0 && <p>Nenhum arquivo encontrado.</p>}
        {Boolean(assets?.length) && (
          <ul className="atlas-admin-records">
            {assets?.map((asset) => (
              <li className="panel" key={asset.key}>
                {asset.key}
                {asset.mime && <span> · {asset.mime}</span>}
                {typeof asset.bytes === "number" && (
                  <span> · {asset.bytes.toLocaleString("pt-BR")} bytes</span>
                )}
              </li>
            ))}
          </ul>
        )}
      </Section>
    </Page>
  );
}
