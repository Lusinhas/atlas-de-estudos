export interface Block {
  type?: string;
  role?: string;
  level?: number;
  url?: string;
  provider?: string;
  attribution?: string;
  text?: string;
  items?: { label: string; blocks: Block[] }[];
  asset?: { key?: string; alt?: string };
}
