use serde::{Deserialize, Serialize};

pub(crate) const PING: &str = r#"{"type":"ping"}"#;
pub(crate) const PONG: &str = r#"{"type":"pong"}"#;
pub(crate) const PEER: &str = "x-notebook-peer";
pub(crate) const LIMIT: usize = 10;
pub(crate) const ENDED: u16 = 4001;

#[derive(Clone, Debug, Deserialize, PartialEq, Serialize)]
pub(crate) struct Peer {
    pub client: String,
    pub session: String,
    pub expires: u64,
}

#[derive(Debug, Deserialize, PartialEq, Serialize)]
pub(crate) struct Notice {
    pub cursor: String,
    pub origin: Option<String>,
}

#[derive(Debug, PartialEq)]
pub(crate) enum Delivery {
    Send,
    Skip,
    End,
}

#[derive(Debug, PartialEq)]
pub(crate) enum Answer {
    Pong,
    Ignore,
    End,
}

#[cfg(all(test, not(target_arch = "wasm32")))]
mod tests {
    use super::Peer;

    #[test]
    fn peers_survive_the_hibernation_attachment() {
        let original = Peer {
            client: "aba-1".into(),
            session: "sessao".into(),
            expires: 1_765_000_000_000,
        };
        let restored: Peer =
            serde_json::from_value(serde_json::to_value(&original).unwrap()).unwrap();

        assert_eq!(restored, original);
    }
}
