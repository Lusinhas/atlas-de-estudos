use super::Contract;

mod assessment;
mod notebook;
mod routes;
mod simulation;

pub(super) fn register(doc: &mut Contract) {
    routes::register(doc);
    simulation::register(doc);
    assessment::register(doc);
    notebook::register(doc);
}
