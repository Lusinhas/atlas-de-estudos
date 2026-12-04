import { adaptations } from "./adaptations";
import { administration } from "./admin";
import { assessments } from "./assessment";
import { availability } from "./availability";
import { booklets } from "./booklets";
import { stages, strategies } from "./courses";
import { credits } from "./credits";
import { pagination, resources } from "./editor";
import { identity, revisions } from "./edits";
import { worker } from "./fixtures";
import { formats } from "./formats";
import { registration } from "./institutions";
import { packageLimit } from "./limits";
import { institutions, listings, navigation } from "./listing";
import { generations, retries } from "./objects";
import { origins } from "./origins";
import { partial } from "./partitions";
import { pilots } from "./pilots";
import { presentation } from "./presentation";
import { controls, publication } from "./public";
import { search, visibility } from "./search";
import { sessions } from "./sessions";
import { shared } from "./shared";
import { snapshot } from "./snapshots";
import { study } from "./study";
import { transcriptions } from "./transcriptions";
import { synchronization } from "./vault";
import { volumes } from "./volumes";

export const validation = worker(controls);
export const catalog = worker(publication);
export const sync = worker(synchronization);
export const editor = worker(administration);
export const credentials = worker(sessions);
export const listing = worker(listings);
export const exercise = worker(navigation);
export const consistency = worker(snapshot);
export const boards = worker(institutions);
export const reading = worker(study);
export const discovery = worker(search);
export const bank = worker(visibility);
export const bibliography = worker(credits);
export const disciplines = worker(stages);
export const collection = worker(strategies);
export const pages = worker(pagination);
export const identifiers = worker(resources);
export const backup = worker(volumes);
export const rotations = worker(generations);
export const pending = worker(retries);
export const revision = worker(revisions);
export const essays = worker(identity);

export const references = worker(adaptations);
export const mastery = worker(assessments);
export const baselines = worker(origins);

export const institutionsAdmin = worker(registration);
export const pilotCatalog = worker(pilots);

export const commonEditions = worker(shared);

export const printedEditions = worker(booklets);
export const publishedPartitions = worker(partial);
export const printedFormats = worker(formats);
export const missingSlots = worker(availability);
export const transactionLimit = worker(packageLimit);

export const facetPresentation = worker(presentation);

export const originalSources = worker(transcriptions);
