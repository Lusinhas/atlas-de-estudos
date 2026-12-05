import type { ContentBlock } from "@atlas/core";

export function tableReference(block: ContentBlock) {
  if (block.type !== "source" || !block.provider || !block.url) {
    return;
  }

  const address = /^https?:\/\/(.+)$/iu.exec(block.url)?.[1];
  const match = /^Disponível em:\s*(\S+)\.\s*(Acesso em:[\s\S]+)$/iu.exec(
    block.text ?? "",
  );

  if (!address || !match || match[1] !== address) {
    return;
  }

  return { url: block.url, name: block.provider, date: match[2] ?? "" };
}

export function TableReference({
  name,
  url,
  date,
}: {
  name: string;
  url: string;
  date: string;
}) {
  return (
    <p className="tableReference">
      <a href={url} target="_blank" rel="noreferrer">
        {name} ↗
      </a>
      <span>{date}</span>
    </p>
  );
}
