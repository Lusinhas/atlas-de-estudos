import { Link, type LinkProps } from "react-router";
import { Icon } from "../symbols";

export function WritingLink({ children, ...props }: Omit<LinkProps, "className">) {
  return (
    <Link {...props} className="button light compact">
      <Icon name="write" size={16} />
      {children}
    </Link>
  );
}
