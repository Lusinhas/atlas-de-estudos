use crate::{
    models::{
        catalog::Collection,
        library::{
            Section::{Exams, Lessons, Questions, Training, Writing},
            Visibility,
        },
    },
    queries::catalog::{exams, questions::cards, study::cards as lessons},
};
use atlas_infrastructure::services::batch::Shelf;
use atlas_interface::models::params::Params;

pub(crate) const AREAS: &str = "SELECT slug, name FROM areas";

pub(crate) fn highlights(view: Visibility) -> [Shelf; 4] {
    let p = Params::default();
    let essays = Collection::Essays;
    let lessons_filter = lessons::selection(&p, false);

    [
        Shelf::new(
            view.shows(Exams),
            "atlas_exam_inventory",
            &exams::base(&p),
            exams::order(&p),
            6,
        ),
        Shelf::new(
            view.shows(Questions),
            "atlas_question",
            &cards::selection(&p),
            cards::order(&p),
            6,
        ),
        Shelf::new(
            view.shows(Writing),
            essays.source().0,
            &essays.select(&p),
            essays.order(&p),
            6,
        ),
        Shelf::new(
            view.shows(Lessons),
            "atlas_lesson",
            &lessons_filter,
            lessons::ORDER,
            6,
        ),
    ]
}

pub(crate) fn results(p: &Params, view: Visibility, limit: u32) -> [Shelf; 4] {
    let essays = Collection::Essays;

    [
        Shelf::new(
            view.shows(Questions),
            "atlas_question",
            &cards::selection(p),
            cards::order(p),
            limit,
        ),
        Shelf::new(
            view.shows(Lessons),
            "atlas_lesson",
            &lessons::selection(p, false),
            lessons::ORDER,
            limit,
        ),
        Shelf::new(
            view.shows(Training),
            "atlas_lesson",
            &lessons::selection(p, true),
            lessons::ORDER,
            limit,
        ),
        Shelf::new(
            view.shows(Writing),
            essays.source().0,
            &essays.select(p),
            essays.order(p),
            limit,
        ),
    ]
}
