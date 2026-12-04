import { useContext } from "react";
import { Link } from "react-router";
import { Icon } from "@/ui/symbols";
import { PracticeBook } from "../practice";

export function SourceLink({ id, mode }: { id: string; mode?: "exemplos" }) {
  const book = useContext(PracticeBook);

  const href =
    book && `${book.href}${mode ? "?modo=exemplos" : ""}#${encodeURIComponent(id)}`;

  return href ? (
    <Link className="exerciseContextLink" to={href} viewTransition>
      <Icon name="book" size={15} />
      <span>{mode ? "Rever o exemplo" : "Rever o trecho na teoria"}</span>
      <Icon name="arrow" size={14} />
    </Link>
  ) : null;
}
