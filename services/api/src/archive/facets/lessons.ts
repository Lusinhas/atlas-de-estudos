import { inCollection } from "../collections/scope";
import { lessonTables, published } from "../lessons/projection";
import { Facets } from "./aggregate";

const counts = (strategies: boolean) => `
  totals AS MATERIALIZED (
    SELECT c.id,c.slug,c.title,c.description,c.area,c.position,l.kind,count(*) AS n
    FROM ${lessonTables} WHERE ${published} AND ${inCollection(strategies)}
    GROUP BY c.id,l.kind
  )
`;

const groups = {
  courses: {
    columns: "id slug title description area position count stageCount",
    query: `SELECT id,slug,title,description,area,position,sum(n) AS count,
        (SELECT count(*) FROM training_tracks t JOIN training_stages s ON s.track_id=t.id
         WHERE t.slug=totals.slug) AS stageCount
      FROM totals GROUP BY id ORDER BY position,title`,
  },
  kinds: {
    columns: "kind count",
    query: "SELECT kind,sum(n) AS count FROM totals GROUP BY kind ORDER BY kind",
  },
  areas: {
    columns: "area count",
    query: "SELECT area,sum(n) AS count FROM totals GROUP BY area ORDER BY area",
  },
};

export const lessonFacets = new Facets(counts(false), groups);
export const strategyFacets = new Facets(counts(true), groups);
