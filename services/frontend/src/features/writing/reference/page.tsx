import { WritingFrame } from "~/features/writing/layout";
import type { Reference } from "~/features/writing/reader";
import { Banner, Meta } from "~/ui/practice";
import { Content } from "./content";

export function ReferencePage({ item }: { item: Reference }) {
  return (
    <WritingFrame label="Repertórios de redação" back="/redacoes/repertorios">
      <Banner
        eyebrow="Repertório"
        title={item.name}
        description={item.idea}
        art="references.png"
      >
        <Meta items={[item.author]} />
      </Banner>
      <Content item={item} standalone />
    </WritingFrame>
  );
}
