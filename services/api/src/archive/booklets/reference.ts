import { institution } from "../../runtime";

import { phaseLabel } from "../phases";

export const examReference = `json_object(
  'id', e.id, 'year', e.year, 'phase', coalesce(${phaseLabel},''), 'booklet', e.booklet,
  'kind', e.kind, 'title', e.title, 'institution', json(${institution})
)`;
