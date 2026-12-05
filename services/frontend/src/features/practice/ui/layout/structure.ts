export interface Block {
  type?: string;
  role?: string;
  attribution?: string;
  text?: string;
  items?: { label: string; blocks: Block[] }[];
  asset?: { key?: string; alt?: string };
}
