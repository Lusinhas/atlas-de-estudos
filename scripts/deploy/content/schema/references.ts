import type { SourcePackage } from "../../runtime";
import { Institution, identity } from "./fields";

export type Bank = Pick<
  SourcePackage,
  "institutions" | "subjects" | "exams" | "questions"
> & { manifest: { createdAt: string } };

type Records = Bank &
  Partial<
    Pick<SourcePackage, "courses" | "modules" | "lessons" | "prompts" | "tracks">
  >;

export class References {
  private readonly keys: Record<string, Set<string>>;

  constructor(source: Records) {
    this.keys = {
      institution: new Set(source.institutions.map((r) => r.slug)),
      subject: new Set(source.subjects.map((r) => r.slug)),
      exam: new Set(source.exams.map((r) => r.sourceKey)),
      question: new Set(source.questions.map((r) => r.sourceKey)),
      course: new Set(source.courses?.map((r) => r.slug)),
      module: new Set(source.modules?.map((r) => r.courseSlug + "/" + r.slug)),
      lesson: new Set(source.lessons?.map((r) => r.slug)),
      "essay-prompt": new Set(source.prompts?.map((r) => r.sourceKey)),
      "training-track": new Set(source.tracks?.map((r) => r.slug)),
    };
  }

  id(kind: string, key: string | null | undefined) {
    if (key == null) {
      return null;
    }

    this.require(kind, key);

    return identity(kind, key);
  }

  institution(slug: string | null | undefined) {
    if (slug == null) {
      return null;
    }

    this.require("institution", slug);

    return new Institution(slug);
  }

  private require(kind: string, key: string) {
    if (!this.keys[kind]?.has(key)) {
      throw new Error(`Referência ausente no acervo: ${kind}/${key}`);
    }
  }
}
