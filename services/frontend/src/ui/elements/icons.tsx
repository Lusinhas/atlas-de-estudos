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
  Info,
  LockKeyhole,
  LogIn,
  Menu,
  Star,
  TriangleAlert,
  X,
} from "lucide-react";
import { artwork, DrawIcon, strokes } from "./symbols";

const icons = {
  arrow: ArrowRight,
  account: CircleUserRound,
  login: LogIn,
  back: ArrowLeft,
  book: Book,
  note: BookMarked,
  bookmark: Bookmark,
  check: Check,
  info: Info,
  alert: TriangleAlert,
  down: ChevronDown,
  next: ChevronRight,
  help: CircleHelp,
  download: Download,
  essay: Feather,
  history: History,
  lock: LockKeyhole,
  menu: Menu,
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

export function AtlasIcon({ name, size = 18, compact }: IconProps) {
  const stroke = artwork[name];

  return stroke ? (
    <DrawIcon
      stroke={stroke}
      size={size}
      weight={1.65}
      compact={compact && strokes[compact]}
    />
  ) : (
    <Icon name={name} size={size} />
  );
}

export function FoldArrow() {
  return (
    <span className="st-fold-arrow" aria-hidden="true">
      <ChevronDown size={16} strokeWidth={1.65} />
    </span>
  );
}
