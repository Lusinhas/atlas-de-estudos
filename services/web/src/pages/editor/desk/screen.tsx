import { useLoaderData } from "react-router";

import { Page, Section } from "@/ui";
import { Session } from "../account";
import { InstitutionDesk } from "../institutions";
import { Inventory } from "../inventory";
import { DeskMenu, editorial } from "../navigation";
import { sections } from "../resources";
import { Transfer } from "../transfer";

import type { loader } from "./load";
import { Login } from "./login";

import "@/theme/editor";

export default function Desk() {
  const { session, section, listing } = useLoaderData<typeof loader>();

  if (!session) {
    return (
      <Page
        title="Acesso da equipe"
        description="Entre para revisar e publicar o material da plataforma."
        art="redacao"
      >
        <Login />
      </Page>
    );
  }

  const overview = section === "overview";

  return (
    <Page
      title={overview ? "Administração do Atlas" : sections[section][1]}
      description={editorial[section].description}
      art={overview ? "redacao" : undefined}
      back={overview ? undefined : ["/admin", "Área editorial"]}
    >
      {overview ? (
        <Section title="Gestão do acervo">
          <DeskMenu section={section} />
        </Section>
      ) : (
        <DeskMenu section={section} />
      )}
      <div className="deskWorkspace">
        {section === "transfer" && <Transfer />}
        {section === "institutions" ? (
          <InstitutionDesk rows={listing?.items ?? []} />
        ) : (
          <Inventory />
        )}
        {overview && <Session username={session.admin.username} />}
      </div>
    </Page>
  );
}
