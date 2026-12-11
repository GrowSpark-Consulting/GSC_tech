/**
 * Icon registry. UI icons: Lucide (ISC licence). Social marks: Simple Icons (CC0).
 * Replaces the original theme icons, which are not reused (asset-replacement-plan §2.3).
 */
import { Check, ChevronDown, Clock, Clock3, Minus, Plus, ThumbsUp } from 'lucide';
import { siBehance, siDribbble, siInstagram, siYoutube } from 'simple-icons';

export type LucideNode = [string, Record<string, string | number | undefined>][];

export const STROKE_ICONS = {
  clock: Clock as LucideNode,
  time: Clock3 as LucideNode,
  check: Check as LucideNode,
  plus: Plus as LucideNode,
  minus: Minus as LucideNode,
  'arrow-down': ChevronDown as LucideNode,
  'thumbs-up': ThumbsUp as LucideNode,
};
export const BRAND_ICONS = {
  behance: siBehance,
  dribbble: siDribbble,
  instagram: siInstagram,
  youtube: siYoutube,
};

export type IconName = keyof typeof STROKE_ICONS | keyof typeof BRAND_ICONS;
export const ICON_NAMES = [...Object.keys(STROKE_ICONS), ...Object.keys(BRAND_ICONS)] as IconName[];
