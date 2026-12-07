import type { Label, Listing } from "~/features/practice/transport";
import { activityPath, activityTitle } from "~/features/writing/activity";
import { Masthead, WritingFrame } from "~/features/writing/layout";
import type { Counts, Essay, Model, Reference } from "~/features/writing/reader";
import { AtlasIcon, Illustration } from "~/ui/elements";
import { Pages } from "~/ui/practice";
import { Filters } from "./filters";
import { Row, writingRow } from "./rows";
import { amount, type Section, sections, Tabs } from "./sections";

type Item = Essay | Model | Reference;
interface Props {
  url: URL;
  listing: Listing<Item>;
  boards?: { items: Label[] };
  library: { counts: Counts };
}

export function Workshop({ url, listing, boards, library }: Props) {
  const tab = sections.find((s) => s.path === url.pathname) ?? sections[0];
  const first = tab === sections[0];
  const published = library.counts[tab.count];

  return (
    <WritingFrame
      back={first ? undefined : "/redacoes"}
      label={first ? "Redações" : "Oficina de redação"}
    >
      <div className="pr-banner wr-banner">
        <Masthead
          eyebrow={tab.eyebrow}
          title={tab.title}
          description={tab.description}
          art={tab.art}
        />
      </div>
      <div className="window wr-board">
        <Tabs tab={tab} counts={library.counts} />
        {(published > 0 || first) && (
          <Filters url={url} tab={tab} boards={boards?.items ?? []} wide={first} />
        )}
      </div>
      <Results url={url} tab={tab} listing={listing} published={published} />
    </WritingFrame>
  );
}

interface ResultsProps {
  url: URL;
  tab: Section;
  listing: Listing<Item>;
  published: number;
}

function Results({ url, tab, listing, published }: ResultsProps) {
  const first = tab === sections[0];
  const activity = first && listing.page === 1 && suggestsActivity(url);
  const total = listing.total + (activity ? 1 : 0);

  return (
    <div className="wr-results" data-catalog-results tabIndex={-1}>
      <header className="section-head">
        <h2>{tab.heading}</h2>
        <p>{amount(total, tab.unit)}</p>
      </header>
      <ul
        className="list pr-list wr-list"
        aria-label={first ? "Propostas de redação" : tab.title}
      >
        {activity && (
          <Row
            href={activityPath}
            items={["Atividade adaptada pelo Atlas"]}
            title={activityTitle}
            action="Abrir atividade"
          />
        )}
        {listing.items.map(writingRow)}
      </ul>
      {!listing.items.length && !activity && (
        <div className="panel empty" role="status">
          {published ? (
            <AtlasIcon name="search" size={20} />
          ) : (
            <Illustration src={`/art/sections/${tab.art}`} />
          )}
          <p>
            {published
              ? "Nenhum resultado nesta seleção. Ajuste a busca ou limpe os filtros."
              : tab.empty}
          </p>
        </div>
      )}
      <Pages url={url} {...listing} />
    </div>
  );
}

function suggestsActivity(url: URL) {
  const term = url.searchParams.get("busca")?.trim() ?? "";
  const filtered = url.searchParams.get("instituicoes") || url.searchParams.get("anos");

  return (
    !!term &&
    !filtered &&
    normalized(`${activityTitle} Unicamp 2023`).includes(normalized(term))
  );
}

function normalized(text: string) {
  return text.normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase();
}
