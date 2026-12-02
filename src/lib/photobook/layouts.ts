import { clamp, emptySlot, LIMITS, type Density, type LayoutId, type Orientation, type Page, type Sheet, type Slot } from "@/lib/photobook/types";
import { captionForDate } from "@/lib/photobook/date";
import { readAdjust } from "@/lib/photobook/adjust";

export type Area = { x: number; y: number; w: number; h: number };

export type LayoutDef = {
  id: LayoutId;
  name: string;
  hint: string;
  slots: number;
  areas: Area[];
};

function rowsOf(counts: number[]): Area[] {
  const band = 1 / counts.length;
  const areas: Area[] = [];
  counts.forEach((count, row) => {
    for (let col = 0; col < count; col += 1) {
      areas.push({ x: col / count, y: row * band, w: 1 / count, h: band });
    }
  });
  return areas;
}

function grid(cols: number, rows: number): Area[] {
  return rowsOf(Array.from({ length: rows }, () => cols));
}

export const LAYOUTS: LayoutDef[] = [
  {
    id: "one",
    name: "Full",
    hint: "One photograph",
    slots: 1,
    areas: [{ x: 0, y: 0, w: 1, h: 1 }],
  },
  {
    id: "half",
    name: "Half",
    hint: "One landscape on the top half",
    slots: 1,
    areas: [{ x: 0, y: 0, w: 1, h: 0.5 }],
  },
  {
    id: "two-cols",
    name: "Pair",
    hint: "Two side by side",
    slots: 2,
    areas: [
      { x: 0, y: 0, w: 0.5, h: 1 },
      { x: 0.5, y: 0, w: 0.5, h: 1 },
    ],
  },
  {
    id: "two-rows",
    name: "Stack",
    hint: "Two stacked",
    slots: 2,
    areas: [
      { x: 0, y: 0, w: 1, h: 0.5 },
      { x: 0, y: 0.5, w: 1, h: 0.5 },
    ],
  },
  {
    id: "three-feature",
    name: "Feature",
    hint: "Large photo and two",
    slots: 3,
    areas: [
      { x: 0, y: 0, w: 0.62, h: 1 },
      { x: 0.62, y: 0, w: 0.38, h: 0.5 },
      { x: 0.62, y: 0.5, w: 0.38, h: 0.5 },
    ],
  },
  {
    id: "three-banner",
    name: "Banner",
    hint: "Wide photo over two",
    slots: 3,
    areas: [
      { x: 0, y: 0, w: 1, h: 0.58 },
      { x: 0, y: 0.58, w: 0.5, h: 0.42 },
      { x: 0.5, y: 0.58, w: 0.5, h: 0.42 },
    ],
  },
  {
    id: "three-base",
    name: "Base",
    hint: "Two photos over a wide one",
    slots: 3,
    areas: [
      { x: 0, y: 0, w: 0.5, h: 0.42 },
      { x: 0.5, y: 0, w: 0.5, h: 0.42 },
      { x: 0, y: 0.42, w: 1, h: 0.58 },
    ],
  },
  {
    id: "three-cols",
    name: "3 cols",
    hint: "Three columns",
    slots: 3,
    areas: [
      { x: 0, y: 0, w: 1 / 3, h: 1 },
      { x: 1 / 3, y: 0, w: 1 / 3, h: 1 },
      { x: 2 / 3, y: 0, w: 1 / 3, h: 1 },
    ],
  },
  {
    id: "four",
    name: "Grid",
    hint: "Four photographs",
    slots: 4,
    areas: [
      { x: 0, y: 0, w: 0.5, h: 0.5 },
      { x: 0.5, y: 0, w: 0.5, h: 0.5 },
      { x: 0, y: 0.5, w: 0.5, h: 0.5 },
      { x: 0.5, y: 0.5, w: 0.5, h: 0.5 },
    ],
  },
  {
    id: "three-rows",
    name: "3 rows",
    hint: "Three photographs stacked",
    slots: 3,
    areas: grid(1, 3),
  },
  {
    id: "five-tall",
    name: "2+3",
    hint: "Two photos over three",
    slots: 5,
    areas: rowsOf([2, 3]),
  },
  {
    id: "five-wide",
    name: "3+2",
    hint: "Three photos over two",
    slots: 5,
    areas: rowsOf([3, 2]),
  },
  {
    id: "five-hero-tall",
    name: "1+4",
    hint: "One wide photo over four",
    slots: 5,
    areas: [
      { x: 0, y: 0, w: 1, h: 0.42 },
      { x: 0, y: 0.42, w: 0.5, h: 0.29 },
      { x: 0.5, y: 0.42, w: 0.5, h: 0.29 },
      { x: 0, y: 0.71, w: 0.5, h: 0.29 },
      { x: 0.5, y: 0.71, w: 0.5, h: 0.29 },
    ],
  },
  {
    id: "five-hero-wide",
    name: "1|4",
    hint: "One tall photo beside four",
    slots: 5,
    areas: [
      { x: 0, y: 0, w: 0.5, h: 1 },
      { x: 0.5, y: 0, w: 0.25, h: 0.5 },
      { x: 0.75, y: 0, w: 0.25, h: 0.5 },
      { x: 0.5, y: 0.5, w: 0.25, h: 0.5 },
      { x: 0.75, y: 0.5, w: 0.25, h: 0.5 },
    ],
  },
  {
    id: "six-tall",
    name: "Six",
    hint: "Two columns, three rows",
    slots: 6,
    areas: grid(2, 3),
  },
  {
    id: "six-wide",
    name: "Six",
    hint: "Three columns, two rows",
    slots: 6,
    areas: grid(3, 2),
  },
  {
    id: "seven-tall",
    name: "2+3+2",
    hint: "Two, then three, then two",
    slots: 7,
    areas: rowsOf([2, 3, 2]),
  },
  {
    id: "seven-wide",
    name: "4+3",
    hint: "Four photos over three",
    slots: 7,
    areas: rowsOf([4, 3]),
  },
  {
    id: "eight-tall",
    name: "Eight",
    hint: "Two columns, four rows",
    slots: 8,
    areas: grid(2, 4),
  },
  {
    id: "eight-wide",
    name: "Eight",
    hint: "Four columns, two rows",
    slots: 8,
    areas: grid(4, 2),
  },
];

export const LAYOUT_BY_ID: Record<LayoutId, LayoutDef> = Object.fromEntries(
  LAYOUTS.map((layout) => [layout.id, layout]),
) as Record<LayoutId, LayoutDef>;

const DENSITY_LAYOUT: Record<Density, LayoutId> = {
  1: "one",
  2: "two-cols",
  3: "three-feature",
  4: "four",
};

export function areasFor(
  layoutId: LayoutId,
  split: number | null | undefined,
  splitL?: number | null,
  splitR?: number | null,
  splitW?: number | null,
): Area[] {
  const base = LAYOUT_BY_ID[layoutId].areas;
  const has = typeof split === "number" && Number.isFinite(split);
  const hasL = typeof splitL === "number" && Number.isFinite(splitL);
  const hasR = typeof splitR === "number" && Number.isFinite(splitR);
  const hasW = typeof splitW === "number" && Number.isFinite(splitW);
  if (!has && !hasL && !hasR && !hasW) return base;
  const s = clamp(
    has ? (split as number) : layoutId === "three-banner" ? 0.58 : layoutId === "three-base" ? 0.42 : 0.5,
    0.18,
    0.82,
  );
  const width = clamp(hasW ? (splitW as number) : 0.5, 0.18, 0.82);
  if (layoutId === "two-cols") {
    return [
      { x: 0, y: 0, w: s, h: 1 },
      { x: s, y: 0, w: 1 - s, h: 1 },
    ];
  }
  if (layoutId === "two-rows") {
    return [
      { x: 0, y: 0, w: 1, h: s },
      { x: 0, y: s, w: 1, h: 1 - s },
    ];
  }
  if (layoutId === "three-banner") {
    const rest = 1 - s;
    const left = rest * clamp(hasL ? (splitL as number) : 1, 0.2, 1);
    const right = rest * clamp(hasR ? (splitR as number) : 1, 0.2, 1);
    return [
      { x: 0, y: 0, w: 1, h: s },
      { x: 0, y: s, w: width, h: left },
      { x: width, y: s, w: 1 - width, h: right },
    ];
  }
  if (layoutId === "three-base") {
    const left = s * clamp(hasL ? (splitL as number) : 1, 0.2, 1);
    const right = s * clamp(hasR ? (splitR as number) : 1, 0.2, 1);
    return [
      { x: 0, y: 0, w: width, h: left },
      { x: width, y: 0, w: 1 - width, h: right },
      { x: 0, y: s, w: 1, h: 1 - s },
    ];
  }
  if (layoutId === "four") {
    const right = clamp(hasR ? (splitR as number) : s, 0.18, 0.82);
    return [
      { x: 0, y: 0, w: width, h: s },
      { x: width, y: 0, w: 1 - width, h: right },
      { x: 0, y: s, w: width, h: 1 - s },
      { x: width, y: right, w: 1 - width, h: 1 - right },
    ];
  }
  return base;
}

export function splitAxis(layoutId: LayoutId): "x" | "y" | null {
  if (layoutId === "two-cols") return "x";
  if (layoutId === "two-rows" || layoutId === "three-banner" || layoutId === "three-base" || layoutId === "four") return "y";
  return null;
}

const CLASSIC_LAYOUTS: LayoutId[] = ["one", "two-rows", "three-banner", "three-base", "four"];

export function layoutsForSheet(sheet: Sheet, orientation: Orientation): LayoutId[] {
  if (sheet !== "12x18") return CLASSIC_LAYOUTS;
  if (orientation === "portrait") {
    return [
      "one",
      "two-rows",
      "two-cols",
      "three-banner",
      "three-base",
      "three-rows",
      "four",
      "five-tall",
      "five-hero-tall",
      "six-tall",
      "seven-tall",
      "eight-tall",
    ];
  }
  return [
    "one",
    "two-rows",
    "two-cols",
    "three-banner",
    "three-base",
    "three-cols",
    "four",
    "five-wide",
    "five-hero-wide",
    "six-wide",
    "seven-wide",
    "eight-wide",
  ];
}

export function defaultLayout(count: Density): LayoutId {
  return DENSITY_LAYOUT[count];
}

export function makePage(layoutId: LayoutId): Page {
  const layout = LAYOUT_BY_ID[layoutId];
  return {
    id: crypto.randomUUID(),
    layout: layoutId,
    slots: Array.from({ length: layout.slots }, () => emptySlot()),
  };
}

function asSlot(value: unknown): Slot {
  if (!value || typeof value !== "object") return emptySlot();
  const slot = value as Partial<Slot>;
  const taken = typeof slot.takenAt === "number" && Number.isFinite(slot.takenAt) ? slot.takenAt : null;
  const noCaption = slot.noCaption === true;
  const raw = typeof slot.caption === "string" ? slot.caption.slice(0, 140) : "";
  return {
    photoId: typeof slot.photoId === "string" ? slot.photoId : null,
    caption: (noCaption ? "" : captionForDate(raw, taken)).slice(0, 140),
    takenAt: taken,
    zoom: clamp(Number(slot.zoom) || 1, LIMITS.zoom.min, LIMITS.zoom.max),
    panX: clamp(Number(slot.panX) || 0, -1, 1),
    panY: clamp(Number(slot.panY) || 0, -1, 1),
    turn: slot.turn === 1 || slot.turn === 2 || slot.turn === 3 ? slot.turn : 0,
    yearOnly: noCaption ? false : slot.yearOnly === true,
    noCaption,
    adjust: readAdjust(slot.adjust),
  };
}

export function withLayout(page: Page, layoutId: LayoutId): Page {
  const layout = LAYOUT_BY_ID[layoutId];
  const slots = (page.slots ?? []).slice(0, layout.slots).map((slot) => asSlot(slot));
  while (slots.length < layout.slots) slots.push(emptySlot());
  const same = page.layout === layoutId;
  return {
    ...page,
    layout: layoutId,
    slots,
    locked: page.locked === true ? true : undefined,
    split: same ? (page.split ?? null) : null,
    splitL: same ? (page.splitL ?? null) : null,
    splitR: same ? (page.splitR ?? null) : null,
    splitW: same ? (page.splitW ?? null) : null,
  };
}
