use worker::{
    DurableObject, Env, Request, Response, Result, State, WebSocket,
    WebSocketIncomingMessage, durable_object,
};

use super::control::{moment, now};
use super::message::{self, end};
use crate::models::notebook::{Answer, PING, PONG, Peer};
use worker::worker_sys::WebSocketRequestResponsePair;

#[durable_object]
pub struct NotebookRoom {
    pub(super) state: State,
}

impl DurableObject for NotebookRoom {
    fn new(state: State, _env: Env) -> Self {
        let pair = WebSocketRequestResponsePair::new(PING, PONG);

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
