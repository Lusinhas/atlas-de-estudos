import { Form, useLoaderData, useRevalidator, useSearchParams } from "react-router";

import { count, pageCount } from "@/application/data";
import { Button, Pager, Section } from "@/ui";
import { deskPath } from "../access";
import type { loader } from "../desk/load";
import { RecordForm } from "../records";
import { Transfer } from "../transfer";
import { InventoryRows } from "./rows";

export function Inventory() {
  const { listing, section, id, record } = useLoaderData<typeof loader>();
  const validator = useRevalidator();
  const [query] = useSearchParams();

  if (id && section !== "audit" && section !== "transfer" && section !== "overview") {
    return (
      <RecordForm key={section + id} section={section} data={record ?? {}} id={id} />
    );
  }

  if (!listing) {
    return null;
  }

  return (
    <Section
      title={section === "audit" ? "Histórico de alterações" : "Registros do acervo"}
    >
      <Form
        action={deskPath(section)}
        className="finder deskFinder"
        key={`${section}:${query.get("busca") ?? ""}`}
      >
        <label className="field">
          Procurar registro
          <input
            type="search"
            name="busca"
            placeholder={
              section === "audit"
                ? "Ação, recurso ou identificador"
                : "Pesquisar por título ou identificador"
            }
            defaultValue={query.get("busca") ?? ""}
          />
        </label>
        <Button type="submit">Pesquisar registros</Button>
        {section !== "audit" && section !== "assets" && (
          <Button variant="light" to={deskPath(section, "novo")}>
            Criar registro
          </Button>
        )}
      </Form>
      {section === "assets" && (
        <Transfer media done={() => void validator.revalidate()} />
      )}
      <div className="deskResults">
        <InventoryRows items={listing.items} section={section} />
        <div className="deskResultFooter">
          <p className="deskCount" role="status">
            {count(listing.total, "registro", "registros")}
          </p>
          <Pager page={listing.page} pageCount={pageCount(listing)} controlsOnly />
        </div>
      </div>
    </Section>
  );
}
