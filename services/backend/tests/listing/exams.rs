use rusqlite::{Connection, params};
use serde_json::json;

use super::{database, institutions, rows, tally};
use crate::{
    features::bank::{exams::order, facets::exams::EXAMS},
    transport::params::Params,
};

const UPLOADS: &str =
    "https://www.fuvest.br/wp-content/uploads/fuvest_2020_primeira_fase";
const ACERVO: &str = "https://acervo.fuvest.br/fuvest/2020/fuvest_2020_primeira_fase";

const BOOKLETS: &str = r#"
    INSERT INTO exams (
        id, source_key, institution_id, year, phase, booklet, kind, title,
        metadata, created_at
    ) VALUES
        ('primeira', 'primeira', 'fuvest', 2024, '1ª fase', 'V', 'vestibular',
            'Fuvest 2024', '{}', '2026'),
        ('dia', 'dia', 'fuvest', 2023, '2ª fase', '1º dia - redação',
            'vestibular', 'Fuvest 2023', '{}', '2026'),
        ('unica', 'unica', 'unicamp', 2024, 'Etapa única', '', 'vestibular',
            'Unicamp 2024', '{"sharedInstitutions":["Fuvest"]}', '2026'),
        ('regular', 'regular', 'banca', 2024, 'Regular', '', 'enem',
            'BL 2024', '{}', '2026');
"#;

const EDITION: &str = "
    INSERT INTO exams (
        id, source_key, institution_id, year, phase, booklet, kind, title,
        source_url, answer_url, metadata, created_at
    ) VALUES (?1, ?2, 'fuvest', 2020, '1ª fase', ?3, 'vestibular', ?1, ?4, ?5, '{}',
        '2026')
";

const QUESTION: &str = "
    INSERT INTO questions (id, exam_id, number, statement, metadata, created_at)
    VALUES (?1 || '-' || ?2, ?1, ?2, '[]', '{}', '2026')
";

fn catalog() -> Connection {
    let db = database();

    institutions(&db);
    db.execute_batch(BOOKLETS).unwrap();
    supplement(&db);
    db
}

fn supplement(db: &Connection) {
    let answers = format!("{UPLOADS}_gabaritos.pdf");
    let archive = [
        "arquivo",
        "prova-fuvest-2020-1a-fase-caderno-v",
        "caderno V",
        &format!("{UPLOADS}_prova_V.pdf"),
        &answers,
    ];
    let bank = [
        "banco",
        "fuvest-2020-1a-fase-v-objetiva",
        "V",
        &format!("{ACERVO}_prova_V.pdf"),
        &answers,
    ];

    db.execute(EDITION, archive).unwrap();
    db.execute(EDITION, bank).unwrap();

    for number in 1..=90 {
        let exam = if number <= 45 { "arquivo" } else { "banco" };

        db.execute(QUESTION, params![exam, number]).unwrap();
    }
}

#[test]
fn exam_facets_count_every_listed_exam_and_skip_hidden_supplements() {
    let db = catalog();
    let facets = &rows(&db, EXAMS, ())[0];

    assert_eq!(
        tally(&facets["institutions"], "slug"),
        ["banca-local:1", "fuvest:4", "unicamp:1"]
    );
    assert_eq!(
        facets["institutions"][1],
        json!({
            "slug": "fuvest",
            "name": "Fundação Universitária",
            "shortName": "Fuvest",
            "count": 4
        })
    );
    assert_eq!(
        tally(&facets["years"], "year"),
        ["2024:3", "2023:1", "2020:1"]
    );
    assert_eq!(
        tally(&facets["phases"], "value"),
        ["1ª fase:2", "1º dia:1", "Fase única:1"]
    );
    assert_eq!(tally(&facets["kinds"], "kind"), ["enem:1", "vestibular:4"]);
}

#[test]
fn the_exam_order_follows_the_requested_sort() {
    let db = catalog();
    let years = |query: &str| {
        let order = order(&Params::new(Some(query)));
        let sql = format!(
            "SELECT year FROM atlas_exam_inventory
             WHERE id NOT IN (SELECT examId FROM atlas_hidden_supplement)
             ORDER BY {order}"
        );

        rows(&db, &sql, ())
            .iter()
            .map(|row| row["year"].as_i64().unwrap())
            .collect::<Vec<_>>()
    };

    assert_eq!(years(""), [2024, 2024, 2024, 2023, 2020]);
    assert_eq!(years("sort=newest"), years(""));
    assert_eq!(years("sort=unknown"), years(""));
    assert_eq!(years("sort=oldest"), [2020, 2023, 2024, 2024, 2024]);
}
