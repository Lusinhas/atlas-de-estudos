export function Status() {
  return (
    <div className="status-line">
      <div className="wrap status-bar">
        <p className="status" aria-live="polite">
          <i className="status-led" aria-hidden="true" />
          <span className="status-online">Conectado</span>
          <span className="status-offline">
            Sem conexão · o caderno continua salvo neste aparelho
          </span>
        </p>
      </div>
    </div>
  );
}
