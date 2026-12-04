import { useLoaderData } from "react-router";
import { Page, Panel } from "@/ui";
import { EssayDraft } from "../draft";
import { DraftLink } from "../prompt/draft";
import { PromptSheets } from "../sheets";
import { activityKey, activityPath } from "./catalog";
import type { loader } from "./index";

export default function Activity() {
  const { title, description, blocks } = useLoaderData<typeof loader>();

  return (
    <Page
      title={title}
      art="section/proposal"
      description={description}
      back={["/redacoes", "Oficina de redação"]}
    >
      <section className="promptPacket" aria-labelledby="atividade-escrita">
        <header className="packetHead">
          <h2 id="atividade-escrita">Proposta de escrita</h2>
          <DraftLink />
        </header>
        <PromptSheets blocks={blocks} assets={[]} />
      </section>
      <section className="draftArea">
        <h2>Seu rascunho</h2>
        <Panel>
          <EssayDraft id={activityKey} title={title} href={activityPath} />
        </Panel>
      </section>
    </Page>
  );
}
