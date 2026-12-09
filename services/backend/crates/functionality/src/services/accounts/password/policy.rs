use unicode_normalization::UnicodeNormalization;

use atlas_interface::response::{Failure, Result};

pub(crate) const MAX_BYTES: usize = 512;

const COMMON: &str = concat!(
    "admin administrator administrador atlas bemvindo changeme ",
    "corinthians deusefiel deuséfiel flamengo iloveyou letmein master ",
    "minhasenha password passwordpassword qwerty qwertyuiop ",
    "secret segredo senha senhaforte superman welcome",
);

const SEQUENCES: &[&[u8]] = &[
    b"0123456789",
    b"abcdefghijklmnopqrstuvwxyz",
    b"qwertyuiop",
    b"asdfghjkl",
    b"zxcvbnm",
    b"qwertyuiopasdfghjklzxcvbnm",
    b"qazwsxedcrfvtgbyhnujmikolp",
];

pub(crate) fn check(password: &str, identifier: &str) -> Result<()> {
    if password.len() > MAX_BYTES || password.trim().chars().count() < 15 {
        return Err(rejected());
    }

    let normalized = normalize(password);
    let password = normalized.trim();
    let account = normalize(identifier);
    let local_part = account.split_once('@').map(|(local, _)| local);
    let stem: String = password.chars().filter(|c| c.is_alphabetic()).collect();

    let bare = password.trim_matches(|ch: char| ch.is_ascii_punctuation());

    if password == account
        || local_part == Some(password)
        || COMMON.split_ascii_whitespace().any(|word| word == stem)
        || repeated(password)
        || repeated(bare)
        || sequential(bare)
    {
        return Err(rejected());
    }

    Ok(())
}

fn normalize(value: &str) -> String {
    value.nfkc().flat_map(char::to_lowercase).collect()
}

fn repeated(password: &str) -> bool {
    let characters: Vec<char> = password.chars().collect();
    let size = characters.len();

    (1..=size / 2).any(|period| {
        (period <= 4 || size.is_multiple_of(period))
            && characters
                .iter()
                .enumerate()
                .all(|(index, ch)| *ch == characters[index % period])
    })
}

fn sequential(password: &str) -> bool {
    let compact: String = password
        .chars()
        .filter(|ch| !ch.is_ascii_punctuation() && !ch.is_whitespace())
        .collect();
    let bytes = compact.as_bytes();

    if bytes.len() < 8 || !bytes.is_ascii() {
        return false;
    }

    SEQUENCES.iter().any(|sequence| {
        let Some(start) = sequence.iter().position(|&ch| ch == bytes[0]) else {
            return false;
        };
        let size = sequence.len();

        [1, size - 1].into_iter().any(|step| {
            bytes
                .iter()
                .enumerate()
                .all(|(index, ch)| *ch == sequence[(start + index * step) % size])
        })
    })
}

fn rejected() -> Failure {
    Failure(
        400,
        "PASSWORD_POLICY",
        "Use pelo menos 15 caracteres e evite senhas comuns, sequências, repetições e o identificador da conta.",
    )
}

#[cfg(test)]
mod tests {
    use crate::services::accounts::password::Replacement;

    #[test]
    fn new_password_policy_rejects_predictable_values_and_accepts_unicode() {
        let check = |password| {
            Replacement::validate(password, "pessoa-do-estudo@example.invalid")
        };
        for weak in [
            "curta demais",
            "     senha curta      ",
            "PESSOA-DO-ESTUDO@EXAMPLE.INVALID",
            "pessoa-do-estudo",
            "Minha Senha123456!!",
            "ｐａｓｓｗｏｒｄ123456789!",
            "1234567890123456!",
            "qwertyuiopasdfghjkl",
            "13924azB13924azB",
            "🔒🔒🔒🔒🔒🔒🔒🔒🔒🔒🔒🔒🔒🔒🔒",
        ] {
            assert!(
                matches!(check(weak), Err(failure) if failure.1 == "PASSWORD_POLICY")
            );
        }

        assert!(check("uma avó lê histórias ao pôr do sol").is_ok());
        assert!(check("marfim pão sal").is_err());
        let longest = format!("{} janela azul", "é".repeat(250));
        assert_eq!(longest.len(), 512);
        assert!(check(&longest).is_ok());
        assert!(check(&format!("{longest}!")).is_err());
    }
}
