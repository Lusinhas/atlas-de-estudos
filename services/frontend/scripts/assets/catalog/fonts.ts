const cdn = "https://cdn.jsdelivr.net/npm";
const instrument = `${cdn}/@fontsource-variable/instrument-sans@5.3.0`;
const schibsted = `${cdn}/@fontsource-variable/schibsted-grotesk@5.2.6`;

export const fonts = [
  {
    path: "fonts/instrument/normal.woff2",
    url: `${instrument}/files/instrument-sans-latin-wght-normal.woff2`,
    hash: "2ee17598a98d8a59e4df8152d015bec9ab8e4d5672cc0ab42bef806b568e3971",
  },
  {
    path: "fonts/schibsted/normal.woff2",
    url: `${schibsted}/files/schibsted-grotesk-latin-wght-normal.woff2`,
    hash: "4350c67ec3ddb6bcfa5c1b153133453793933113716040fe0172087bf0848f15",
  },
  {
    path: "fonts/instrument/OFL.txt",
    url: `${instrument}/LICENSE`,
    hash: "c27a3c53c3beed7f5c26853afa15991478ff7145d3754a36b0382f84e10c0d03",
  },
  {
    path: "fonts/schibsted/OFL.txt",
    url: `${schibsted}/LICENSE`,
    hash: "18aabf190848725e2576eefb5c29ba06aac1029d02132252a7f312eac2e50cf3",
  },
];
