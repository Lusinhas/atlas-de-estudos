ALTER TABLE student_users ADD COLUMN username TEXT COLLATE NOCASE
    CHECK (username IS NULL OR (
        length(username) BETWEEN 3 AND 32
        AND instr(username, char(0)) = 0
        AND username NOT GLOB '*[^A-Za-z0-9._-]*'
    ));

CREATE UNIQUE INDEX student_users_username ON student_users(username)
    WHERE username IS NOT NULL;
