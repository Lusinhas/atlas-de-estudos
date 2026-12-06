const cdn = "https://cdn.jsdelivr.net/npm/@fontsource-variable";
const instrument = `${cdn}/instrument-sans@5.3.1`;
const bricolage = `${cdn}/bricolage-grotesque@5.3.0`;

export const fonts = [
  {
    path: "fonts/instrument/normal.woff2",
    url: `${instrument}/files/instrument-sans-latin-wght-normal.woff2`,
    hash: "2ee17598a98d8a59e4df8152d015bec9ab8e4d5672cc0ab42bef806b568e3971",
  },
  {
    path: "fonts/instrument/italic.woff2",
    url: `${instrument}/files/instrument-sans-latin-wght-italic.woff2`,
    hash: "77210cdde0281b5ecb0d592e063a98656f1bc36993a3b98f506eb91ff4a433a5",
  },
  {
    path: "fonts/incisa/latin.woff2",
    url: `${bricolage}/files/bricolage-grotesque-latin-standard-normal.woff2`,
    hash: "a756882d8a7802ebd4663b4544a62ebedafc7227c1c159ab95eea61393af3f8e",
  },
  {
    path: "fonts/instrument/OFL.txt",
    url: `${instrument}/LICENSE`,
    hash: "c27a3c53c3beed7f5c26853afa15991478ff7145d3754a36b0382f84e10c0d03",
  },
  {
    path: "fonts/incisa/OFL.txt",
    url: `${bricolage}/LICENSE`,
    hash: "923f4ddf0fd39f9b7794ab0df7332f3d95dc43e8ad7ec2289d6d9e8491177f51",
  },
];
