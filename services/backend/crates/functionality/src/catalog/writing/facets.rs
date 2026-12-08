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
