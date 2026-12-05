import { useLocation, useParams } from "react-router";
import { Page, Section } from "../../../ui/styles";
import {
  caption,
  firstText,
  identifier,
  segment,
  unwrapped,
  useResource,
} from "../data";
import { Status } from "../ui";
import { Draft } from "./draft";
import type { Shelf } from "./library";
import { WritingMaterial } from "./material";

const details = {
  essay: {
    api: "/redacoes",
    key: "essay",
    href: "/redacoes",
    label: "Propostas de redação",
  },
  model: {
    api: "/modelos",
    key: "model",
    href: "/redacoes/modelos",
    label: "Modelos de redação",
  },
  reference: {
    api: "/repertorios",
    key: "repertoire",
    href: "/redacoes/repertorios",
    label: "Repertórios de redação",
  },
};

export function WritingDetail({ shelf = "essay" }: { shelf?: Shelf }) {
  const { article = "" } = useParams();
  const { pathname } = useLocation();
  const kind = details[shelf];
  const resource = useResource(`${kind.api}/${segment(article)}`);
  const data = resource.data ?? {};
  const current = unwrapped(data, kind.key);
  const title = firstText(current.title, current.name, current.theme, kind.label);
  const assets = data.assets ?? current.assets;

  return (
    <Page
      title={title}
      description={caption(current)}
      back={{ href: kind.href, label: kind.label }}
    >
      <Status source={resource} />
      {resource.data ? (
        <>
          {shelf === "essay" ? (
            <Section title="Proposta de escrita">
              <WritingMaterial value={current} assets={assets} />
            </Section>
          ) : (
            <WritingMaterial value={current} assets={assets} />
          )}
          {shelf === "essay" ? (
            <Section title="Seu rascunho">
              <Draft
                key={identifier(current.id) || article}
                id={identifier(current.id) || article}
                title={title}
                href={pathname}
              />
            </Section>
          ) : null}
        </>
      ) : null}
    </Page>
  );
}
