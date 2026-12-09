pub(crate) const ESSAYS: &str = r#"
    WITH visible AS MATERIALIZED (
        SELECT _institution AS institution, year
        FROM atlas_essay
        WHERE _visible
    ), issuers AS (
        SELECT i.slug, i.name, i.short_name AS shortName, count(*) AS n
        FROM visible v
        JOIN institutions i ON i.id = v.institution
        GROUP BY i.id
        ORDER BY i.short_name, i.slug
    ), years AS (
        SELECT year, count(*) AS n
        FROM visible
        GROUP BY year
        ORDER BY year DESC
    )
    SELECT
        (
            SELECT json_group_array(json_object(
                'slug', slug,
                'name', name,
                'shortName', shortName,
                'count', n
            ))
            FROM issuers
        ) AS "@institutions",
        (
            SELECT json_group_array(json_object('year', year, 'count', n))
            FROM years
        ) AS "@years"
"#;

pub(crate) const MODELS: &str = r#"
    WITH boards AS (
        SELECT board, count(*) AS n
        FROM atlas_model
        WHERE board <> ''
        GROUP BY board
        ORDER BY board
    ), issuers AS (
        SELECT i.slug, i.name, i.short_name AS shortName, count(*) AS n
        FROM atlas_model m
        JOIN institutions i ON i.id = m._institution
        GROUP BY i.id
        ORDER BY i.short_name, i.slug
    ), years AS (
        SELECT year, count(*) AS n
        FROM atlas_model
        GROUP BY year
        ORDER BY year DESC
    )
    SELECT
        (
            SELECT json_group_array(json_object('value', board, 'count', n))
            FROM boards
        ) AS "@boards",
        (
            SELECT json_group_array(json_object(
                'slug', slug,
                'name', name,
                'shortName', shortName,
                'count', n
            ))
            FROM issuers
        ) AS "@institutions",
        (
            SELECT json_group_array(json_object('year', year, 'count', n))
            FROM years
        ) AS "@years"
"#;

#[cfg(all(test, not(target_arch = "wasm32")))]
mod tests {
    use rusqlite::Connection;

    use atlas_interface::models::params::Params;

    use super::{ESSAYS, MODELS};
    use crate::{
        models::catalog::Collection,
        queries::fixture::{database, institutions, rows, tally},
    };

    const VERIFIED: &str = r#"{"transcription":{"status":"verified"}}"#;

    const PROMPTS: &str = "
        INSERT INTO essay_prompts (
            id, slug, institution_id, year, title, theme, context, metadata, created_at
        ) VALUES
            ('a', 'a', 'fuvest', 2024, 'A', 'Tema', '[]', ?1, '2026'),
            ('b', 'b', 'fuvest', 2023, 'B', 'Tema', '[]', ?1, '2026'),
            ('c', 'c', 'unicamp', 2024, 'C', 'Tema', '[]', ?1, '2026'),
            ('d', 'd', NULL, 2022, 'D', 'Tema', '[]', ?1, '2026'),
            ('e', 'e', 'fuvest', 2025, 'E', 'Tema', '[]', '{}', '2026')
    ";

    const MODEL_ROWS: &str = "
        INSERT INTO essay_models (
            id, slug, institution_id, board, year, title, theme, content, comments,
            created_at
        ) VALUES
            ('m1', 'm1', 'fuvest', 'Fuvest', 2024, 'M1', 'Tema', '[]', '[]', '2026'),
            ('m2', 'm2', 'fuvest', 'Fuvest', 2023, 'M2', 'Tema', '[]', '[]', '2026'),
            ('m3', 'm3', NULL, 'Enem', 2024, 'M3', 'Tema', '[]', '[]', '2026'),
            ('m4', 'm4', 'unicamp', '', 2022, 'M4', 'Tema', '[]', '[]', '2026')
    ";

    fn workshop() -> Connection {
        let db = database();

        institutions(&db);
        db.execute(PROMPTS, [VERIFIED]).unwrap();
        db.execute_batch(MODEL_ROWS).unwrap();
        db
    }

    #[test]
    fn essay_facets_count_only_verified_proposals() {
        let db = workshop();
        let facets = &rows(&db, ESSAYS, ())[0];

        assert_eq!(
            tally(&facets["institutions"], "slug"),
            ["fuvest:2", "unicamp:1"]
        );
        assert_eq!(facets["institutions"][0]["shortName"], "Fuvest");
        assert_eq!(
            tally(&facets["years"], "year"),
            ["2024:2", "2023:1", "2022:1"]
        );
    }

    #[test]
    fn model_facets_count_boards_institutions_and_years() {
        let db = workshop();
        let facets = &rows(&db, MODELS, ())[0];

        assert_eq!(tally(&facets["boards"], "value"), ["Enem:1", "Fuvest:2"]);
        assert_eq!(
            tally(&facets["institutions"], "slug"),
            ["fuvest:2", "unicamp:1"]
        );
        assert_eq!(
            tally(&facets["years"], "year"),
            ["2024:2", "2023:1", "2022:1"]
        );
    }

    #[test]
    fn oldest_reverses_the_year_order_of_proposals_and_models() {
        let db = workshop();
        let slugs = |collection: Collection, source: &str, query: &str| {
            let order = collection.order(&Params::new(Some(query)));
            let sql = format!("SELECT slug FROM {source} ORDER BY {order}");

            rows(&db, &sql, ())
                .iter()
                .map(|row| row["slug"].as_str().unwrap().to_owned())
                .collect::<Vec<_>>()
        };
        let essays = "atlas_essay WHERE _visible";
        let oldest = "sort=oldest";

        assert_eq!(slugs(Collection::Essays, essays, ""), ["a", "c", "b", "d"]);
        assert_eq!(
            slugs(Collection::Essays, essays, oldest),
            ["d", "b", "a", "c"]
        );
        assert_eq!(
            slugs(Collection::Models, "atlas_model", ""),
            ["m1", "m3", "m2", "m4"]
        );
        assert_eq!(
            slugs(Collection::Models, "atlas_model", oldest),
            ["m4", "m2", "m1", "m3"]
        );
        assert_eq!(
            Collection::Repertoires.order(&Params::new(Some(oldest))),
            "name, id"
        );
    }
}
