use unicode_normalization::UnicodeNormalization;

use crate::transport::response::{Failure, Result};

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

pub(super) fn check(password: &str, identifier: &str) -> Result<()> {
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
