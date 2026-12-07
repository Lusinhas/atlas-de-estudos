const cdn = "https://cdn.jsdelivr.net/npm";
const plex = `${cdn}/@fontsource-variable/ibm-plex-sans@5.3.1`;
const serif = `${cdn}/@fontsource/source-serif-4@5.3.0`;

export const fonts = [
  {
    path: "fonts/plex/normal.woff2",
    url: `${plex}/files/ibm-plex-sans-latin-wght-normal.woff2`,
    hash: "e2291e842cf5af167122a22881a740c7f2dda7716f1e8cd76680264f4a859470",
  },
  {
    path: "fonts/plex/italic.woff2",
    url: `${plex}/files/ibm-plex-sans-latin-wght-italic.woff2`,
    hash: "4363757d2695c7633f98472855849f7c30528eba869d7968ee35b58c87cf14c1",
  },
  {
    path: "fonts/serif/semibold.woff2",
    url: `${serif}/files/source-serif-4-latin-600-normal.woff2`,
    hash: "f2b7e1cf1d277b7608231868135648f8ad8e2b58d8e97ca088bee15dc357bee7",
  },
  {
    path: "fonts/plex/OFL.txt",
    url: `${plex}/LICENSE`,
    hash: "d0283623ef57e722fd0eb688a8041589670c608ab780cd3612d06ba6f153d3fd",
  },
  {
    path: "fonts/serif/OFL.txt",
    url: `${serif}/LICENSE`,
    hash: "18aabf190848725e2576eefb5c29ba06aac1029d02132252a7f312eac2e50cf3",
  },
];
