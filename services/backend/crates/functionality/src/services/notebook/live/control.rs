use serde_json::Value;
use worker::{
    Request, Response, Result, ScheduledTime, WebSocketPair, js_sys,
    wasm_bindgen::JsValue,
};

use super::message::{self, busy, end};
use super::room::NotebookRoom;
use crate::models::notebook::{Delivery, LIMIT, Notice, PEER, Peer};

impl NotebookRoom {
    pub(super) async fn admit(&self, req: &Request) -> Result<Response> {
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

    pub(super) fn notify(&self, body: &str) -> Result<Response> {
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

    pub(super) fn close(&self, body: &str) -> Result<Response> {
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

pub(super) fn moment(at: u64) -> ScheduledTime {
    ScheduledTime::new(js_sys::Date::new(&JsValue::from_f64(at as f64)))
}

pub(super) fn now() -> u64 {
    worker::Date::now().as_millis()
}
