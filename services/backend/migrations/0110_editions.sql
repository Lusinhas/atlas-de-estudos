CREATE VIEW atlas_legacy_edition AS
WITH edition(board,year,archiveKey,archiveBooklet,bankKey,bankBooklet,
    paper,bankPaper,answers,bankAnswers,size,numbers) AS (VALUES
    ('fuvest',2020,
     'prova-fuvest-2020-1a-fase-caderno-v','caderno V',
     'fuvest-2020-1a-fase-v-objetiva','V',
     'https://www.fuvest.br/wp-content/uploads/fuvest_2020_primeira_fase_prova_V.pdf',
     'https://acervo.fuvest.br/fuvest/2020/fuvest_2020_primeira_fase_prova_V.pdf',
     'https://www.fuvest.br/wp-content/uploads/fuvest_2020_primeira_fase_gabaritos.pdf',
     NULL,90,NULL),
    ('fuvest',2021,
     'prova-fuvest-2021-1a-fase-caderno-v','caderno V',
     'fuvest-2021-1a-fase-v-objetiva','V',
     'https://www.fuvest.br/wp-content/uploads/fuvest_2021_primeira_fase.pdf',
     NULL,
     'https://www.fuvest.br/wp-content/uploads/fuvest_2021_primeira_fase_gabarito_v2.pdf',
     'https://www.fuvest.br/wp-content/uploads/fuvest_2021_primeira_fase_gabarito_v2.pdf#page=1',90,NULL),
    ('fuvest',2022,
     'prova-fuvest-2022-1a-fase-caderno-v','caderno V',
     'fuvest-2022-1a-fase-v-objetiva','V',
     'https://www.fuvest.br/wp-content/uploads/fuvest_2022_primeira_fase_tipo_V.pdf',
     NULL,
     'https://www.fuvest.br/wp-content/uploads/fuvest_2022_primeira_fase_gabarito_retificado.pdf',
     'https://www.fuvest.br/wp-content/uploads/fuvest_2022_primeira_fase_gabarito_retificado.pdf#page=1',90,NULL),
    ('fuvest',2023,
     'prova-fuvest-2023-1a-fase-caderno-v','caderno V',
     'fuvest-2023-1a-fase-v-objetiva','V',
     'https://www.fuvest.br/wp-content/uploads/fuvest2023_primeira_fase_prova_V.pdf',
     NULL,
     'https://www.fuvest.br/wp-content/uploads/fuvest2023_gabarito_primeira_fase.pdf',
     'https://www.fuvest.br/wp-content/uploads/fuvest2023_gabarito_primeira_fase.pdf#page=1',90,NULL),
    ('fuvest',2024,
     'prova-fuvest-2024-1a-fase-caderno-v','caderno V',
     'fuvest-2024-1a-fase-v-objetiva','V',
     'https://www.fuvest.br/wp-content/uploads/fuvest2024_primeira_fase_prova_V.pdf',
     NULL,
     'https://www.fuvest.br/wp-content/uploads/fuvest2024_gabarito_primeira_fase_retificado_2023-11-24.pdf',
     NULL,90,NULL),
    ('fuvest',2025,
     'prova-fuvest-2025-1a-fase-caderno-v1','caderno V1',
     'fuvest-2025-1a-fase-v1-objetiva','V1',
     'https://www.fuvest.br/wp-content/uploads/fuvest2025_primeira_fase_prova_V1.pdf',
     NULL,
     'https://www.fuvest.br/wp-content/uploads/fuvest2025_gabarito_primeira_fase.pdf',
     NULL,90,'[1,2,70,76]'),
    ('fuvest',2026,
     'prova-fuvest-2026-1a-fase-caderno-v1','caderno V1',
     'fuvest-2026-1a-fase-v1-objetiva','V1',
     'https://www.fuvest.br/wp-content/uploads/fuvest2026-fase1-prova-V1.pdf',
     NULL,
     'https://www.fuvest.br/wp-content/uploads/fuvest2026-fase1-gabarito.pdf',
     NULL,90,'[27,28]'),
    ('unicamp',2020,
     'prova-unicamp-2020-1a-fase-caderno-q-x','caderno Q/X',
     'unicamp-2020-1a-fase-q-x-objetiva','Q/X',
     'https://www.comvest.unicamp.br/vest2020/F1/f12020Q_X.pdf',
     NULL,
     'https://www.comvest.unicamp.br/wp-content/uploads/2019/11/gabarito2020.pdf',
     NULL,90,'[32,33]'),
    ('unicamp',2021,
     'prova-unicamp-2021-1a-fase-caderno-q-z-7-de-janeiro','caderno Q/Z · 7 de janeiro',
     'unicamp-2021-1a-fase-q-z-objetiva','Q/Z',
     'https://www.comvest.unicamp.br/vest2021/F1/f12021Q_Z.pdf',
     NULL,
     'https://www.comvest.unicamp.br/wp-content/uploads/2021/01/DIA2_gabarito_2020.pdf',
     NULL,72,'[39]'),
    ('unicamp',2022,
     'prova-unicamp-2022-1a-fase-caderno-q-x','caderno Q/X',
     'unicamp-2022-1a-fase-q-x-objetiva','Q/X',
     'https://www.comvest.unicamp.br/vest2022/F1/f12022Q_X.pdf',
     NULL,
     'https://www.comvest.unicamp.br/wp-content/uploads/2021/11/gabarito_2022_DIVULGA.pdf',
     NULL,72,'[21]'),
    ('unicamp',2023,
     'prova-unicamp-2023-1a-fase-caderno-q-z','caderno Q/Z',
     'unicamp-2023-1a-fase-q-z-objetiva','Q/Z',
     'https://www.comvest.unicamp.br/vest2023/F1/f12023Q_Z.pdf',
     NULL,
     'https://www.comvest.unicamp.br/wp-content/uploads/2022/11/Gabarito_F1_VEST2023_V2.pdf',
     NULL,72,'[30]'),
    ('unicamp',2024,
     'prova-unicamp-2024-1a-fase-caderno-q-y','caderno Q/Y',
     'unicamp-2024-1a-fase-q-e-y-objetiva','Q e Y',
     'https://www.comvest.unicamp.br/vest2024/F1/f12024Q_Y.pdf',
     NULL,
     'https://www.comvest.unicamp.br/wp-content/uploads/2023/10/Q_Y.pdf',
     NULL,72,'[12,40,41]'),
    ('unicamp',2025,
     'prova-unicamp-2025-1a-fase-caderno-q-z','caderno Q/Z',
     'unicamp-2025-1a-fase-q-e-z-objetiva','Q e Z',
     'https://www.comvest.unicamp.br/vest2025/F1/f12025Q_Z.pdf',
     NULL,
     'https://www.comvest.unicamp.br/wp-content/uploads/2024/10/QZ_gabarito_2025_FINAL_site.pdf',
     NULL,72,'[1,47,48,49]'),
    ('unicamp',2026,
     'prova-unicamp-2026-1a-fase-caderno-q-x','caderno Q/X',
     'unicamp-2026-1a-fase-q-x-objetiva','Q/X',
     'https://www.comvest.unicamp.br/vest2026/F1/f12026Q_X.pdf',
     NULL,
     'https://www.comvest.unicamp.br/wp-content/uploads/2025/10/Q_X-gabarito.pdf',
     NULL,72,'[8,9]')
)
SELECT a.id archiveId,b.id examId,d.size,d.numbers
FROM edition d JOIN institutions i ON i.slug=d.board
JOIN exams a ON a.source_key=d.archiveKey AND a.institution_id=i.id AND a.year=d.year
JOIN exams b ON b.source_key=d.bankKey AND b.institution_id=i.id AND b.year=d.year
WHERE a.booklet=d.archiveBooklet AND b.booklet=d.bankBooklet
    AND a.kind='vestibular' AND b.kind=a.kind AND a.phase='1ª fase' AND b.phase=a.phase
    AND a.source_url=d.paper AND b.source_url=coalesce(d.bankPaper,d.paper)
    AND a.answer_url=d.answers AND b.answer_url=coalesce(d.bankAnswers,d.answers)
    AND json_extract(a.metadata,'$.relatedExamSourceKey') IS NULL;

CREATE VIEW atlas_hidden_supplement AS
SELECT archiveId,examId FROM atlas_legacy_edition r
WHERE EXISTS (SELECT 1 FROM questions WHERE exam_id=r.examId)
    AND EXISTS (SELECT 1 FROM questions WHERE exam_id=r.archiveId)
    AND NOT EXISTS (SELECT 1 FROM questions WHERE exam_id IN (r.examId,r.archiveId)
        AND number NOT BETWEEN 1 AND r.size)
    AND CASE WHEN r.numbers IS NULL THEN
        (SELECT count(DISTINCT number) FROM questions
            WHERE exam_id IN (r.examId,r.archiveId))=r.size
        AND NOT EXISTS (SELECT 1 FROM questions a JOIN questions b ON b.number=a.number
            WHERE a.exam_id=r.archiveId AND b.exam_id=r.examId)
    ELSE
        NOT EXISTS (SELECT 1 FROM questions WHERE exam_id=r.examId
            AND number NOT IN (SELECT value FROM json_each(r.numbers)))
        AND NOT EXISTS (SELECT 1 FROM questions WHERE exam_id=r.archiveId
            AND number IN (SELECT value FROM json_each(r.numbers)))
    END;

CREATE VIEW atlas_listed_exam AS
SELECT e.* FROM atlas_exam e
WHERE e.id NOT IN (SELECT examId FROM atlas_hidden_supplement);

CREATE VIEW atlas_booklet_source AS
SELECT id AS examId,id AS memberId FROM exams
UNION ALL SELECT archiveId,examId FROM atlas_hidden_supplement
UNION ALL SELECT examId,archiveId FROM atlas_hidden_supplement;

CREATE VIEW atlas_exam_inventory AS
WITH counts AS MATERIALIZED (
    SELECT m.examId,count(*) n FROM atlas_membership m
    JOIN atlas_verified_question q ON q.id=m.questionId GROUP BY m.examId
)
SELECT e.*,coalesce((
    SELECT sum(c.n) FROM atlas_booklet_source s JOIN counts c ON c.examId=s.memberId
    WHERE s.examId=e.id
),0) questionCount FROM atlas_exam e;

CREATE VIEW atlas_exam_board AS
SELECT e.id examId,i.slug board FROM exams e JOIN institutions i ON i.id=e.institution_id
UNION
SELECT e.id,i.slug FROM exams e JOIN json_each(e.metadata,'$.sharedInstitutions') s
JOIN institutions i ON s.value COLLATE NOCASE IN (i.slug,i.name,i.short_name);
