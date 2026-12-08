import { Icon } from "~/ui/elements";

export function Avatar({ name }: { name?: string }) {
  return (
    <span className="side-avatar" aria-hidden="true">
      {name ? [...name][0]?.toUpperCase() : <Icon name="account" size={16} />}
    </span>
  );
}
