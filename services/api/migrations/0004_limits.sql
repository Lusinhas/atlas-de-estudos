CREATE TABLE IF NOT EXISTS admin_login_limits (
    actor TEXT NOT NULL PRIMARY KEY,
    window_start INTEGER NOT NULL,
    attempts INTEGER NOT NULL
);
