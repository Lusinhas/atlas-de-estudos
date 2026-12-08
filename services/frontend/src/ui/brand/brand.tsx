import { useSite } from "./context";
import { iconHref, type Site } from "./site";

export function Brand({ still = false }: { still?: boolean }) {
  const site = useSite();
  const mark = (
    <>
      <img src={iconHref(site)} width="28" height="28" alt="" />
      <span className="brand-name">{site.shortName}</span>
    </>
  );

  if (still) {
    return <span className="brand">{mark}</span>;
  }

  return (
    <a className="brand" href="/" aria-label={`${spoken(site)}, início`}>
      {mark}
    </a>
  );
}

function spoken({ name, shortName }: Site) {
  const contained = name
    .toLocaleLowerCase("pt-BR")
    .includes(shortName.toLocaleLowerCase("pt-BR"));

  return contained ? name : `${shortName}, ${name}`;
}
