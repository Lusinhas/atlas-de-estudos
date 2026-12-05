use crate::features::catalog::support::projection::cover;

pub(crate) const JOINS: &str =
    "lessons l JOIN modules m ON m.id=l.module_id JOIN courses c ON c.id=m.course_id";
pub(super) const PUBLIC_SLUG: &str =
    "CASE WHEN substr(l.slug,1,length(c.slug)+2)=c.slug||'--'
    THEN substr(l.slug,length(c.slug)+3) ELSE l.slug END";
pub(super) const ORDER: &str = "c.position,m.position,l.position,l.id";

pub fn summary() -> String {
    format!(
        "json_object('id',l.id,'slug',l.slug,'urlSlug',{PUBLIC_SLUG},'title',l.title,'subtitle',l.subtitle,
        'kind',l.kind,'readingMinutes',l.reading_minutes,'publishedAt',l.published_at,'position',l.position,
        'excerpt',substr(l.search_text,1,240),'cover',{},'coverAssetId',l.cover_asset_id,
        'courseSlug',c.slug,'course',json_object('id',c.id,'slug',c.slug,'title',c.title,'area',c.area),
        'module',json_object('id',m.id,'slug',m.slug,'title',m.title))",
        cover("l.cover_asset_id")
    )
}

pub(super) const STAGE: &str = "
    SELECT json_object('id',s.id,'slug',s.slug,'title',s.title,'position',s.position,
        'trackSlug',t.slug) FROM training_items item
    JOIN training_stages s ON s.id=item.stage_id JOIN training_tracks t ON t.id=s.track_id
    WHERE item.lesson_id=l.id AND item.kind='lesson' AND (item.note IS NULL OR item.note='')
      AND t.slug=c.slug
    ORDER BY s.position,item.position,s.id LIMIT 1";
