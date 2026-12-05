import {
  ArrowLeft,
  ArrowRight,
  Book,
  BookMarked,
  Bookmark,
  BookOpen,
  Check,
  ChevronDown,
  ChevronRight,
  CircleHelp,
  CircleUserRound,
  Download,
  Feather,
  History,
  LockKeyhole,
  LogIn,
  Menu,
  Search,
  Star,
  X,
} from "lucide-react";
import { DrawIcon, strokes } from "./symbols";

const icons = {
  arrow: ArrowRight,
  account: CircleUserRound,
  login: LogIn,
  back: ArrowLeft,
  book: Book,
  note: BookMarked,
  bookmark: Bookmark,
  check: Check,
  down: ChevronDown,
  next: ChevronRight,
  help: CircleHelp,
  download: Download,
  essay: Feather,
  history: History,
  lock: LockKeyhole,
  menu: Menu,
  search: Search,
  star: Star,
  close: X,
};

type IconProps = { name: string; size?: number; compact?: string };

export function Icon({ name, size = 18, compact }: IconProps) {
  if (Object.hasOwn(strokes, name)) {
    return (
      <DrawIcon
        stroke={strokes[name]}
        size={size}
        compact={compact && strokes[compact]}
      />
    );
  }

  const Glyph = icons[name as keyof typeof icons] ?? BookOpen;

  return <Glyph size={size} strokeWidth={1.8} aria-hidden="true" />;
}
