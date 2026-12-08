use serde_json::{Value, json};
use worker::{
    DurableObject, Env, Request, Response, Result, ScheduledTime, State, WebSocket,
    WebSocketIncomingMessage, WebSocketPair, durable_object, js_sys,
    wasm_bindgen::JsValue,
};

use super::message;
use crate::models::notebook::{
    Answer, Delivery, ENDED, LIMIT, Notice, PEER, PING, PONG, Peer,
};

#[durable_object]
pub struct NotebookRoom {
    state: State,
}

impl DurableObject for NotebookRoom {
    fn new(state: State, _env: Env) -> Self {
        let pair = worker::worker_sys::WebSocketRequestResponsePair::new(PING, PONG);

        if let Ok(pair) = pair {
            state.set_websocket_auto_response(&pair);
        }

        Self { state }
    }

    async fn fetch(&self, mut req: Request) -> Result<Response> {
        match req.path().as_str() {
            "/connect" => self.admit(&req).await,
            "/notify" => self.notify(&req.text().await?),
            "/close" => self.close(&req.text().await?),
            _ => Response::error("Not Found", 404),
        }
    }

    async fn websocket_message(
        &self,
        ws: WebSocket,
        message: WebSocketIncomingMessage,
    ) -> Result<()> {
        let peer = ws.deserialize_attachment::<Peer>().ok().flatten();
        let text = match &message {
            WebSocketIncomingMessage::String(text) => Some(text.as_str()),
            WebSocketIncomingMessage::Binary(_) => None,
        };

        match message::answer(peer.as_ref(), text, now()) {
            Answer::Pong => ws.send_with_str(PONG),
            Answer::Ignore => Ok(()),
            Answer::End => end(&ws),
        }
    }

    async fn websocket_close(
        &self,
        ws: WebSocket,
        _code: usize,
        _reason: String,
        _clean: bool,
    ) -> Result<()> {
        let _ = ws.close(Some(1000), Some("closed"));

        Ok(())
    }

    async fn websocket_error(
        &self,
        ws: WebSocket,
        _error: worker::Error,
    ) -> Result<()> {
        let _ = ws.close(Some(1011), Some("error"));

        Ok(())
    }

    async fn alarm(&self) -> Result<Response> {
        let now = now();
        let mut next: Option<u64> = None;

        for ws in self.state.get_websockets() {
            match ws.deserialize_attachment::<Peer>().ok().flatten() {
                Some(peer) if peer.expires > now => {
                    next = Some(next.map_or(peer.expires, |at| at.min(peer.expires)));
                }
                _ => end(&ws)?,
            }
        }

        if let Some(at) = next {
            self.state.storage().set_alarm(moment(at)).await?;
        }

        Response::empty()
    }
}

impl NotebookRoom {
    async fn admit(&self, req: &Request) -> Result<Response> {
        let peer: Peer = req
            .headers()
            .get(PEER)?
            .and_then(|raw| serde_json::from_str(&raw).ok())
            .ok_or_else(|| worker::Error::from("invalid peer"))?;

        if self.state.get_websockets().len() >= LIMIT {
            return busy();
        }

        let pair = WebSocketPair::new()?;
        self.state
            .accept_websocket_with_tags(&pair.server, &[peer.session.as_str()]);
        pair.server.serialize_attachment(&peer)?;
        self.schedule(peer.expires).await?;

        Response::from_websocket(pair.client)
    }

    fn notify(&self, body: &str) -> Result<Response> {
        let notice: Notice = serde_json::from_str(body)?;
        let text = message::changed(&notice);
        let now = now();

        for ws in self.state.get_websockets() {
            let peer = ws.deserialize_attachment::<Peer>().ok().flatten();

            match message::delivery(peer.as_ref(), notice.origin.as_deref(), now) {
                Delivery::Send => {
                    let _ = ws.send_with_str(&text);
                }
                Delivery::Skip => {}
                Delivery::End => end(&ws)?,
            }
        }

        Response::empty()
    }

    fn close(&self, body: &str) -> Result<Response> {
        let request: Value = serde_json::from_str(body)?;

        if let Some(session) = request["session"].as_str() {
            for ws in self.state.get_websockets_with_tag(session) {
                end(&ws)?;
            }

            return Response::empty();
        }

        let keep = request["except"].as_str();

        for ws in self.state.get_websockets() {
            let peer = ws.deserialize_attachment::<Peer>().ok().flatten();

            if message::revoked(peer.as_ref(), keep) {
                end(&ws)?;
            }
        }

        Response::empty()
    }

    async fn schedule(&self, expires: u64) -> Result<()> {
        let storage = self.state.storage();
        let current = storage.get_alarm().await?;

        if current.is_none_or(|at| u64::try_from(at).unwrap_or(0) > expires) {
            storage.set_alarm(moment(expires)).await?;
        }

        Ok(())
    }
}

fn end(ws: &WebSocket) -> Result<()> {
    let _ = ws.close(Some(ENDED), Some("session"));

    Ok(())
}

fn busy() -> Result<Response> {
    let body = json!({
        "error": {
            "code": "LIVE_LIMIT",
            "message": "Feche outras abas para receber atualizações em tempo real."
        }
    });

    Ok(Response::from_json(&body)?.with_status(429))
}

fn moment(at: u64) -> ScheduledTime {
    ScheduledTime::new(js_sys::Date::new(&JsValue::from_f64(at as f64)))
}

fn now() -> u64 {
    worker::Date::now().as_millis()
}
