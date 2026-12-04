import { useState } from "react";
import { useLoaderData, useRevalidator, useSearchParams } from "react-router";

import { Page } from "@/ui";
import { Download, LocalCopies } from "../../pilots/offline";
import type { loader } from "./index";

export default function Offline() {
  const revalidator = useRevalidator();
  const { items, failed } = useLoaderData<typeof loader>();
  const [params] = useSearchParams();
  const [revision, update] = useState(0);
  const requested = params.get("aula");
  const selected = items.find((item) => item.id === requested)?.id;

  return (
    <Page
      title="Estudar sem rede"
      back={["/caderno", "Meu caderno"]}
      description="Leve uma aula, cinco questões e as resoluções para estudar sem conexão."
    >
      {requested && !selected && items.length > 0 && (
        <p role="status">
          Esta aula ainda não faz parte do acervo sem rede. Escolha uma das disponíveis.
        </p>
      )}
      <div className="offlineDesk">
        <LocalCopies revision={revision} />
        <Download
          items={items}
          failed={failed}
          retrying={revalidator.state === "loading"}
          retry={() => void revalidator.revalidate()}
          selected={selected}
          saved={() => update((value) => value + 1)}
        />
      </div>
    </Page>
  );
}
