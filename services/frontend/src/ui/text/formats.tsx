import rehypeKatex from "rehype-katex";
import remarkGfm from "remark-gfm";
import remarkMath from "remark-math";
import { inline } from "~/ui/content/inline";
import Markdown, { type Props } from "./markdown";

export { Markdown };

const notation = {
  remarkPlugins: [remarkGfm, remarkMath],
  rehypePlugins: [inline, rehypeKatex],
};

export function Formula(props: Props) {
  return <Markdown {...props} {...notation} />;
}
