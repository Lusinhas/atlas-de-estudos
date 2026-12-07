const cdn = "https://cdn.jsdelivr.net/npm";
const plex = `${cdn}/@fontsource-variable/ibm-plex-sans@5.3.1`;
const mono = `${cdn}/@fontsource/ibm-plex-mono@5.3.2`;
const jersey = `${cdn}/@fontsource/jersey-15@5.3.1`;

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
    path: "fonts/mono/regular.woff2",
    url: `${mono}/files/ibm-plex-mono-latin-400-normal.woff2`,
    hash: "7ced53420784c93cecccb7c27237594f0e41e5a7990581565f0aef8eda9e9d2f",
  },
  {
    path: "fonts/mono/medium.woff2",
    url: `${mono}/files/ibm-plex-mono-latin-500-normal.woff2`,
    hash: "6e618344335cc436ffd25deba4f4cb5a60ca6c3a4832e67f236ca43922f74eea",
  },
  {
    path: "fonts/jersey/regular.woff2",
    url: `${jersey}/files/jersey-15-latin-400-normal.woff2`,
    hash: "244065acc0429b77f9eb21b4f79ccb5547a8eec944ae1c07d4901f1e9ccd8f3b",
  },
  {
    path: "fonts/plex/OFL.txt",
    url: `${plex}/LICENSE`,
    hash: "d0283623ef57e722fd0eb688a8041589670c608ab780cd3612d06ba6f153d3fd",
  },
  {
    path: "fonts/mono/OFL.txt",
    url: `${mono}/LICENSE`,
    hash: "23b0a9d0c6d3f140a0b77e483c5cfa6bba574325ef5cb189ed9f2fec4884533f",
  },
  {
    path: "fonts/jersey/OFL.txt",
    url: `${jersey}/LICENSE`,
    hash: "73d891f0c6636c8251e35c38d7fd4412304dfc74efb0f3cc4bbefadff8dc0e8e",
  },
];
