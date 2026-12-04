import { type InstitutionRefDto, institutionRefDtoSchema } from "@atlas/core";
import { questionCaption } from "@atlas/core/citations";
import { isRow, type Row } from "../../runtime";

export class QuestionFigures {
  private constructor(
    private readonly institution: InstitutionRefDto,
    private readonly year: number,
  ) {}

  static forExam(exam: unknown) {
    if (!isRow(exam) || typeof exam.year !== "number") {
      return null;
    }

    const institution = institutionRefDtoSchema.safeParse(exam.institution);

    return institution.success
      ? new QuestionFigures(institution.data, exam.year)
      : null;
  }

  document(row: Row): Row {
    const result = { ...row };

    for (const key of ["context", "statement", "content", "steps", "blocks"]) {
      if (Array.isArray(row[key])) {
        result[key] = row[key].map((block) => this.block(block));
      }
    }

    if (Array.isArray(row.parts)) {
      result.parts = row.parts.map((part) =>
        isRow(part) ? this.document(part) : part,
      );
    }

    return result;
  }

  asset<T extends { caption: string | null }>(asset: T): T {
    const caption = questionCaption(asset.caption, this.institution, this.year);

    return asset.caption === caption ? asset : { ...asset, caption };
  }

  private block(block: unknown): unknown {
    if (!isRow(block)) {
      return block;
    }

    if (block.type === "subitems" && Array.isArray(block.items)) {
      const items = block.items.map((item) =>
        isRow(item) ? this.document(item) : item,
      );

      return { ...block, items };
    }

    if (block.type !== "figure" || !isRow(block.asset)) {
      return block;
    }

    const figure = this.optional(block, "label");
    const asset = this.optional(block.asset, "caption");

    return asset === block.asset ? figure : { ...figure, asset };
  }

  private optional(row: Row, field: string) {
    if (typeof row[field] !== "string") {
      return row;
    }

    const text = questionCaption(row[field], this.institution, this.year);

    if (text === row[field]) {
      return row;
    }

    const { [field]: _, ...remaining } = row;

    return text === null ? remaining : { ...remaining, [field]: text };
  }
}
