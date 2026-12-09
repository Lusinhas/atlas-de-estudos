use worker::Env;

use atlas_infrastructure::{queries::Store, services::monitoring::Dependency};

#[derive(Clone, Copy)]
pub(crate) enum Storage {
    Configured,
    Missing,
    Down,
}

pub(crate) fn failure(database: bool, storage: Storage) -> Option<Dependency> {
    match (database, storage) {
        (true, Storage::Configured) => None,
        (true, _) => Some(Dependency::Storage),
        (false, Storage::Configured) => Some(Dependency::Database),
        (false, _) => Some(Dependency::DatabaseAndStorage),
    }
}

pub(crate) async fn database(env: &Env) -> bool {
    let Ok(db) = Store::open(env) else {
        return false;
    };

    db.one("SELECT id FROM student_settings WHERE id=1", &[])
        .await
        .is_ok()
}

pub(crate) async fn storage(env: &Env) -> Storage {
    let Ok(bucket) = env.bucket("MEDIA") else {
        return Storage::Missing;
    };

    match bucket.head("__atlas_health__").await {
        Ok(_) => Storage::Configured,
        Err(_) => Storage::Down,
    }
}

impl Storage {
    pub(crate) fn name(self) -> &'static str {
        match self {
            Self::Configured => "configured",
            Self::Missing => "missing",
            Self::Down => "down",
        }
    }
}
