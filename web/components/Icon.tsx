/**
 * @see https://lucide.dev/guide/packages/lucide-react
 */
import {
  AppWindow,
  ArrowLeft,
  ChevronDown,
  ChevronRight,
  ChevronsUpDown,
  Columns3,
  Download,
  Eye,
  FileText,
  Folder,
  FolderPlus,
  ListFilter,
  PanelLeft,
  Pencil,
  Plus,
  RefreshCw,
  Search,
  SquareArrowOutUpRight,
  Table2,
  Trash2,
  Upload,
  User,
  X,
} from "lucide-react";

/** Lucide icons by their purpose. */
const ICONS = {
  back: ArrowLeft,
  browser: AppWindow,
  chevron: ChevronRight,
  choose: ChevronsUpDown,
  close: X,
  columns: Columns3,
  download: Download,
  edit: Pencil,
  expand: ChevronDown,
  filters: ListFilter,
  folder: Folder,
  newFolder: FolderPlus,
  note: FileText,
  panel: PanelLeft,
  plus: Plus,
  read: Eye,
  reveal: SquareArrowOutUpRight,
  search: Search,
  sync: RefreshCw,
  table: Table2,
  trash: Trash2,
  upload: Upload,
  user: User,
} as const;

/** Name of an icon. */
export type IconName = keyof typeof ICONS;

/** Properties of an icon. */
interface IconProps {
  name: IconName;
  className?: string;
}

/** Decorative icon in the color of the text. */
export function Icon({ name, className = "" }: IconProps) {
  const Drawing = ICONS[name];
  return <Drawing className={`size-4 shrink-0 ${className}`} />;
}
