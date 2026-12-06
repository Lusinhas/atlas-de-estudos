import type { Page } from "@playwright/test";
import type { ArchiveStep } from "~/appearance/boards";

export const sides = ["reference", "candidate"] as const;
export type Side = (typeof sides)[number];
export type Sessions = Record<Side, Page>;
export type Operation =
  | "back"
  | "click"
  | "focus"
  | "hover"
  | "key"
  | "enter"
  | "space"
  | "select"
  | "fill"
  | "escape";
export type Endpoint = {
  key: string;
  tag: string;
  type: string;
  frame: string;
  context: string;
  state: string;
  name: string;
  role: string;
  destination: string;
  value?: string[];
};
export type Step = {
  operation: Operation;
  archive?: ArchiveStep;
  reference?: Endpoint;
  candidate?: Endpoint;
};
export type Observation = Partial<
  Record<Side, { route: string; controls: string; surface: string }>
>;
export type Visit = {
  path: string;
  sides: Side[];
  steps: Step[];
  state?: string;
  returnTo?: Partial<Record<Side, string>>;
  done: string[];
  remaining?: number;
  observation?: Observation;
};
export type ActionResult = {
  state: string;
  step: Step;
  outcome: "compared" | "candidate-only" | "redesigned" | "unpaired" | "failed";
  next?: string;
  routes?: Partial<Record<Side, string>>;
  issues: string[];
  evidence?: string;
  motion?: Partial<Record<Side, unknown>>;
  footage?: unknown;
  layout?: unknown;
};
type RequestPath = { side: Side; method: string; path: string };

export type ExplorationReport = {
  complete: boolean;
  stopped?: string;
  blocked: { visit: Visit; reason: string }[];
  network?: (RequestPath & { status: number | null })[];
  denied?: RequestPath[];
  states: {
    id: string;
    routes: Partial<Record<Side, string>>;
    controls: number;
    evidence?: string;
    layout?: unknown;
  }[];
  actions: ActionResult[];
  issues: string[];
  deferred: string[];
  limitations: string[];
  destinations: string[];
  pending: Visit[];
};
export type ExplorationOptions<T> = {
  paths: string[];
  candidateOnly?: boolean;
  interceptNavigation?: boolean;
  referenceOrigin: string;
  candidateOrigin: string;
  mode: "public" | "disposable";
  output: string;
  limits: { states: number; actions: number; milliseconds: number };
  authorize?(url: string, side: Side): boolean | Promise<boolean>;
  reset?(path: string): Promise<void | {
    sessions: Sessions;
    referenceOrigin: string;
    candidateOrigin: string;
    close?: () => Promise<void>;
  }>;
  resume?: ExplorationReport;
  signal?: AbortSignal;
  onProgress?(report: ExplorationReport): Promise<void>;
  observeAction(
    page: Page,
    act: () => Promise<unknown>,
    navigation?: boolean,
  ): Promise<T>;
  compareMotion(reference: T, candidate: T): string[];
  compareFrames?(
    reference: T,
    candidate: T,
    prefix: string,
  ): Promise<{ issues: string[] }>;
  compareLayout(
    reference: Page,
    candidate: Page,
    prefix: string,
  ): Promise<{ issues: string[] }>;
};
