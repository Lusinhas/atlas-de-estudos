import { type Browser, expect } from "@playwright/test";
import { observeAction } from "~/appearance/movement";
import { newControlledPage } from "./target";

export async function capture(
  browser: Browser,
  channel: number,
  viewport: { width: number; height: number } | null,
  inPlace = false,
) {
  const origin = "http://127.0.0.1:19049";
  const context = await browser.newContext({
    viewport: viewport ?? { width: 400, height: 300 },
  });
  try {
    const page = await newControlledPage(context);
    await page.route(`${origin}/**`, (route) =>
      route.fulfill({
        contentType: "text/html",
        body:
          new URL(route.request().url()).pathname === "/"
            ? inPlace
              ? inPlaceContent(channel)
              : content(channel)
            : "<main>Destino</main>",
      }),
    );
    await page.goto(origin);
    const trace = await observeAction(
      page,
      () => page.getByRole("link").click({ force: true, noWaitAfter: true }),
      true,
      true,
    );
    await expect(page).toHaveURL(`${origin}/destino`);
    return trace;
  } finally {
    await context.close();
  }
}

function content(channel: number) {
  return `
    <a href="/destino">Ir</a>
    <canvas width="1" height="1" style="position:absolute;left:20px;top:30px"></canvas>
    <script>
      const paint = document.querySelector("canvas").getContext("2d");
      paint.fillStyle = "white";
      paint.fillRect(0, 0, 1, 1);
      document.querySelector("a").onclick = () => {
        setTimeout(() => {
          paint.fillStyle = "rgb(${255 - channel}, 255, 255)";
          paint.fillRect(0, 0, 1, 1);
        }, 48);
        setTimeout(() => {
          paint.fillStyle = "white";
          paint.fillRect(0, 0, 1, 1);
        }, 120);
      };
    </script>`;
}

function inPlaceContent(channel: number) {
  return `
    <style>
      main[aria-busy="true"]::before {
        content: "";
        position: fixed;
        inset: 0 auto auto 0;
        width: 1px;
        height: 1px;
        background: var(--bar, #a6ddff);
      }
    </style>
    <main><a href="/destino">Ir</a></main>
    <script>
      const main = document.querySelector("main");
      document.querySelector("a").onclick = async event => {
        event.preventDefault();
        await fetch("/destino.data").then(response => response.text());
        main.setAttribute("aria-busy", "true");
        main.textContent = "Destino";
        history.pushState({}, "", "/destino");
        setTimeout(() => main.style.setProperty("--bar", "rgb(${166 - channel},221,255)"), 24);
        setTimeout(() => main.removeAttribute("aria-busy"), 48);
      };
    </script>`;
}
