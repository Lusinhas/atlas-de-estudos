pub(crate) const DUE: &str = "SELECT location,abandoned FROM asset_uploads
        WHERE next_check_at<=unixepoch()*1000 ORDER BY next_check_at LIMIT 40";

pub(crate) const ABANDON: &str = "UPDATE asset_uploads SET abandoned=1,next_check_at=
                (unixepoch()+300)*1000 WHERE location=? AND abandoned=0";

pub(crate) const CLAIMED: &str = "SELECT 1 AS yes FROM asset_uploads WHERE location=?1
            AND abandoned=1 AND NOT EXISTS (SELECT 1 FROM assets WHERE
            coalesce(object_key,key)=?1)";

pub(crate) const FORGET: &str =
    "DELETE FROM asset_uploads WHERE location=? AND abandoned=1";
