use atlas_infrastructure::queries::Filter;
use atlas_interface::models::params::Params;

use super::search::institutions;

pub(crate) fn base(p: &Params) -> Filter {
    let mut f = Filter::default();

    f.require("id NOT IN (SELECT examId FROM atlas_hidden_supplement)");

    for (key, column) in [
        ("years", "CAST(year AS TEXT)"),
        ("kinds", "kind"),
        ("phases", "phase"),
    ] {
        f.options(p, key, column);
    }

    institutions(&mut f, &p.values("institutions"));
    f
}

pub(crate) fn order(p: &Params) -> &'static str {
    match p.one("sort") {
        Some("oldest") => "year, title, id",
        _ => "year DESC, title, id",
    }
}
