const cdn = "https://cdn.jsdelivr.net/npm/@fontsource-variable";
const inter = `${cdn}/inter@5.3.0`;
const bricolage = `${cdn}/bricolage-grotesque@5.3.0`;
const history = "https://raw.githubusercontent.com/Lusinhas/atlas-de-estudos";
const incisa = "994e424624109bc4118f71b018407fb89046b116";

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
    url: `${history}/${incisa}/services/web/public/fonts/incisa/latin.woff2`,
    hash: "7f78b1474cf4b06117b0904e17cd2beee54850f724bc565a4a57dc6aa4e9917f",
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
