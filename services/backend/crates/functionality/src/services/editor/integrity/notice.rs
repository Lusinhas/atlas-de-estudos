use crate::models::editor::archive::Table;
use crate::models::editor::integrity::label;

pub fn incomplete(table: Table, name: &str) -> String {
    format!(
        "O volume atualiza {} que não existem neste site, como «{name}». \
        Importe antes o acervo que cria esses registros.",
        label(table)
    )
}

pub fn taken(table: Table, value: &str) -> String {
    format!(
        "O volume traz {} com um endereço ou uma chave que já pertence a outro \
        registro deste site, como «{value}».",
        label(table)
    )
}

pub fn unlinked(table: Table, target: Table, value: &str) -> String {
    let wanted = label(target);

    format!(
        "O volume traz {} que dependem de {wanted} que não estão neste site nem \
        no volume, como «{value}». Importe antes os volumes de {wanted}.",
        label(table)
    )
}
