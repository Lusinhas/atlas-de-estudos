import type { StudyDocument } from "@atlas/db";

const updateStudy = [
  "ON CONFLICT(source_key) DO UPDATE SET document=json_patch(json_patch(CASE",
  "WHEN json_type(lesson_studies.document,'$.layout.revised')='true'",
  "THEN json_set(excluded.document,'$.layout',lesson_studies.document->'$.layout')",
  "ELSE excluded.document END,CASE",
  "WHEN json_type(lesson_studies.document,'$.bankExamplesRevised')='true'",
  "THEN json_object('bankExamples',lesson_studies.document->'$.bankExamples',",
  "'bankExamplesRevised',json('true')) ELSE '{}' END),CASE",
  "WHEN json_type(lesson_studies.document,'$.assessmentRevised')='true'",
  "THEN json_object('assessment',lesson_studies.document->'$.assessment',",
  "'assessmentRevised',json('true')) ELSE '{}' END);",
].join(" ");

export class Seed {
  private readonly statements: string[] = [];
  private count = 0;

  order(slug: string, keys: string[]) {
    if (keys.length) {
      const row = `${quote(slug)},${quote(JSON.stringify(keys))}`;

      this.statements.push(
        `INSERT INTO course_study_orders(course_slug,lessons) VALUES(${row}) ` +
          "ON CONFLICT(course_slug) DO UPDATE SET lessons=excluded.lessons;",
      );
    }
  }

  lesson(key: string, doc: StudyDocument) {
    if (
      !doc.unit &&
      !doc.examples.length &&
      !doc.adaptations?.length &&
      !doc.application &&
      !doc.formulaGuide &&
      !doc.formulaRelation &&
      !doc.fractionModel &&
      !doc.layout &&
      !doc.assessment
    ) {
      return;
    }

    const row = `${quote(key)},${quote(JSON.stringify(doc))}`;
    this.statements.push(
      `INSERT INTO lesson_studies(source_key,document) VALUES(${row}) ${updateStudy}`,
    );
    this.count++;
  }

  build() {
    return { count: this.count, sql: `${this.statements.join("\n")}\n` };
  }
}

function quote(value: string) {
  return `'${value.replaceAll("'", "''")}'`;
}
