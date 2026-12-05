pub(super) struct Resource {
    pub table: &'static str,
    pub columns: &'static str,
    pub search: &'static str,
    pub revision: Option<&'static str>,
    pub order: &'static str,
}

impl Resource {
    pub(super) fn read(resource: &str) -> Option<Self> {
        let (table, columns, search, order) = match resource {
            "institutions" => (
                "institutions",
                "id,slug,name,short_name AS shortName,created_at AS createdAt",
                "name || ' ' || short_name || ' ' || slug",
                "name,id",
            ),
            "modules" => (
                "modules",
                "id,course_id AS courseId,slug,title",
                "title || ' ' || slug",
                "title,id",
            ),
            "lessons" => (
                "lessons",
                "id,source_key AS sourceKey,module_id AS moduleId,title,slug,subtitle,kind,content,reading_minutes AS readingMinutes,position,published_at AS publishedAt",
                "title || ' ' || slug",
                "title,id",
            ),
            "questions" => (
                "questions",
                "id,source_key AS sourceKey,exam_id AS examId,number,code,kind,difficulty,subject_id AS subjectId,topic_id AS topicId,statement,context,answer,source_url AS sourceUrl,metadata",
                "statement_text || ' ' || coalesce(code,'') || ' ' || number",
                "exam_id,number,id",
            ),
            "exams" => (
                "exams",
                "id,source_key AS sourceKey,institution_id AS institutionId,year,phase,booklet,title,kind,source_url AS sourceUrl,answer_url AS answerUrl,metadata",
                "title || ' ' || booklet || ' ' || year",
                "year DESC,title,id",
            ),
            "essays" => (
                "essay_prompts",
                "id,source_key AS sourceKey,slug,institution_id AS institutionId,year,title,theme,context,metadata,source_url AS sourceUrl",
                "title || ' ' || theme",
                "year DESC,title,id",
            ),
            "assets" => (
                "assets",
                "id,key,mime,bytes,alt,caption,credit,blurhash,width,height,source_path AS sourcePath",
                "key || ' ' || alt",
                "key,id",
            ),
            "audit" => (
                "admin_audit_log",
                "id,admin_id AS adminId,action,resource_type AS resourceType,resource_id AS resourceId,metadata,created_at AS createdAt",
                "resource_type || ' ' || action",
                "created_at DESC,id",
            ),
            _ => return None,
        };
        let revision = match resource {
            "questions" => Some("questions"),
            "lessons" => Some("lessons"),
            "exams" => Some("exams"),
            "essays" => Some("essays"),
            "assets" => Some("assets"),
            _ => None,
        };

        Some(Self {
            revision,
            table,
            columns,
            search,
            order,
        })
    }
}
