CREATE TRIGGER IF NOT EXISTS editorial_assets_insert AFTER INSERT ON assets BEGIN
    INSERT INTO editorial_revisions(resource,id,revision) VALUES('assets',new.id,lower(hex(randomblob(16))))
    ON CONFLICT(resource,id) DO UPDATE SET revision=excluded.revision;
END;

CREATE TRIGGER IF NOT EXISTS editorial_assets_update AFTER UPDATE ON assets BEGIN
    INSERT INTO editorial_revisions(resource,id,revision) VALUES('assets',new.id,lower(hex(randomblob(16))))
    ON CONFLICT(resource,id) DO UPDATE SET revision=excluded.revision;
END;

CREATE TRIGGER IF NOT EXISTS editorial_assets_delete AFTER DELETE ON assets BEGIN
    DELETE FROM editorial_revisions WHERE resource='assets' AND id=old.id;
END;
