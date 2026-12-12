pub(super) const QUESTIONS: &str = r#"
        SELECT
            (
                SELECT json_group_array(json_object(
                    'area', area,
                    'value', area,
                    'slug', area,
                    'name', coalesce(name, area),
                    'icon', json(icon),
                    'count', n
                ))
                FROM areas
            ) AS "@areas",
            (
                SELECT json_group_array(json_object(
                    'difficulty', difficulty,
                    'value', difficulty,
                    'count', n
                ))
                FROM difficulties
            ) AS "@difficulties",
            (
                SELECT json_group_array(json_object(
                    'slug', board,
                    'name', boardName,
                    'shortName', shortName,
                    'count', n
                ))
                FROM boards
            ) AS "@institutions",
            (
                SELECT json_group_array(json_object('kind', kind, 'count', n))
                FROM kinds
            ) AS "@kinds",
            (
                SELECT json_group_array(json_object('value', phase, 'count', n))
                FROM phases
            ) AS "@phases",
            (
                SELECT json_group_array(json_object(
                    'slug', subject,
                    'area', area,
                    'category', json(CASE WHEN area <> '' THEN json_object(
                        'slug', area,
                        'name', coalesce(areaName, area),
                        'icon', json(areaIcon)
                    ) END),
                    'id', subjectId,
                    'name', subjectName,
                    'count', n
                ))
                FROM subject_counts
            ) AS "@subjects",
            (
                SELECT json_group_array(json_object(
                    'year', year,
                    'questionCount', n,
                    'count', n
                ))
                FROM years
            ) AS "@years"
"#;
