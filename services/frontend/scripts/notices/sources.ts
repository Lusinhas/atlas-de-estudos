const raw = "https://raw.githubusercontent.com";
const remark = "sha256-y5kiYvNhpTWeZ3HCh0DTPHBB4VMyroU3+uQFOJklkak=";

export const feather = {
  url: `${raw}/feathericons/feather/1b002399e8758fb2bccea4d07312dc9e0f43dcb8/LICENSE`,
  integrity: "sha256-MIAo6T/PhJclI8325hb3MWhUa0lTiV9RbQEofxb+e+4=",
};

const revisions = new Map([
  ["rehype-katex@7.0.1", "88a9497e1ede93b958237c85edbf5651faeca7af"],
  ["remark-math@6.0.0", "d5d0660b150810a535bbb07eac6cc96a4510aa24"],
]);

export function upstreamLicense(label: string) {
  const commit = revisions.get(label);

  if (commit) {
    return { url: `${raw}/remarkjs/remark-math/${commit}/license`, integrity: remark };
  }
}
