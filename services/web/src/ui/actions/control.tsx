import type { ButtonHTMLAttributes, ReactNode } from "react";
import { Link } from "react-router";
import { FoldIcon } from "../symbols";

type ButtonProps = ButtonHTMLAttributes<HTMLButtonElement> & {
  to?: string;
  variant?: "primary" | "light";
  children: ReactNode;
};

export function Button({
  to,
  children,
  variant = "primary",
  className = "",
  ...props
}: ButtonProps) {
  const classes = ["button", variant, className].join(" ");

  if (to && !props.disabled) {
    if (/^(?:https?:\/\/|#)/i.test(to)) {
      return (
        <a className={classes} href={to}>
          {children}
        </a>
      );
    }

    return (
      <Link className={classes} to={to} viewTransition aria-label={props["aria-label"]}>
        {children}
      </Link>
    );
  }

  return (
    <button type="button" {...props} className={classes}>
      {children}
    </button>
  );
}

export function Disclosure({
  title,
  children,
  open,
  className = "",
}: {
  title: ReactNode;
  className?: string;
  children: ReactNode;
  open?: boolean;
}) {
  return (
    <details open={open} className={`disclosure ${className}`}>
      <summary>
        {title}
        <FoldIcon />
      </summary>
      <div className="foldBody">
        <div className="answer">{children}</div>
      </div>
    </details>
  );
}
