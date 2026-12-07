use super::super::{
    Section::{self, Lessons, Questions, Training, Writing},
    Visibility,
    section::owners,
};
use super::hiding;

#[test]
fn hidden_sections_close_their_reads_to_students() {
    let stored = hiding(&[Questions]);

    assert!(stored.restricts(owners("/api/questions")));
    assert_eq!(stored.resolve(owners("/api/questions"), false), None);
    assert!(!stored.restricts(owners("/api/exams")));
    assert_eq!(stored.resolve(owners("/api/exams"), false), Some(stored));
}

#[test]
fn staff_bypass_opens_every_hidden_section() {
    let stored = hiding(&Section::ALL);

    for section in Section::ALL {
        let staff = stored.resolve(&[section], true);

        assert_eq!(stored.resolve(&[section], false), None, "{section:?}");
        assert_eq!(staff, Some(Visibility::open()), "{section:?}");
    }
}

#[test]
fn shared_content_stays_open_while_one_owner_is_visible() {
    let assessments = owners("/api/assessments/aula");
    let both = hiding(&[Lessons, Training]);

    for hidden in [[Lessons], [Training]] {
        let stored = hiding(&hidden);

        assert!(!stored.restricts(assessments), "{hidden:?}");
        assert_eq!(stored.resolve(assessments, false), Some(stored));
    }

    assert!(both.restricts(assessments));
    assert_eq!(both.resolve(assessments, false), None);
}

#[test]
fn summaries_receive_the_viewer_visibility() {
    let open = hiding(&[]);
    let partial = hiding(&[Writing]);
    let student = partial.resolve(&[], false).unwrap();

    assert!(!open.restricts(&[]));
    assert!(partial.restricts(&[]));
    assert!(!student.shows(Writing) && student.shows(Questions));
    assert!(partial.resolve(&[], true).unwrap().shows(Writing));
}
