import { Page } from "../../../../ui/styles";
import { Restore } from "../receive";
import { Backup } from "../send";

export function Transfer() {
  return (
    <Page
      title="Importação e exportação"
      back={{ href: "/admin", label: "Área editorial" }}
    >
      <Backup />
      <Restore />
    </Page>
  );
}
