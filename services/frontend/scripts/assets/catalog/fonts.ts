const cdn = "https://cdn.jsdelivr.net/npm";
const jakarta = `${cdn}/@fontsource-variable/plus-jakarta-sans@5.3.1`;
const instrument = `${cdn}/@fontsource-variable/instrument-sans@5.3.0`;
const schibsted = `${cdn}/@fontsource-variable/schibsted-grotesk@5.2.6`;

export const fonts = [
  {
    path: "fonts/jakarta/normal.woff2",
    url: `${jakarta}/files/plus-jakarta-sans-latin-wght-normal.woff2`,
    hash: "153fc85b70298beeb1d61a5f723331649e7f23bb77302a66e61cb3e2fbdb5e79",
  },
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
    path: "fonts/jakarta/OFL.txt",
    url: `${jakarta}/LICENSE`,
    hash: "e07fd1167c2aaaa6fb965dd66e1e73b13c9c95b76b2d648b6e938780f30b37af",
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
