const zip = [
  "UEsDBBQAAAAIAOuGgV3eSpl5UAAAAGEAAAANAAAAbWFuaWZlc3QuanNvbi3JMQqAMAxG4bv8c1Vc",
  "u3uQUFOp1kSa4FK8uyCO73sdWdtJjgjySjZclA7aGAE3NysqiHNAZTOVZS1uX+dS2RD7PwwRScVZ",
  "fPpl3E0Fz/MCUEsDBBQAAAAIAOuGgV17b4jotgAAAF0BAAAUAAAAY29udGVudC9sZXNzb25zLmpz",
  "b27NzrFtwzAQRuFVjL9mQTI8i1KfKiMYLo7kJRYgiMKJBiIYniITZIBMocUCu8sGaV/x8J1uWOtV",
  "s7zJhgFV09h4hUGS96qCAVJs76h4G8SnFxtiDD7HzqXgjpb6LnLIRyq9IybHpbPkO5uCJ0tCMQQY",
  "5Do3mRuG0w1tWx7XhZU/lJcLDLROj5Rq2WDQ5LNhwP71pBxk2n+WNmbG/Xw3f7XKa77Ol/oPuK9r",
  "U5n4kMZ5/9bxqT3/AlBLAQIUAxQAAAAIAOuGgV3eSpl5UAAAAGEAAAANAAAAAAAAAAAAAACAAQAA",
  "AABtYW5pZmVzdC5qc29uUEsBAhQDFAAAAAgA64aBXXtviOi2AAAAXQEAABQAAAAAAAAAAAAAAIAB",
  "ewAAAGNvbnRlbnQvbGVzc29ucy5qc29uUEsFBgAAAAACAAIAfQAAAGMBAAAAAA==",
].join("");

export function archive() {
  const bytes = Uint8Array.from(atob(zip), (char) => char.charCodeAt(0));
  const data = new FormData();
  data.set("file", new Blob([bytes]), "aulas.zip");

  return data;
}
