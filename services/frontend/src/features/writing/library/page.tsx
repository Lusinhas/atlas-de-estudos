import { Row } from "~/features/practice/layout";
import type { Label, Listing } from "~/features/practice/transport";
import {
  activityPath,
  activityTitle,
  suggestsActivity,
} from "~/features/writing/activity";
import type { Counts, Essay, Model, Reference } from "~/features/writing/reader";
import { Icon } from "~/ui/elements";
import {
  appliedFilters,
  Chips,
  Frame,
  Head,
  type Option,
  Pages,
  SectionTitle,
} from "~/ui/practice";
import { boardOptions, Filters } from "./filters";
import { writingRow } from "./rows";
import { amount, type Section, sections, Tabs } from "./sections";

type Item = Essay | Model | Reference;
interface Props {
  url: URL;
  listing: Listing<Item>;
  boards?: { items: Label[] };
  library: { counts: Counts };
}

interface ResultsProps {
  url: URL;
  tab: Section;
  listing: Listing<Item>;
  published: number;
  boards: Option[];
}

export function Workshop({ url, listing, boards, library }: Props) {
  const tab = sections.find((s) => s.path === url.pathname) ?? sections[0];
  const first = tab === sections[0];
  const published = library.counts[tab.count];
  const options = boardOptions(boards?.items ?? []);

  return (
    <Frame kind="writing">
      <Head
        title={tab.title}
        description={tab.description}
        meta={[amount(published, tab.unit)]}
      />
      <Tabs tab={tab} counts={library.counts} />
      {(published > 0 || first) && (
        <Filters url={url} tab={tab} boards={options} wide={first} />
      )}
      <Results
        url={url}
        tab={tab}
        listing={listing}
        published={published}
        boards={options}
      />
    </Frame>
  );
}

function Results({ url, tab, listing, published, boards }: ResultsProps) {
  const first = tab === sections[0];
  const activity = first && listing.page === 1 && guided(url);
  const total = listing.total + (activity ? 1 : 0);
  const applied = appliedFilters(url, [
    { name: "busca", label: "Busca" },
    { name: "instituicoes", label: "Instituição", options: boards },
    { name: "anos", label: "Ano" },
  ]);

  return (
    <div className="pr-panel" data-catalog-results tabIndex={-1}>
      <SectionTitle detail={amount(total, tab.unit)}>{tab.heading}</SectionTitle>
      <Chips items={applied} />
      <ul className="pr-list" aria-label={first ? "Propostas de redação" : tab.title}>
        {activity && (
          <Row
            href={activityPath}
            marker={<Icon name="edit" size={16} />}
            facts={["Atividade guiada", "Adaptada pelo Atlas"]}
            title={activityTitle}
            action="Abrir atividade"
          />
        )}
        {listing.items.map(writingRow)}
      </ul>
      {!listing.items.length && !activity && <Empty tab={tab} published={published} />}
      <Pages url={url} {...listing} />
    </div>
  );
}

function guided(url: URL) {
  const filtered = ["busca", "instituicoes", "anos"].some((name) =>
    url.searchParams.get(name)?.trim(),
  );

  return !filtered || suggestsActivity(url);
}

function Empty({ tab, published }: { tab: Section; published: number }) {
  return (
    <div className="pr-catalog-notice" role="status">
      <Icon name={published ? "search" : tab.icon} size={32} />
      <p>
        {published
          ? "Nenhum resultado nesta seleção. Ajuste a busca ou limpe os filtros."
          : tab.empty}
      </p>
    </div>
  );
}
