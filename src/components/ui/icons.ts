/**
 * Icon registry. UI icons: Lucide (ISC licence). Social marks: Simple Icons (CC0).
 * Replaces the original theme icons, which are not reused (asset-replacement-plan §2.3).
 */
import { Check, ChevronDown, ChevronLeft, ChevronRight, CircleAlert, Clock, Clock3, Info, Layers, Mail, MapPin, Minus, Phone, Plus, ThumbsUp } from 'lucide';
import { siBehance, siDribbble, siGoogle, siInstagram, siYoutube } from 'simple-icons';

export type LucideNode = [string, Record<string, string | number | undefined>][];

export const STROKE_ICONS = {
  clock: Clock as LucideNode,
  time: Clock3 as LucideNode,
  check: Check as LucideNode,
  plus: Plus as LucideNode,
  minus: Minus as LucideNode,
  'arrow-down': ChevronDown as LucideNode,
  'chevron-left': ChevronLeft as LucideNode,
  'chevron-right': ChevronRight as LucideNode,
  'thumbs-up': ThumbsUp as LucideNode,
  alert: CircleAlert as LucideNode,
  info: Info as LucideNode,
  mail: Mail as LucideNode,
  phone: Phone as LucideNode,
  'map-pin': MapPin as LucideNode,
  layers: Layers as LucideNode,
};
/**
 * LinkedIn mark: Simple Icons removed it at LinkedIn's request and Lucide 1.x has no brand icons,
 * so the standard 24 × 24 "in" glyph is inlined. Use it only to link to the official profile.
 */
const siLinkedinMark = {
  title: 'LinkedIn',
  path: 'M20.447 20.452h-3.554v-5.569c0-1.328-.027-3.037-1.852-3.037-1.853 0-2.136 1.445-2.136 2.939v5.667H9.351V9h3.414v1.561h.046c.477-.9 1.637-1.85 3.37-1.85 3.601 0 4.267 2.37 4.267 5.455v6.286zM5.337 7.433a2.062 2.062 0 1 1 0-4.125 2.062 2.062 0 0 1 0 4.125zm1.782 13.019H3.555V9h3.564v11.452zM22.225 0H1.771C.792 0 0 .774 0 1.729v20.542C0 23.227.792 24 1.771 24h20.451C23.2 24 24 23.227 24 22.271V1.729C24 .774 23.2 0 22.222 0h.003z',
};

export const BRAND_ICONS = {
  linkedin: siLinkedinMark,
  behance: siBehance,
  dribbble: siDribbble,
  instagram: siInstagram,
  youtube: siYoutube,
  /** Review source label only (reviews carousel); never a claim of verification. */
  google: siGoogle,
};

export type IconName = keyof typeof STROKE_ICONS | keyof typeof BRAND_ICONS;
export const ICON_NAMES = [...Object.keys(STROKE_ICONS), ...Object.keys(BRAND_ICONS)] as IconName[];
