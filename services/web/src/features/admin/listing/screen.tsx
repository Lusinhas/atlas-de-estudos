import { useEffect, useState } from "react";
import { useParams, useSearchParams } from "react-router";
import { Button, Page } from "../../../ui/styles";
import { type Collection, collections, type Item } from "../catalog";
import { adminJson, fault } from "../client";

import { AddInstitution } from "../institution";
import { type Response, Rows } from "./rows";

export function Catalog() {
  const { section = "" } = useParams();
  const collection = collections[section as Collection];

  if (!Object.hasOwn(collections, section) || !collection) {
    return (
      <Page title="Coleção indisponível">
        <Button href="/admin" variant="secondary">
          Voltar à área editorial
        </Button>
      </Page>
    );
  }

  return <CollectionList key={section} section={section as Collection} />;
}

function CollectionList({ section }: { section: Collection }) {
  const collection = collections[section];
  const [params, setParams] = useSearchParams();
  const page = Math.max(1, Number(params.get("pagina")) || 1);
  const [records, setRecords] = useState<Response>();
  const [problem, setProblem] = useState("");
  const [refresh, setRefresh] = useState(() => new AbortController());

  useEffect(() => {
    const task = new AbortController();
    const signal = AbortSignal.any([task.signal, refresh.signal]);
    setRecords(undefined);
    setProblem("");
    void adminJson<Response | Item[]>(`${collection.path}?page=${page}`, {
      signal,
    }).then(
      (result) => {
        if (!signal.aborted) {
          setRecords(
            Array.isArray(result)
              ? {
                  items: result,
                  total: result.length,
                  page: 1,
                  pageCount: 1,
                }
              : result,
          );
        }
      },
      (error) => {
        if (!signal.aborted) {
          setProblem(fault(error));
        }
      },
    );
    return () => task.abort();
  }, [collection.path, page, refresh]);

  function move(next: number) {
    setParams(next === 1 ? {} : { pagina: String(next) });
  }

  function reload() {
    refresh.abort();
    setRefresh(new AbortController());
  }

  return (
    <Page
      title={collection.title}
      description={collection.description}
      back={{ href: "/admin", label: "Área editorial" }}
    >
      {section === "instituicoes" ? (
        <AddInstitution onSaved={reload} />
      ) : (
        <Button href={`/admin/${section}/novo`}>Criar registro</Button>
      )}
      {problem && <p role="alert">{problem}</p>}
      {!records && !problem && <p role="status">Carregando registros…</p>}
      {records && <Rows records={records} section={section} page={page} move={move} />}
    </Page>
  );
}
