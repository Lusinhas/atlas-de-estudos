import assert from "node:assert/strict";
import { origin } from "../../index";

export interface Service {
  fetch(url: string, init?: RequestInit): Promise<Response>;
}

export class Document {
  heading = "";
  body = "";
  sheets: string[] = [];
  supports: string[] = [];
  tabs: string[] = [];
  links: string[] = [];
  styles: string[] = [];
  scripts: string[] = [];
  language = "";
  viewport = "";

  static async open(site: Service, path: string, status = 200) {
    const url = new URL(path, origin);
    const response = await site.fetch(url.href);
    assert.equal(response.status, status, path);
    assert.match(response.headers.get("Content-Type") ?? "", /text\/html/);
    const document = new Document();

    await document.read(response);
    assert.equal(document.language, "pt-BR", path);
    assert.match(document.viewport, /width=device-width/, path);

    return document;
  }

  private async read(response: Response) {
    const parser = new HTMLRewriter()
      .on("html", {
        element: (e) => {
          this.language = e.getAttribute("lang") ?? "";
        },
      })
      .on('meta[name="viewport"]', {
        element: (e) => {
          this.viewport = e.getAttribute("content") ?? "";
        },
      })
      .on("main h1", {
        text: (part) => {
          this.heading += part.text;
        },
      })
      .on("main", {
        text: (part) => {
          this.body += part.text;
        },
      })
      .on(".promptPacket article", this.textGroups(this.sheets))
      .on(".promptReading > figure", this.textGroups(this.supports))
      .on("a[href]", this.collect("href", this.links))
      .on(
        'header nav[aria-label="Seções de estudo"] a',
        this.collect("href", this.tabs),
      )
      .on('link[rel="modulepreload"]', this.collect("href", this.scripts))
      .on('link[rel="stylesheet"]', this.collect("href", this.styles));

    await parser.transform(response).text();
  }

  private textGroups(groups: string[]) {
    return {
      element() {
        groups.push("");
      },
      text(part: { text: string }) {
        groups[groups.length - 1] += part.text;
      },
    };
  }

  private collect(attribute: string, list: string[]) {
    return {
      element(element: { getAttribute(name: string): string | null }) {
        const value = element.getAttribute(attribute);

        if (value) {
          list.push(value);
        }
      },
    };
  }
}
