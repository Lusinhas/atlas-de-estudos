import { Icon } from "~/ui/elements";

export type Way = [href: string, icon: string, title: string, text: string];

export function Ways({ ways }: { ways: Way[] }) {
  return (
    <nav className="board missing-ways" aria-labelledby="missing-heading">
      <h2 id="missing-heading" className="board-head">
        Como continuar
      </h2>
      <ul>
        {ways.map((way, index) => (
          <Link key={way[0]} way={way} id={`missing-way-${index}`} />
        ))}
      </ul>
    </nav>
  );
}

function Link({ way: [href, icon, title, text], id }: { way: Way; id: string }) {
  return (
    <li>
      <a
        href={href}
        aria-labelledby={id}
        aria-describedby={`${id}-text`}
        data-invert=""
      >
        <Icon name={icon} size={16} />
        <span>
          <strong id={id}>{title}</strong>
          <small id={`${id}-text`}>{text}</small>
        </span>
        <Icon name="arrow" size={16} />
      </a>
    </li>
  );
}
