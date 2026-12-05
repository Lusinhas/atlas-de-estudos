import { mountNotebook } from "@atlas/notebook";
import { useRef } from "react";
import { createRoot } from "react-dom/client";
import { useDisclosures } from "../../../ui/shell/transition/disclosures";
import "../../../ui/theme/offline";
import { Library } from "./library";
import { Reading } from "./reading";

const host = document.querySelector<HTMLElement>("#leitor");

if (host) {
  mountNotebook();
  const id = new URL(location.href).searchParams.get("aula");
  const root = createRoot(host);
  root.render(<OfflineReader host={host} id={id} />);
}

function OfflineReader({ host, id }: { host: HTMLElement; id: string | null }) {
  const scope = useRef(host);
  useDisclosures(scope);

  return id ? <Reading id={id} /> : <Library />;
}
