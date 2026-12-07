import { Row } from "~/features/practice/layout";
import type { Label, Listing } from "~/features/practice/transport";
import {
  activityPath,
  activityTitle,
  suggestsActivity,
} from "~/features/writing/activity";
import { WritingFrame } from "~/features/writing/layout";
import type { Counts, Essay, Model, Reference } from "~/features/writing/reader";
import { AtlasIcon, Illustration } from "~/ui/elements";
import { Banner, Pages, SectionTitle } from "~/ui/practice";
import { Filters } from "./filters";
import { writingRow } from "./rows";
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
      <Banner
        eyebrow={tab.eyebrow}
        title={tab.title}
        description={tab.description}
        art={tab.art}
      />
      <div className="pr-toolbar">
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
    <div className="pr-panel" data-catalog-results tabIndex={-1}>
      <SectionTitle detail={amount(total, tab.unit)}>{tab.heading}</SectionTitle>
      <ul className="pr-list" aria-label={first ? "Propostas de redação" : tab.title}>
        {activity && (
          <Row
            href={activityPath}
            facts={["Atividade adaptada pelo Atlas"]}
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

function Empty({ tab, published }: { tab: Section; published: number }) {
  return (
    <div className="pr-catalog-notice" role="status">
      {published ? (
        <AtlasIcon name="search" size={32} />
      ) : (
        <Illustration src={`/art/sections/${tab.art}`} />
      )}
      <p>
        {published
          ? "Nenhum resultado nesta seleção. Ajuste a busca ou limpe os filtros."
          : tab.empty}
      </p>
    </div>
  );
}
