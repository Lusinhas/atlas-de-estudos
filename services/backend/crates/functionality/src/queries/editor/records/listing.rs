use crate::models::editor::records::Section;

pub(crate) fn audit() -> (String, String) {
    let resource = "CASE WHEN resource_type <> 'session' THEN resource_id END";
    let source = format!(
        "FROM admin_audit_log
        WHERE instr(lower(action||' '||resource_type||' '||coalesce({resource},'')),
                    lower(?1)) > 0"
    );
    let select = format!(
        "SELECT id,action,resource_type AS resourceType,
                {resource} AS resourceId,created_at AS createdAt
         {source}
         ORDER BY created_at DESC,id DESC
         LIMIT ?2 OFFSET ?3"
    );

    (source, select)
}

pub(crate) fn statements(s: Section) -> (String, String) {
    let recent = matches!(s.name, "questions" | "lessons" | "exams" | "essays");
    let (terms, order) = if recent {
        (
            format!("coalesce(source_key,'')||' '||{}", s.search),
            "created_at DESC",
        )
    } else {
        (s.search.to_string(), s.search)
    };
    let (columns, joins) = context(s.name);
    let filter = format!(
        "FROM {} WHERE ?1='' OR id=?1 COLLATE NOCASE
         OR instr(lower({terms}),lower(?1))>0",
        s.table
    );
    let select = format!(
        "SELECT x.*,r.revision AS revision{columns}
         FROM (SELECT * {filter} ORDER BY {order},id LIMIT ?2 OFFSET ?3) x
         LEFT JOIN editorial_revisions r ON r.resource=?4 AND r.id=x.id
         {joins}
         ORDER BY x.{order},x.id"
    );

    (filter, select)
}

fn context(name: &str) -> (&'static str, &'static str) {
    match name {
        "questions" => (
            ",p._board AS institution_slug,p._year AS exam_year,
             p._subject AS subject_slug,p._topic AS topic_slug,
             CASE WHEN json_valid(x.statement) THEN substr(p.statementPreview,1,300)
             ELSE substr(x.statement_text,1,300) END AS statement_preview",
            "LEFT JOIN atlas_question p ON p.id=x.id",
        ),
        "lessons" => (
            ",m.title AS module_title,c.title AS course_title,
             c.slug AS course_slug,c.area",
            "LEFT JOIN modules m ON m.id=x.module_id
             LEFT JOIN courses c ON c.id=m.course_id",
        ),
        "exams" | "essays" => (
            ",i.slug AS institution_slug,i.card AS institution",
            "LEFT JOIN atlas_institution i ON i.id=x.institution_id",
        ),
        "areas" => (
            ",(SELECT count(*) FROM courses WHERE area=x.slug) AS course_count,
             (SELECT count(*) FROM subjects WHERE area=x.slug) AS subject_count",
            "",
        ),
        "courses" => (
            ",a.name AS area_name,
             (SELECT count(*) FROM modules WHERE course_id=x.id) AS module_count",
            "LEFT JOIN areas a ON a.slug=x.area",
        ),
        "modules" => (
            ",c.title AS course_title,c.slug AS course_slug,
             (SELECT count(*) FROM lessons WHERE module_id=x.id) AS lesson_count",
            "LEFT JOIN courses c ON c.id=x.course_id",
        ),
        _ => ("", ""),
    }
}
