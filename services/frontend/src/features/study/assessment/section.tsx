import { Section } from "../../../ui/styles";
import { entries, segment, text, useResource } from "../data";
import { Status } from "../ui";
import { Practice } from "./practice";

export function Assessment({ lesson }: { lesson: string }) {
  const endpoint = lesson ? `/assessments/${segment(lesson)}` : "";
  const source = useResource(endpoint);
  const version = text(source.data?.version);
  const items = entries(source.data?.items);

  if (source.error && source.status !== 404) {
    return (
      <Section title="Aferição da aula">
        <Status source={source} />
      </Section>
    );
  }

  return version && items.length ? (
    <Section title="Aferição da aula">
      <Practice key={version} endpoint={endpoint} version={version} items={items} />
    </Section>
  ) : null;
}
