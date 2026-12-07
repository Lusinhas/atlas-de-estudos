const cdn = "https://cdn.jsdelivr.net/npm";
const plex = `${cdn}/@fontsource-variable/ibm-plex-sans@5.3.1`;
const pixel = `${cdn}/@fontsource-variable/pixelify-sans@5.3.0`;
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
    path: "fonts/pixel/normal.woff2",
    url: `${pixel}/files/pixelify-sans-latin-wght-normal.woff2`,
    hash: "4a5633a0c9c1b73abd133a56d3716c2d8df2ed03cb987346f72194aeb224f382",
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
    path: "fonts/pixel/OFL.txt",
    url: `${pixel}/LICENSE`,
    hash: "8ed5cd9e189e30dfdb0df2d5c2771556b50e9d502d899221328c3245caf8423c",
  },
  {
    path: "fonts/jersey/OFL.txt",
    url: `${jersey}/LICENSE`,
    hash: "73d891f0c6636c8251e35c38d7fd4412304dfc74efb0f3cc4bbefadff8dc0e8e",
  },
];
