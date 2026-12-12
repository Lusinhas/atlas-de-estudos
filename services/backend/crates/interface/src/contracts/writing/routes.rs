use super::super::{
    Contract,
    common::{get, list, option, options, sort},
};

pub(super) fn register(doc: &mut Contract) {
    for (base, page, detail, filters, errors) in [
        (
            "/api/essays",
            "EssayPage",
            "EssayDetail",
            &["years", "institutions"][..],
            &["404", "409"][..],
        ),
        (
            "/api/models",
            "ModelPage",
            "ModelDetail",
            &["years", "institutions", "boards"],
            &["404"],
        ),
        (
            "/api/repertoires",
            "RepertoirePage",
            "Repertoire",
            &[],
            &["404"],
        ),
    ] {
        let mut filters = options(filters);
        filters.push(option("search"));

        if base != "/api/repertoires" {
            filters.push(sort());
        }

        doc.operation(
            "get",
            base,
            get("Redação", "Listar a coleção", page, list(filters), &["400"]),
        );
        doc.operation(
            "get",
            &format!("{base}/{{id}}"),
            get("Redação", "Ler item da coleção", detail, vec![], errors),
        );
    }

    doc.operation(
        "get",
        "/api/essay-library",
        get(
            "Redação",
            "Consultar totais e itens recentes",
            "EssayLibrary",
            vec![],
            &[],
        ),
    );
}
