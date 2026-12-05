import { Fragment } from "react";

export function KeyLetters({ letters }: { letters: string[] }) {
  return letters.map((letter, index) => (
    <Fragment key={letter}>
      {index > 0 && " ou "}
      <b className="keyLetter">{letter}</b>
    </Fragment>
  ));
}
