import { useSite } from "./context";
import { iconHref, type Site, shortLimit } from "./site";

interface BrandProps {
  still?: boolean;
  expanded?: boolean;
}

export function Brand({ still = false, expanded = false }: BrandProps) {
  const site = useSite();
  const full =
    expanded && site.name !== site.shortName && site.name.length <= shortLimit;
  const mark = (
    <>
      <img src={iconHref(site)} width="28" height="28" alt="" />
      <span className="brand-name">{site.shortName}</span>
      {full && <span className="brand-name brand-full">{site.name}</span>}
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
