export const sharedBoards = `
  SELECT DISTINCT e.id AS examId,b.id AS boardId
  FROM exams e CROSS JOIN json_each(e.metadata,'$.sharedInstitutions') link
  JOIN institutions b ON b.id<>e.institution_id AND (
    b.slug=link.value COLLATE NOCASE OR b.short_name=link.value COLLATE NOCASE
    OR b.name=link.value COLLATE NOCASE)
  WHERE json_type(e.metadata,'$.sharedInstitutions')='array' AND link.type='text'
`;

export const examBoards = `
  SELECT id AS examId,institution_id AS boardId FROM exams
  UNION ALL ${sharedBoards}
`;
