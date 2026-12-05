import { useState } from "react";
import { useNavigate } from "react-router";

import { ConfirmAction } from "@/ui";
import { fault, mutate } from "../access";

export function Removal({
  name,
  endpoint,
  destination,
  busy,
  notify,
}: {
  name: string;
  endpoint: string;
  destination: string;
  busy: boolean;
  notify: (message: string) => void;
}) {
  const [removing, setRemoving] = useState(false);
  const navigate = useNavigate();

  async function remove() {
    setRemoving(true);

    try {
      await mutate(endpoint, "DELETE");
      await navigate(destination);
    } catch (error) {
      notify(fault(error));
    } finally {
      setRemoving(false);
    }
  }

  return (
    <ConfirmAction
      action="Excluir registro"
      title="Excluir registro do acervo?"
      description={`“${name}” será excluído do acervo.`}
      disabled={busy || removing}
      onConfirm={remove}
    />
  );
}
