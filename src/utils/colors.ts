import type { CategoryColor } from '../types/prompt';

export const CATEGORY_COLORS: CategoryColor[] = [
  'indigo',
  'emerald',
  'amber',
  'rose',
  'violet',
  'sky',
  'teal',
  'orange',
];

export const CATEGORY_STYLE_MAP: Record<
  CategoryColor,
  { dot: string; darkDot: string; darkBadge: string; lightBadge: string }
> = {
  // Spiced Terracotta / AMOLED Luminous Coral (Teaching & Tutoring)
  indigo: {
    dot: 'bg-[#C84B31]',
    darkDot: 'bg-[#E86A42]',
    darkBadge: 'bg-[#E86A42]/14 text-[#FF9E80] border-[#E86A42]/35',
    lightBadge: 'bg-[#C84B31]/12 text-[#99341F] border-[#C84B31]/30',
  },
  // Botanical Sage / AMOLED Jade
  emerald: {
    dot: 'bg-[#3B6E52]',
    darkDot: 'bg-[#45B87A]',
    darkBadge: 'bg-[#45B87A]/14 text-[#7FE3AB] border-[#45B87A]/35',
    lightBadge: 'bg-[#3B6E52]/12 text-[#29503A] border-[#3B6E52]/30',
  },
  // Antique Saffron / AMOLED Honey Gold
  amber: {
    dot: 'bg-[#B87D14]',
    darkDot: 'bg-[#E5A93C]',
    darkBadge: 'bg-[#E5A93C]/14 text-[#F5CB75] border-[#E5A93C]/35',
    lightBadge: 'bg-[#B87D14]/12 text-[#7A5108] border-[#B87D14]/30',
  },
  // Mulberry Crimson / AMOLED Velvet Rose
  rose: {
    dot: 'bg-[#9E2A3B]',
    darkDot: 'bg-[#E05268]',
    darkBadge: 'bg-[#E05268]/14 text-[#F896A5] border-[#E05268]/35',
    lightBadge: 'bg-[#9E2A3B]/10 text-[#7D1E2C] border-[#9E2A3B]/25',
  },
  // Rich Fig Plum / AMOLED Orchid
  violet: {
    dot: 'bg-[#7A3E65]',
    darkDot: 'bg-[#B88CE8]',
    darkBadge: 'bg-[#B88CE8]/14 text-[#D9BDF7] border-[#B88CE8]/35',
    lightBadge: 'bg-[#7A3E65]/12 text-[#5E2D4D] border-[#7A3E65]/30',
  },
  // Olive Moss / AMOLED Chartreuse
  sky: {
    dot: 'bg-[#5A6E35]',
    darkDot: 'bg-[#93B85A]',
    darkBadge: 'bg-[#93B85A]/14 text-[#C1E38D] border-[#93B85A]/35',
    lightBadge: 'bg-[#5A6E35]/12 text-[#3F4F22] border-[#5A6E35]/30',
  },
  // Warm Verdigris / AMOLED Seafoam
  teal: {
    dot: 'bg-[#2E6B62]',
    darkDot: 'bg-[#49B6A8]',
    darkBadge: 'bg-[#49B6A8]/14 text-[#82E3D7] border-[#49B6A8]/35',
    lightBadge: 'bg-[#2E6B62]/12 text-[#1E4D46] border-[#2E6B62]/30',
  },
  // Burnt Ochre / AMOLED Apricot
  orange: {
    dot: 'bg-[#B55924]',
    darkDot: 'bg-[#E88D42]',
    darkBadge: 'bg-[#E88D42]/14 text-[#FFB980] border-[#E88D42]/35',
    lightBadge: 'bg-[#B55924]/12 text-[#853D13] border-[#B55924]/30',
  },
};
