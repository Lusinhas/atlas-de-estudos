import { AtlasIcon } from "~/ui/elements";
import { personal, sections, within } from "~/ui/header/order";

export function Links({
  path,
  tools = false,
  editorial = true,
  account,
  skip,
}: {
  path: string;
  tools?: boolean;
  editorial?: boolean;
  account?: "account" | "login";
  skip?: readonly string[];
}) {
  const links: ReadonlyArray<readonly [string, string, string]> =
    tools && account
      ? [
          ...personal,
          account === "login"
            ? ["/?conta=entrar", "Entrar", account]
            : ["/conta", "Minha conta", account],
        ]
      : tools
        ? personal
        : sections;

  return links.map(([href, label, icon]) => {
    if ((href === "/admin" && !editorial) || skip?.includes(href)) {
      return null;
    }

    const active = within(path, href);

    return (
      <a
        href={href}
        key={href}
        className={`tab ${icon}`}
        aria-current={active ? "page" : undefined}
        aria-label={tools ? label : undefined}
        title={tools ? label : undefined}
        data-section={tools ? undefined : icon}
      >
        {active && <i className="tab-mark" aria-hidden="true" />}
        <AtlasIcon name={icon} size={16} />
        <span className="tab-label">{label}</span>
      </a>
    );
  });
}
