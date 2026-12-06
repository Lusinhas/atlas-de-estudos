export interface Setup {
  secret: string;
  uri: string;
}

export async function prepare(setup: Setup) {
  const url = URL.parse(setup.uri);
  if (
    url?.protocol !== "otpauth:" ||
    url.hostname !== "totp" ||
    url.username ||
    url.password ||
    !/^[A-Z2-7]{16,128}$/.test(setup.secret) ||
    url.searchParams.get("secret") !== setup.secret ||
    url.href.length > 2000
  ) {
    throw new Error("Não foi possível preparar a chave do aplicativo autenticador.");
  }

  const { renderSVG } = await import("uqr");
  return {
    ...setup,
    image: `data:image/svg+xml,${encodeURIComponent(renderSVG(url.href, { border: 4 }))}`,
  };
}

export function Provision({ setup }: { setup: Awaited<ReturnType<typeof prepare>> }) {
  return (
    <section className="totp-provision" aria-label="Vincular o autenticador">
      <div className="totp-key">
        <img
          src={setup.image}
          width={196}
          height={196}
          alt="Código QR para configurar este autenticador"
        />
      </div>
      <div className="totp-instructions">
        <p>Escaneie o código QR com seu aplicativo autenticador.</p>
        <a href={setup.uri}>Abrir no aplicativo autenticador</a>
        <details className="disclosure">
          <summary>Ver chave para digitação manual</summary>
          <div className="disclosure-content">
            <code>{setup.secret}</code>
          </div>
        </details>
      </div>
      <fieldset className="recovery-factor">
        <legend>Confirme o vínculo</legend>
        <Code />
      </fieldset>
    </section>
  );
}

export function Code() {
  return (
    <label>
      Código de seis dígitos
      <input
        type="text"
        name="code"
        inputMode="numeric"
        autoComplete="one-time-code"
        pattern="[0-9]{6}"
        minLength={6}
        maxLength={6}
        required
      />
    </label>
  );
}
