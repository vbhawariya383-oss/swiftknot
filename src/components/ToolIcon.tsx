import {
  Binary,
  Braces,
  Calculator,
  CalendarClock,
  CaseSensitive,
  FileImage,
  FileText,
  FlipHorizontal,
  HeartPulse,
  ImageDown,
  KeyRound,
  Palette,
  Percent,
  QrCode,
  Ruler,
  Scaling,
  Wrench,
  type LucideIcon,
} from 'lucide-react';
import type { ToolCategoryId } from '../data/toolsCatalog';

const TOOL_ICON_MAP: Record<string, LucideIcon> = {
  'image-compressor': ImageDown,
  'image-resizer': Scaling,
  'image-format-converter': FileImage,
  'word-counter': FileText,
  'case-converter': CaseSensitive,
  'text-reverser': FlipHorizontal,
  'json-formatter': Braces,
  'base64-encoder-decoder': Binary,
  'age-calculator': CalendarClock,
  'percentage-calculator': Percent,
  'bmi-calculator': HeartPulse,
  'unit-converter': Ruler,
  'qr-code-generator': QrCode,
  'password-generator': KeyRound,
  'color-picker': Palette,
};

const CATEGORY_ICON_MAP: Record<ToolCategoryId | 'pdf', LucideIcon> = {
  image: FileImage,
  text: FileText,
  calculator: Calculator,
  utility: Wrench,
  pdf: FileText,
};

export function ToolIcon({
  slug,
  className = 'h-5 w-5',
}: {
  slug: string;
  className?: string;
}) {
  const Icon = TOOL_ICON_MAP[slug] || Wrench;
  return <Icon className={className} aria-hidden="true" />;
}

export function CategoryIcon({
  category,
  className = 'h-5 w-5',
}: {
  category: ToolCategoryId | 'pdf';
  className?: string;
}) {
  const Icon = CATEGORY_ICON_MAP[category] || Wrench;
  return <Icon className={className} aria-hidden="true" />;
}
