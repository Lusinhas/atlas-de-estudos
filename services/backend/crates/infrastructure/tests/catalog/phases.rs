use atlas_functionality::queries::catalog::questions::cards;
use atlas_interface::models::params::Params;
use rusqlite::{Connection, Result};

use super::super::storage::catalog;

#[test]
fn question_filters_use_exam_phases_and_keep_booklet_days_on_cards() -> Result<()> {
    let db = catalog()?;

    db.execute(
        "UPDATE exams SET phase='2ª fase',booklet='1º dia' WHERE id='main'",
        [],
    )?;

    let (label, card): (String, String) = db.query_row(
        "SELECT e.label,q.\"@exam\" ->> '$.phase' FROM atlas_question q
         JOIN atlas_exam_phase e ON e.id=q._exam",
        [],
        |r| Ok((r.get(0)?, r.get(1)?)),
    )?;

    assert_eq!((label.as_str(), card.as_str()), ("2ª fase", "1º dia"));
    assert_eq!(count(&db, "phases=2ª+fase")?, 1);
    assert_eq!(count(&db, "phases=1º+dia")?, 0);
    assert_eq!(count(&db, "phases=1ª+fase")?, 0);

    Ok(())
}

#[test]
fn direct_question_links_accept_alternate_and_unlisted_phase_names() -> Result<()> {
    let db = catalog()?;

    for (phase, label) in [
        ("Etapa única", Some("Fase única")),
        ("Regular", None),
        ("Vestibular Indígena", None),
    ] {
        db.execute("UPDATE exams SET phase=? WHERE id='main'", [phase])?;

        let actual: Option<String> = db.query_row(
            "SELECT label FROM atlas_exam_phase WHERE id='main'",
            [],
            |r| r.get(0),
        )?;

        assert_eq!(actual.as_deref(), label);
        assert_eq!(count(&db, &format!("phases={phase}"))?, 1);
        assert_eq!(count(&db, "phases=Fase+única")?, i64::from(label.is_some()));
        assert_eq!(count(&db, "phases=Fase+unica")?, 0);
    }

    Ok(())
}

fn count(db: &Connection, query: &str) -> Result<i64> {
    let filter = cards::selection(&Params::new(Some(query)));
    let sql = format!(
        "SELECT count(*) FROM atlas_question WHERE {}",
        filter.condition()
    );

    db.query_row(&sql, rusqlite::params_from_iter(filter.bindings()), |r| {
        r.get(0)
    })
}
