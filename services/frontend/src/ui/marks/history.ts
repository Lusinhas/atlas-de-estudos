import { motionDuration } from "~/ui/interaction";
import { painted, rememberDeparture, takeDeparture } from "~/ui/navigation";

export interface Previous {
  link: HTMLAnchorElement;
  age: number;
}

const key = "atlas:tab-origin";

export function previousTab(
  links: HTMLAnchorElement[],
  selected: HTMLAnchorElement,
): Previous | undefined {
  const departed = takeDeparture(key, selected.pathname);

  if (departed) {
    const link = typeof departed.from === "string" && linkFor(links, departed.from);

    return link && resumes(departed.age) ? { link, age: departed.age } : undefined;
  }

  const source = linkFor(
    links,
    window.navigation?.activation?.from?.url || document.referrer,
  );

  return source && { link: source, age: 0 };
}

export function rememberTab(from: HTMLAnchorElement, to: HTMLAnchorElement) {
  rememberDeparture(key, from.pathname, to.pathname);
}

export function forgetTab(to: HTMLAnchorElement) {
  takeDeparture(key, to.pathname);
}

function resumes(age: number) {
  return age < motionDuration("--duration-slow", 260) && !painted();
}

export function linkFor(links: HTMLAnchorElement[], address?: string | null) {
  const url = address && URL.parse(address, location.href);
  if (url) {
    return links.find(
      ({ origin, pathname }) => origin === url.origin && pathname === url.pathname,
    );
  }
}
