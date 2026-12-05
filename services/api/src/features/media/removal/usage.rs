pub const IN_USE: &str = "EXISTS(SELECT 1 FROM question_choices c WHERE c.asset_id=a.id)
 OR EXISTS(SELECT 1 FROM courses c WHERE c.cover_asset_id=a.id)
 OR EXISTS(SELECT 1 FROM lessons l WHERE l.cover_asset_id=a.id
    OR instr(l.content,a.id)>0 OR instr(l.content,a.key)>0)
 OR EXISTS(SELECT 1 FROM training_tracks t WHERE t.cover_asset_id=a.id)
 OR EXISTS(SELECT 1 FROM essay_prompts p WHERE p.cover_asset_id=a.id
    OR instr(p.context,a.id)>0 OR instr(p.context,a.key)>0)
 OR EXISTS(SELECT 1 FROM questions q WHERE instr(q.statement,a.id)>0
    OR instr(q.statement,a.key)>0 OR instr(q.context,a.id)>0 OR instr(q.context,a.key)>0)
 OR EXISTS(SELECT 1 FROM question_choices c WHERE instr(c.content,a.id)>0
    OR instr(c.content,a.key)>0)
 OR EXISTS(SELECT 1 FROM question_solutions s WHERE instr(s.steps,a.id)>0
    OR instr(s.steps,a.key)>0 OR instr(s.parts,a.id)>0 OR instr(s.parts,a.key)>0)
 OR EXISTS(SELECT 1 FROM lesson_studies s WHERE instr(s.document,a.id)>0
    OR instr(s.document,a.key)>0)
 OR EXISTS(SELECT 1 FROM essay_models m WHERE instr(m.content,a.id)>0
    OR instr(m.content,a.key)>0)
 OR EXISTS(SELECT 1 FROM essay_repertoires r WHERE instr(r.uses,a.id)>0
    OR instr(r.uses,a.key)>0)";
