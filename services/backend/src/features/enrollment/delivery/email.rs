use worker::{Env, SendEmail, SendEmailBuilder};

use crate::transport::response::{Failure, Result};

use super::settings;

pub(in super::super) struct Sender {
    address: String,
    origin: String,
    binding: SendEmail,
}

pub(in super::super) fn configured(env: &Env) -> Result<()> {
    sender(env).map(drop)
}

pub(in super::super) fn sender(env: &Env) -> Result<Sender> {
    let sender = env.var("STUDENT_EMAIL_FROM").map_err(|_| unavailable())?;
    let raw = env.var("WEB_ORIGIN").map_err(|_| unavailable())?;
    let (address, origin) = settings::validate(&sender.to_string(), &raw.to_string())
        .ok_or_else(unavailable)?;
    let binding = env.send_email("STUDENT_EMAIL").map_err(|_| unavailable())?;

    Ok(Sender {
        address,
        origin,
        binding,
    })
}

impl Sender {
    pub(super) async fn deliver(
        &self,
        to: &str,
        token: &str,
        site: &str,
    ) -> Result<()> {
        let text = format!(
            concat!(
                "Confirme seu endereço em {}/?conta=verificar#{}\n\n",
                "O link expira em 30 minutos e pode ser usado uma vez."
            ),
            self.origin, token,
        );
        let subject = format!("{site}: confirme seu e-mail");

        self.send(to, &subject, &text).await
    }

    pub(in super::super) async fn reset(
        &self,
        to: &str,
        token: &str,
        site: &str,
    ) -> Result<()> {
        let text = format!(
            concat!(
                "Redefina sua senha em {}/?conta=redefinir#{}\n\n",
                "O link expira em 15 minutos e pode ser usado uma vez."
            ),
            self.origin, token,
        );
        let subject = format!("{site}: redefina sua senha");

        self.send(to, &subject, &text).await
    }

    async fn send(&self, to: &str, subject: &str, text: &str) -> Result<()> {
        let message = SendEmailBuilder::builder(&self.address, to, subject)
            .text(text)
            .build();

        self.binding
            .send_with_builder(&message)
            .await
            .map_err(|_| unavailable())?;

        Ok(())
    }
}

fn unavailable() -> Failure {
    Failure(
        503,
        "EMAIL_UNAVAILABLE",
        "A entrega de e-mail não está configurada.",
    )
}
