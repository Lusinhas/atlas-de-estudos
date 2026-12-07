import { Missing } from "~/ui/common";
import { origin, view } from "./views";

export function Page({ url, data }: { url: string; data: unknown }) {
  const current = new URL(url, "https://atlas.invalid");
  const status = failure(data);

  if (status || !data || typeof data !== "object") {
    const [label, href] = origin(current);

    return <Missing status={status} url={current} section={{ label, href }} />;
  }

  const { name, content } = view(current, data);
  const area = current.pathname.startsWith("/treinos") ? "training" : "study";

  return (
    <div className="wrap page st-study" data-view={name} data-area={area}>
      {content}
    </div>
  );
}

function failure(data: unknown) {
  if (!data || typeof data !== "object" || "error" in data) {
    return 503;
  }

  return "status" in data ? Number(data.status) || 503 : 0;
}
