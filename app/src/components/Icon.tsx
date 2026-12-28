import {
  Activity,
  BookOpen,
  CloudRain,
  FileText,
  Focus,
  Layers,
  Route,
  ScanFace,
  Shield,
  Wind,
} from 'lucide-react';
import type { IconName } from '../types';

const ICONS = {
  'scan-face': ScanFace,
  'cloud-rain': CloudRain,
  wind: Wind,
  shield: Shield,
  focus: Focus,
  activity: Activity,
  layers: Layers,
  route: Route,
  'book-open': BookOpen,
  'file-text': FileText,
} satisfies Record<IconName, typeof Activity>;

export function AssessmentIcon({ name, className }: { name: IconName; className?: string }) {
  const Icon = ICONS[name];
  return <Icon aria-hidden="true" className={className} strokeWidth={1.7} />;
}
