import { type FormEvent, useState } from "react";
import { type Length, messages, validate } from "./requirement";

const groups: Record<Length, string> = {
  empty: "pending",
  short: "pending",
  long: "long",
  met: "met",
};

export function useRule() {
  const [state, setState] = useState<Length>("empty");
  const [forced, force] = useState(false);
  const [spoken, speak] = useState("");

  function input(event: FormEvent<HTMLInputElement>) {
    const next = validate(event.currentTarget);

    if (groups[next] !== groups[state]) {
      speak(messages[next]);
    }

    setState(next);
    force(false);
  }

  return {
    view: { state, shown: forced || state !== "empty", spoken },
    input,
    invalid: () => force(true),
  };
}
