CREATE VIEW atlas_exam_phase AS
SELECT id,year,institution_id,phase,
    CASE WHEN phase='Etapa única' THEN 'Fase única'
         WHEN phase NOT IN ('Regular','Vestibular Indígena') THEN phase END AS label
FROM exams;
