import type { EssayDetailDto } from "@atlas/core";
import { attachment } from "@/application/data";
import { Icon } from "@/ui";
import { Booklet } from "../booklet";
import "@/ui/theme/booklet";
import { PromptSheets } from "../sheets";
import { DraftLink } from "./draft";

export { PromptSheets };

export function Packet({ essay, assets }: EssayDetailDto) {
  const original = attachment(essay.sourceUrl);
  const board = essay.institution?.slug;
  const Reading = board === "ime" || board === "ita" ? Booklet : PromptSheets;

  return (
    <section className="promptPacket" aria-labelledby="writing-proposal">
      <header className="packetHead">
        <h2 id="writing-proposal">Proposta de escrita</h2>
        <DraftLink />
      </header>
      <Reading blocks={essay.context} assets={assets} />
      {original && (
        <a className="button light" href={original} target="_blank" rel="noreferrer">
          <Icon name="exam" size={17} />
          Abrir proposta original
        </a>
      )}
    </section>
  );
}
