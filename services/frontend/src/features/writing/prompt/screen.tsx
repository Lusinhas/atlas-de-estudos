import { Navigate, useLoaderData, useLocation, useParams } from "react-router";

import { route } from "@/application/data";
import { AdminLink, Page, Panel } from "@/ui";
import { Workshop, workshopModel } from "../../pilots/workshop";
import { EssayDraft } from "../draft";
import type { loader } from "./index";
import { Packet } from "./packet";

export default function Prompt() {
  const { essay, assets } = useLoaderData<typeof loader>();
  const { slug } = useParams();
  const { search, hash } = useLocation();
  const pathname = route("redacoes", essay.id);

  if (slug !== essay.id) {
    return <Navigate replace to={{ pathname, search, hash }} />;
  }

  const model = workshopModel(essay.slug);
  const reference = [essay.institution?.shortName, essay.year]
    .filter(Boolean)
    .join(" · ");

  return (
    <Page
      title={essay.title}
      art="section/proposal"
      cover={essay.cover}
      description={reference}
      back={["/redacoes", "Oficina de redação"]}
      action={<AdminLink section="essays" id={essay.id} />}
    >
      <Packet essay={essay} assets={assets} />
      <section className="draftArea">
        <h2>Seu rascunho</h2>
        <Panel>
          <EssayDraft
            key={essay.id}
            id={essay.slug}
            title={essay.title}
            href={pathname}
          />
        </Panel>
      </section>
      {model && (
        <Workshop
          key={essay.id}
          id={essay.id}
          href={pathname}
          title={essay.title}
          model={model}
        />
      )}
    </Page>
  );
}
