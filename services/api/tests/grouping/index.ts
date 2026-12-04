export const paragraph = (text: string) => ({ type: "paragraph", role: "body", text });
export const heading = (text: string, level = 4) => ({ type: "heading", level, text });
export const source = { type: "source", text: "M. Silva, 2016." };
export const subitems = {
  type: "subitems",
  items: [{ label: "a", blocks: [paragraph("explique o fenômeno.")] }],
};
