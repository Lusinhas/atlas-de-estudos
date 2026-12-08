use rusqlite::{Connection, Result};
use serde_json::{Value, json};

use super::upgraded;

#[test]
fn lesson_summaries_carry_the_course_icon_and_category() -> Result<()> {
    let db = upgraded();
    let category = json!({"slug": "matematica", "name": "Matemática", "icon": null});

    assert_eq!(summary(&db)?["icon"], Value::Null);
    assert_eq!(summary(&db)?["category"], category);

    db.execute("UPDATE courses SET icon_preset='flask' WHERE id='c1'", [])?;
    assert_eq!(
        summary(&db)?["icon"],
        json!({"kind": "preset", "name": "flask"})
    );

    db.execute_batch(
        "UPDATE courses SET icon_preset=NULL, icon_asset_id='icone' WHERE id='c1';
         UPDATE areas SET icon_preset='calculator' WHERE id='matematica';",
    )?;
    let course = summary(&db)?;

    assert_eq!(
        course["icon"],
        json!({"kind": "image", "key": "media/icone.png", "alt": "Frasco"})
    );
    assert_eq!(
        course["category"]["icon"],
        json!({"kind": "preset", "name": "calculator"})
    );
    Ok(())
}

#[test]
fn missing_categories_fall_back_to_the_area_slug() -> Result<()> {
    let db = upgraded();

    db.execute("DELETE FROM areas WHERE id='matematica'", [])?;
    let category = text(&db, "SELECT category FROM atlas_course WHERE id='c1'")?;

    assert_eq!(
        category,
        Some(json!({"slug": "matematica", "name": "matematica", "icon": null}))
    );
    Ok(())
}

#[test]
fn training_tracks_borrow_the_discipline_icon_and_their_own_category() -> Result<()> {
    let db = upgraded();

    db.execute("UPDATE courses SET icon_preset='flask' WHERE id='c1'", [])?;

    let icon = r#"SELECT "@icon" FROM atlas_track WHERE id='t1'"#;
    let category = r#"SELECT "@category" FROM atlas_track WHERE id='t1'"#;
    let general =
        r#"SELECT coalesce("@icon","@category") FROM atlas_track WHERE id='t2'"#;

    assert_eq!(
        text(&db, icon)?,
        Some(json!({"kind": "preset", "name": "flask"}))
    );
    assert_eq!(text(&db, category)?.unwrap()["name"], "Matemática");
    assert_eq!(text(&db, general)?, None);
    Ok(())
}

fn summary(db: &Connection) -> Result<Value> {
    let course = text(db, r#"SELECT "@course" FROM atlas_lesson WHERE id='l1'"#)?;

    Ok(course.unwrap_or(Value::Null))
}

fn text(db: &Connection, sql: &str) -> Result<Option<Value>> {
    let raw = db.query_row(sql, [], |row| row.get::<_, Option<String>>(0))?;

    Ok(raw.map(|value| serde_json::from_str(&value).unwrap()))
}
