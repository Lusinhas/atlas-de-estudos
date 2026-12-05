const cdn = "https://cdn.jsdelivr.net/npm/@fontsource-variable";
const inter = `${cdn}/inter@5.3.0`;
const bricolage = `${cdn}/bricolage-grotesque@5.3.0`;

export const fonts = [
  {
    path: "fonts/inter/normal.woff2",
    url: `${inter}/files/inter-latin-wght-normal.woff2`,
    hash: "3100e775e8616cd2611beecfa23a4263d7037586789b43f035236a2e6fbd4c62",
  },
  {
    path: "fonts/inter/italic.woff2",
    url: `${inter}/files/inter-latin-wght-italic.woff2`,
    hash: "7291b5970da2237441273c03b424a504b70b18f09791473fab99687dcc314720",
  },
  {
    path: "fonts/incisa/latin.woff2",
    url: `${bricolage}/files/bricolage-grotesque-latin-standard-normal.woff2`,
    hash: "a756882d8a7802ebd4663b4544a62ebedafc7227c1c159ab95eea61393af3f8e",
  },
  {
    path: "fonts/inter/OFL.txt",
    url: `${inter}/LICENSE`,
    hash: "3b0a5fca3d17942cde889069889dedbbbd075e9b599968c82a95f4d944e9b345",
  },
  {
    path: "fonts/incisa/OFL.txt",
    url: `${bricolage}/LICENSE`,
    hash: "923f4ddf0fd39f9b7794ab0df7332f3d95dc43e8ad7ec2289d6d9e8491177f51",
  },
];
