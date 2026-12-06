import type { installation } from "./options";

export function plan(site: ReturnType<typeof installation>, host: string) {
  return `Em Alerts > Monitors, crie dois monitores Threshold e associe o destino
${site.name}.
Em cada um, use Custom SQL com intervalo Manual e valide o sinal na prévia antes de
salvar. Cada consulta devolve somente a contagem numérica value. O alerta pode incluir
metadados do monitor e do estado, sem linhas individuais dos pedidos.
O painel lista os datasets autorizados pelo plano e pelas permissões da conta.

Respostas HTTP 5xx em ${host}
SELECT COUNT(*) AS value
FROM events.httpRequests
WHERE accountTag = '${site.account}'
  AND clientRequestHttpHost = '${host}'
  AND edgeResponseStatus BETWEEN 500 AND 599
  AND timestamp >= NOW() - INTERVAL '5' MINUTE

Use limiar > 0 em cinco minutos e execução a cada cinco minutos se disponível.
Confirme na prévia que há tráfego desse hostname no dataset, inclusive para workers.dev.
Esse sinal registra respostas de erro recebidas na borda. Ausência de tráfego exige
uma verificação externa de disponibilidade.

Erros registrados pela aplicação nos Workers ${site.frontend} e ${site.backend}
SELECT COUNT(*) AS value
FROM logs.workersLogs
WHERE accountTag = '${site.account}'
  AND scriptName IN ('${site.frontend}', '${site.backend}')
  AND (
    attributes['category'] = 'api' OR attributes['category'] = 'maintenance'
    OR attributes['category'] = 'health'
    OR attributes['category'] = 'api_binding' OR attributes['category'] = 'asset_binding'
    OR attributes['category'] = 'ssr_data' OR attributes['category'] = 'ssr_render'
  )
  AND timestamp >= NOW() - INTERVAL '15' MINUTE

Use limiar > 0, janela de 15 minutos e execução a cada 15 minutos.
Ative ATLAS_MONITORING=1 e a retenção de Workers Logs. O Atlas registra os eventos
como console.error com category e status, inclusive nas falhas tratadas e de
manutenção.
No Dataset Discovery, consulte logs.workersLogs com include_columns=true e
include_attributes=true. Confirme timestamp, accountTag e scriptName e use a chave
exata descoberta para category. Em contas com outra representação, use o construtor
visual, escolha COUNT de Workers Logs, filtre pelos dois scripts e pelas categorias
acima e confira um evento de erro já registrado na prévia. Se o dataset ou o atributo
não estiver disponível, verifique a retenção, o plano e as permissões da conta. A
amostragem pode omitir eventos.

Para ambos, ajuste os lembretes em Repeat notification interval. Trate
ALERT_STATE_EVENT_START como abertura e ALERT_STATE_EVENT_END como encerramento quando
enviados pelo monitor. Valide a recuperação com o histórico em Alerts e no receptor.
Sem um evento END, confirme manualmente a normalização na prévia e no histórico. A
ausência de notificações não confirma recuperação.`;
}
