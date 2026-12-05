import { createRoot, hydrateRoot } from "react-dom/client";
import { BrowserRouter } from "react-router";
import { App } from "../router";
import { ClientCatalog } from "./catalog";

const container = document.getElementById("atlas");
if (!container) {
  throw new Error("Contêiner do Atlas ausente.");
}

const application = (
  <BrowserRouter>
    <ClientCatalog>
      <App />
    </ClientCatalog>
  </BrowserRouter>
);

if (container.hasChildNodes()) {
  hydrateRoot(container, application);
} else {
  createRoot(container).render(application);
}
