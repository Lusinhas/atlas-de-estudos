use serde::Deserialize;

#[derive(Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct Settings {
    pub web_origin: Option<String>,
    pub origin: String,
    pub editor: String,
    pub password: String,
    pub question: String,
    pub student: Option<Student>,
    pub reset: Option<Reset>,
}

#[derive(Deserialize)]
pub struct Student {
    pub email: String,
    pub admin: String,
    pub publisher: String,
    pub expired: String,
    pub session: String,
    pub verification: String,
}

#[derive(Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct Reset {
    pub active: String,
    pub sibling: String,
    pub expired: String,
    pub totp_secret: String,
}
