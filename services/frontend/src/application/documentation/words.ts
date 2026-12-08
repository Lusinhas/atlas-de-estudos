const labels = new Map<string, string>(
  Object.entries({
    Servers: "Servidores",
    Schemas: "Esquemas",
    Parameters: "Parâmetros",
    "No parameters": "Sem parâmetros",
    Name: "Nome",
    Description: "Descrição",
    Responses: "Respostas",
    Code: "Código",
    Links: "Vínculos",
    "No links": "Sem vínculos",
    Type: "Tipo",
    "Media type": "Tipo de mídia",
    "Media Type": "Tipo de mídia",
    Controls: "Define o cabeçalho",
    "header.": "",
    "Example Value": "Exemplo",
    Example: "Exemplo",
    Examples: "Exemplos",
    Schema: "Esquema",
    "Expand all": "Abrir tudo",
    "Collapse all": "Fechar tudo",
    "Headers:": "Cabeçalhos:",
    "Request body": "Corpo da requisição",
    "Response content type": "Tipo do conteúdo da resposta",
    "Default value": "Valor padrão",
    "Available values": "Valores possíveis",
    "Copy to clipboard": "Copiar",
    Download: "Baixar",
    "Loading...": "Carregando…",
    "Failed to load API definition.": "Não foi possível carregar a definição da API.",
    "No operations defined in spec!": "A especificação não define operações.",
    "Filter by tag or path": "Filtrar por tag ou caminho",
    "Expand operation": "Abrir grupo",
    "Collapse operation": "Fechar grupo",
    "Copy path to clipboard": "Copiar o caminho",
  }),
);
const attributes = ["placeholder", "title", "aria-label"];

export function translateViewer(root: HTMLElement) {
  const observer = new MutationObserver((records) => {
    for (const record of records) {
      if (record.type === "childList") {
        record.addedNodes.forEach(translateNode);
      } else if (record.target instanceof Text) {
        translateText(record.target);
      } else if (record.target instanceof Element) {
        translateAttributes(record.target);
      }
    }
  });

  translateNode(root);
  observer.observe(root, {
    subtree: true,
    childList: true,
    characterData: true,
    attributes: true,
    attributeFilter: attributes,
  });
}

function translateNode(node: Node) {
  if (node instanceof Text) {
    translateText(node);
    return;
  }

  if (!(node instanceof Element)) {
    return;
  }

  for (const element of [node, ...node.querySelectorAll("*")]) {
    translateAttributes(element);
  }

  const walker = document.createTreeWalker(node, NodeFilter.SHOW_TEXT);

  while (walker.nextNode()) {
    translateText(walker.currentNode as Text);
  }
}

function translateText(text: Text) {
  const value = text.nodeValue ?? "";
  const label = labels.get(value.trim());

  if (label === undefined || !value.trim() || label === value.trim()) {
    return;
  }

  text.nodeValue = label ? value.replace(value.trim(), label) : "";
}

function translateAttributes(element: Element) {
  for (const name of attributes) {
    const label = labels.get(element.getAttribute(name) ?? "");

    if (label && label !== element.getAttribute(name)) {
      element.setAttribute(name, label);
    }
  }
}
