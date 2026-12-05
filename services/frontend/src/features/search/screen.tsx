import { Form, useLoaderData, useLocation } from "react-router";

import { useQueryForm } from "@/application/data/browser";
import { Button, Page } from "@/ui";

import { ActivityEntry, matchesActivity } from "../writing/activity/catalog";
import type { loader } from "./index";
import { SearchSections } from "./sections";

export default function Search() {
  const { query, results } = useLoaderData<typeof loader>();
  const { search } = useLocation();
  const form = useQueryForm(search);
  const activity = Boolean(results && matchesActivity(query));
  const count = results
    ? results.lessons.length +
      (results.strategies?.length ?? 0) +
      results.questions.length +
      results.essays.length +
      Number(activity)
    : 0;

  return (
    <Page
      title="Busca no acervo"
      description="Procure aulas, questões, propostas de redação e estratégias de prova."
    >
      <Form action="/busca" className="finder" ref={form} preventScrollReset>
        <label className="field">
          Tema ou palavra
          <input
            type="search"
            name="busca"
            defaultValue={query}
            minLength={2}
            maxLength={160}
            required
          />
        </label>
        <Button type="submit">Buscar no Atlas</Button>
      </Form>

      {results && (
        <p role="status">
          {count
            ? `Mostrando ${count} resultados para “${query}”.`
            : `Nenhum resultado para “${query}”. Experimente outro termo.`}
        </p>
      )}

      {activity && <ActivityEntry />}
      {results && <SearchSections results={results} />}
    </Page>
  );
}
