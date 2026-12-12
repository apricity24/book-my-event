import {
  Drama,
  Laugh,
  Mic2,
  Music,
  PartyPopper,
  Trophy,
  Wrench,
  type LucideIcon,
} from 'lucide-react';
import type { Category } from '../api/types';

export const CATEGORY_ICONS: Record<Category, LucideIcon> = {
  concert: Music,
  conference: Mic2,
  sports: Trophy,
  theatre: Drama,
  comedy: Laugh,
  festival: PartyPopper,
  workshop: Wrench,
};
