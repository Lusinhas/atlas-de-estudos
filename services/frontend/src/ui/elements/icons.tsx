import {
  AlarmClockOff,
  ArrowLeft,
  ArrowRight,
  AtSign,
  Book,
  Bookmark,
  BookmarkPlus,
  BookOpen,
  Check,
  CheckCheck,
  ChevronDown,
  ChevronRight,
  Circle,
  CircleAlert,
  CircleCheck,
  CircleHelp,
  CircleUserRound,
  Download,
  Eye,
  EyeOff,
  Feather,
  History,
  Info,
  KeyRound,
  Lightbulb,
  LockKeyhole,
  LogIn,
  LogOut,
  Mail,
  MailCheck,
  Menu,
  Minus,
  Plus,
  RefreshCw,
  ShieldCheck,
  Shuffle,
  Smartphone,
  Star,
  TriangleAlert,
  UserRound,
  UserRoundPlus,
  X,
} from "lucide-react";
import { artwork, DrawIcon, strokes } from "./symbols";

const icons = {
  arrow: ArrowRight,
  account: CircleUserRound,
  login: LogIn,
  back: ArrowLeft,
  book: Book,
  note: Lightbulb,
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
  phone: Smartphone,
  key: KeyRound,
  plus: Plus,
  minus: Minus,
  mail: Mail,
  mailed: MailCheck,
  success: CircleCheck,
  error: CircleAlert,
  user: UserRound,
  enroll: UserRoundPlus,
  shuffle: Shuffle,
  shield: ShieldCheck,
  refresh: RefreshCw,
  logout: LogOut,
  show: Eye,
  hide: EyeOff,
  dot: Circle,
  done: CheckCheck,
  later: BookmarkPlus,
  at: AtSign,
  untimed: AlarmClockOff,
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
