pub const LESSONS: &str = "
    SELECT id AS key, id AS value
    FROM lessons
    WHERE id IN (SELECT value FROM json_each(?))
";

pub const MODULES: &str = "
    SELECT id AS key, course_id AS value
    FROM modules
    WHERE id IN (SELECT value FROM json_each(?))
";

pub const ORDERS: &str = "
    SELECT o.value AS key, min(s.course_slug) AS value
    FROM course_study_orders s,
        json_each(iif(json_valid(s.lessons), s.lessons, '[]')) o
    WHERE o.value IN (SELECT value FROM json_each(?))
    GROUP BY o.value
";

pub const COURSES: &str = "
    SELECT slug AS key, id AS value
    FROM courses
    WHERE slug IN (SELECT value FROM json_each(?))
";

pub const INBOXES: &str = "
    SELECT course_id AS key, id AS value
    FROM modules
    WHERE slug = 'aulas-importadas'
        AND course_id IN (SELECT value FROM json_each(?))
";
