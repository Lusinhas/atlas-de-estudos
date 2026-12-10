use super::plan::Stage;

const JOURNAL: &str = "
    INSERT INTO asset_uploads(location, key, abandoned, next_check_at)
    SELECT coalesce(object_key, key), key, 1, unixepoch() * 1000
    FROM assets
    WHERE true
    ON CONFLICT(location) DO UPDATE SET
        abandoned = 1,
        next_check_at = excluded.next_check_at
";

pub(super) const ASSETS: Stage = (
    "assets",
    &[
        "UPDATE courses SET cover_asset_id = NULL WHERE cover_asset_id IS NOT NULL",
        "UPDATE courses SET icon_asset_id = NULL WHERE icon_asset_id IS NOT NULL",
        "UPDATE areas SET icon_asset_id = NULL WHERE icon_asset_id IS NOT NULL",
        "UPDATE lessons SET cover_asset_id = NULL WHERE cover_asset_id IS NOT NULL",
        "UPDATE essay_prompts
         SET cover_asset_id = NULL
         WHERE cover_asset_id IS NOT NULL",
        "UPDATE question_choices SET asset_id = NULL WHERE asset_id IS NOT NULL",
        "UPDATE training_tracks
         SET cover_asset_id = NULL
         WHERE cover_asset_id IS NOT NULL",
        JOURNAL,
        "DELETE FROM assets",
    ],
);
