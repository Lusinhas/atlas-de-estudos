import type { ComponentPropsWithoutRef, ReactNode } from "react";
import { Link } from "react-router";

export type ButtonProps = ComponentPropsWithoutRef<"button"> & {
  href?: string;
  children: ReactNode;
  variant?: "primary" | "secondary";
};

export function Button({
  href,
  children,
  variant = "primary",
  className,
  type = "button",
  ...props
}: ButtonProps) {
  const classes = ["atlas-button", `atlas-button--${variant}`, className]
    .filter(Boolean)
    .join(" ");

  if (href && !props.disabled) {
    const label = props["aria-label"];

    return href.startsWith("/") && !href.startsWith("//") ? (
      <Link className={classes} to={href} aria-label={label}>
        {children}
      </Link>
    ) : (
      <a className={classes} href={href} aria-label={label}>
        {children}
      </a>
    );
  }

  return (
    <button className={classes} type={type} {...props}>
      {children}
    </button>
  );
}
