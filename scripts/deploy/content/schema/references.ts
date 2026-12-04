import type { z } from "zod";
import type {
  exam,
  institution,
  question,
  subject,
} from "../../../../packages/database/src/source/contracts";
import { Institution, identity } from "./fields";

export interface Bank {
  manifest: { createdAt: string };
  institutions: z.infer<typeof institution>[];
  subjects: z.infer<typeof subject>[];
  exams: z.infer<typeof exam>[];
  questions: z.infer<typeof question>[];
}

export class References {
  private readonly keys: Record<string, Set<string>>;

  constructor(source: Bank) {
    this.keys = {
      institution: new Set(source.institutions.map((r) => r.slug)),
      subject: new Set(source.subjects.map((r) => r.slug)),
      exam: new Set(source.exams.map((r) => r.sourceKey)),
      question: new Set(source.questions.map((r) => r.sourceKey)),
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
