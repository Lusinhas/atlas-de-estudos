import { BoxHead, Row } from "~/features/practice/layout";
import type { Listing } from "~/features/practice/transport";
import {
  activityPath,
  activityTitle,
  suggestsActivity,
} from "~/features/writing/activity";
import type { Counts, Essay, Model, Reference } from "~/features/writing/reader";
import { Icon } from "~/ui/elements";
import { EmptyState } from "~/ui/page";
import { Frame, Head, Pages } from "~/ui/practice";
import { Filters } from "./filters";
import { writingRow } from "./rows";
import { amount, type Section, sections, Tabs } from "./sections";

type Item = Essay | Model | Reference;
interface Props {
  url: URL;
  listing: Listing<Item>;
  library: { counts: Counts };
}

interface ResultsProps {
  url: URL;
  tab: Section;
  listing: Listing<Item>;
  published: number;
  activity: boolean;
}

export function Workshop({ url, listing, library }: Props) {
  const tab = sections.find((s) => s.path === url.pathname) ?? sections[0];
  const first = tab === sections[0];
  const published = library.counts[tab.count];
  const activity = first && listing.page === 1 && guided(url);
  const found = amount(listing.total, tab.unit);

  return (
    <Frame kind="writing">
      <Head cover="edit" title={tab.title} description={tab.description} />
      <Tabs tab={tab} counts={library.counts} />
      {(published > 0 || first) && (
        <Filters url={url} tab={tab} facets={listing.facets ?? {}} total={found} />
      )}
      <Results
        url={url}
        tab={tab}
        listing={listing}
        published={published}
        activity={activity}
      />
    </Frame>
  );
}

function Results({ url, tab, listing, published, activity }: ResultsProps) {
  const first = tab === sections[0];
  const meta = [amount(listing.total, tab.unit), activity && "1 atividade guiada"];

  return (
    <div className="pr-panel" data-catalog-results tabIndex={-1}>
      <BoxHead title={tab.heading} meta={meta} />
      {!listing.items.length && !activity && (
        <Missing tab={tab} published={published} />
      )}
      <ul className="pr-list" aria-label={first ? "Propostas de redação" : tab.title}>
        {activity && (
          <Row
            href={activityPath}
            marker={<Icon name="track" size={16} />}
            facts={["Atividade guiada", "Adaptada pelo Atlas"]}
            title={activityTitle}
            action="Abrir atividade"
          />
        )}
        {listing.items.map(writingRow)}
      </ul>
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

function Missing({ tab, published }: { tab: Section; published: number }) {
  if (!published) {
    return (
      <EmptyState status icon={tab.icon} title={tab.blank}>
        {tab.empty}
      </EmptyState>
    );
  }

  return (
    <EmptyState status icon={tab.icon} title={tab.missing}>
      {tab.count === "repertoires"
        ? "Tente outro termo de busca."
        : "Tente outro termo ou remova um filtro."}
    </EmptyState>
  );
}
