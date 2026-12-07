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
        <button type="button" className="motion-toggle" data-motion-toggle="">
          <i className="motion-glyph" aria-hidden="true" />
          <span className="motion-pause">Pausar animações</span>
          <span className="motion-resume">Retomar animações</span>
        </button>
      </div>
    </div>
  );
}
