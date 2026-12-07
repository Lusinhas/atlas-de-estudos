const cdn = "https://cdn.jsdelivr.net/npm";
const plex = `${cdn}/@fontsource-variable/ibm-plex-sans@5.3.1`;
const instrument = `${cdn}/@fontsource-variable/instrument-sans@5.3.0`;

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
    path: "fonts/instrument/normal.woff2",
    url: `${instrument}/files/instrument-sans-latin-wght-normal.woff2`,
    hash: "2ee17598a98d8a59e4df8152d015bec9ab8e4d5672cc0ab42bef806b568e3971",
  },
  {
    path: "fonts/plex/OFL.txt",
    url: `${plex}/LICENSE`,
    hash: "d0283623ef57e722fd0eb688a8041589670c608ab780cd3612d06ba6f153d3fd",
  },
  {
    path: "fonts/instrument/OFL.txt",
    url: `${instrument}/LICENSE`,
    hash: "c27a3c53c3beed7f5c26853afa15991478ff7145d3754a36b0382f84e10c0d03",
  },
];
