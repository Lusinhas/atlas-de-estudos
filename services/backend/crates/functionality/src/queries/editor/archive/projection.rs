use crate::models::editor::archive::{Table, table};
use crate::services::editor::fields::camel;

impl Table {
    pub fn order(self) -> &'static str {
        if self.name == "subjects" {
            "(WITH RECURSIVE parents(id,depth) AS (SELECT subjects.parent_id,0
            UNION ALL SELECT s.parent_id,p.depth+1 FROM subjects s JOIN parents p
            ON s.id=p.id WHERE p.depth<100) SELECT max(depth) FROM parents),id"
        } else {
            self.keys
        }
    }

    pub fn projection(self) -> String {
        let mut fields = self
            .columns
            .split_whitespace()
            .map(|col| {
                let raw = format!("{}.{}", self.name, col);
                let val = if structured(col) {
                    format!(
                        "CASE WHEN json_valid({raw}) THEN json({raw}) ELSE {raw} END"
                    )
                } else {
                    raw
                };
                format!("'{}',{val}", camel(col))
            })
            .collect::<Vec<_>>();

        if self.name == "questions" {
            fields.extend(nested());
        }

        if self.name == "assets" {
            fields.push("'path','media/'||assets.key".into());
        }

        format!("json_object({})", fields.join(","))
    }
}

fn nested() -> [String; 3] {
    let choices = table("question_choices").unwrap().projection();
    let solution = table("question_solutions").unwrap().projection();

    [
        format!(
            "'choices',json((SELECT json_group_array(json(item))
            FROM (SELECT {choices} AS item FROM question_choices
            WHERE question_id=questions.id ORDER BY position,letter)))"
        ),
        format!(
            "'solution',json((SELECT {solution} FROM question_solutions
            WHERE question_id=questions.id ORDER BY created_at,id LIMIT 1))"
        ),
        format!(
            "'solutions',json((SELECT json_group_array(json(item))
            FROM (SELECT {solution} AS item FROM question_solutions
            WHERE question_id=questions.id ORDER BY created_at,id)))"
        ),
    ]
}

pub fn structured(col: &str) -> bool {
    matches!(
        col,
        "lessons"
            | "uses"
            | "comments"
            | "content"
            | "statement"
            | "context"
            | "metadata"
            | "steps"
            | "parts"
            | "why"
            | "document"
    )
}
