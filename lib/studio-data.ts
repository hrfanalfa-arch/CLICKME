export type FilterDef = { name: string; css: string };
export type LayoutKind = "strip" | "grid" | "mosaic" | "polaroid" | "cinematic";
export interface LayoutDef {
  id: string;
  name: string;
  kind: LayoutKind;
  cols: number;
  maxPhotos: number;
}
export interface TemplateDef {
  id: string;
  name: string;
  background: string;
  border: string;
  ink: string;
  accent: string;
  font: string;
}

/* ── 36 PHOTO FILTERS ── */
export const FILTERS: FilterDef[] = [
  { name: "Original", css: "none" },
  { name: "Soft", css: "brightness(1.08) contrast(.92) saturate(.85)" },
  { name: "Warm", css: "sepia(.18) saturate(1.2) brightness(1.04)" },
  { name: "Vintage", css: "sepia(.35) contrast(.9) saturate(.75)" },
  { name: "Mono", css: "grayscale(1)" },
  { name: "Dreamy", css: "brightness(1.12) saturate(.72) contrast(.88)" },
  { name: "Noir", css: "grayscale(1) contrast(1.3) brightness(.9)" },
  { name: "Fade", css: "contrast(.8) brightness(1.15) saturate(.7) sepia(.1)" },
  { name: "Sunset", css: "sepia(.4) saturate(1.6) hue-rotate(-10deg) brightness(1.05)" },
  { name: "Ocean", css: "hue-rotate(160deg) saturate(1.3) brightness(1.02)" },
  { name: "Forest", css: "hue-rotate(90deg) saturate(1.2) contrast(.95)" },
  { name: "Rose", css: "hue-rotate(320deg) saturate(1.3) brightness(1.05)" },
  { name: "Cool", css: "hue-rotate(180deg) saturate(.9) contrast(1.05)" },
  { name: "Crisp", css: "contrast(1.15) saturate(1.2) brightness(1.02)" },
  { name: "Matte", css: "contrast(.85) brightness(1.1) saturate(.8)" },
  { name: "Golden", css: "sepia(.5) saturate(1.4) brightness(1.06) hue-rotate(-15deg)" },
  { name: "Silver", css: "grayscale(.8) contrast(1.1) brightness(1.05)" },
  { name: "Sepia", css: "sepia(.8) contrast(.95)" },
  { name: "Teal", css: "hue-rotate(140deg) saturate(1.4) brightness(1.05)" },
  { name: "Violet", css: "hue-rotate(260deg) saturate(1.2)" },
  { name: "Cherry", css: "hue-rotate(300deg) saturate(1.5) brightness(1.05)" },
  { name: "Lime", css: "hue-rotate(60deg) saturate(1.3)" },
  { name: "Neon", css: "contrast(1.3) saturate(1.8) brightness(1.05)" },
  { name: "Pastel", css: "saturate(.6) brightness(1.15) contrast(.9)" },
  { name: "Midnight", css: "brightness(.75) contrast(1.15) saturate(.8) hue-rotate(200deg)" },
  { name: "Dusk", css: "sepia(.3) hue-rotate(280deg) brightness(.9) contrast(1.05)" },
  { name: "Polaroid", css: "brightness(1.1) contrast(.85) saturate(.9) sepia(.15)" },
  { name: "Film", css: "contrast(1.1) saturate(.85) brightness(.98) sepia(.1)" },
  { name: "Retro", css: "sepia(.45) contrast(.88) saturate(1.1) brightness(1.02)" },
  { name: "Cyber", css: "hue-rotate(220deg) saturate(1.6) contrast(1.15)" },
  { name: "Sakura", css: "hue-rotate(330deg) saturate(1.2) brightness(1.08) contrast(.92)" },
  { name: "Amber", css: "sepia(.55) saturate(1.5) brightness(1.05) hue-rotate(-20deg)" },
  { name: "Frost", css: "hue-rotate(190deg) saturate(.7) brightness(1.15) contrast(.9)" },
  { name: "Sand", css: "sepia(.35) saturate(1.1) brightness(1.08)" },
  { name: "HDR", css: "contrast(1.25) saturate(1.3) brightness(1.05)" },
  { name: "Bleach", css: "contrast(1.2) brightness(1.2) saturate(.6)" },
];

/* ── 24 PHOTOBOOTH LAYOUTS ── */
export const LAYOUTS: LayoutDef[] = [
  { id: "strip4", name: "Classic Strip", kind: "strip", cols: 1, maxPhotos: 4 },
  { id: "strip6", name: "Long Strip", kind: "strip", cols: 1, maxPhotos: 6 },
  { id: "strip2", name: "Mini Strip", kind: "strip", cols: 1, maxPhotos: 2 },
  { id: "strip3", name: "Trio Strip", kind: "strip", cols: 1, maxPhotos: 3 },
  { id: "film", name: "Filmstrip", kind: "strip", cols: 1, maxPhotos: 6 },
  { id: "grid2", name: "Duo Grid", kind: "grid", cols: 2, maxPhotos: 2 },
  { id: "grid3", name: "Wide Trio", kind: "grid", cols: 3, maxPhotos: 3 },
  { id: "grid4", name: "Grid 2×2", kind: "grid", cols: 2, maxPhotos: 4 },
  { id: "grid6", name: "Grid 3×2", kind: "grid", cols: 3, maxPhotos: 6 },
  { id: "grid8", name: "Grid 4×2", kind: "grid", cols: 4, maxPhotos: 8 },
  { id: "grid9", name: "Grid 3×3", kind: "grid", cols: 3, maxPhotos: 9 },
  { id: "sheet", name: "Contact Sheet", kind: "grid", cols: 4, maxPhotos: 8 },
  { id: "mos4", name: "Mosaic Square", kind: "mosaic", cols: 2, maxPhotos: 4 },
  { id: "mos6", name: "Mosaic Wide", kind: "mosaic", cols: 3, maxPhotos: 6 },
  { id: "mos5", name: "Mosaic Center", kind: "mosaic", cols: 2, maxPhotos: 5 },
  { id: "bento", name: "Bento Box", kind: "mosaic", cols: 2, maxPhotos: 4 },
  { id: "heart", name: "Heart Collage", kind: "mosaic", cols: 2, maxPhotos: 4 },
  { id: "pol1", name: "Polaroid Single", kind: "polaroid", cols: 1, maxPhotos: 1 },
  { id: "pol2", name: "Polaroid Pair", kind: "polaroid", cols: 2, maxPhotos: 2 },
  { id: "pol3", name: "Polaroid Trio", kind: "polaroid", cols: 3, maxPhotos: 3 },
  { id: "pol4", name: "Polaroid Quad", kind: "polaroid", cols: 2, maxPhotos: 4 },
  { id: "cine1", name: "Cinematic", kind: "cinematic", cols: 1, maxPhotos: 1 },
  { id: "cine2", name: "Cinematic Duo", kind: "cinematic", cols: 2, maxPhotos: 2 },
  { id: "cine3", name: "Cinematic Trio", kind: "cinematic", cols: 3, maxPhotos: 3 },
];

/* ── 52 COVER TEMPLATES ── */
export const TEMPLATES: TemplateDef[] = [
  // Cream neutrals
  { id: "cream", name: "Cream Classic", background: "#f5e9e3", border: "#e7d5cc", ink: "#766763", accent: "#c9a99f", font: "Arial" },
  { id: "ivory", name: "Ivory Minimal", background: "#fffdf9", border: "#dedbd4", ink: "#625d56", accent: "#d8d0c6", font: "Arial" },
  { id: "sand", name: "Sandstone", background: "#f0e6da", border: "#d4bfa8", ink: "#6b5a47", accent: "#c2a98c", font: "Georgia" },
  { id: "taupe", name: "Taupe", background: "#ece4dd", border: "#d6c8bd", ink: "#574e48", accent: "#b6a69a", font: "Arial" },
  { id: "oat", name: "Oat", background: "#f4efe7", border: "#e0d5c5", ink: "#6d645a", accent: "#c9bbaa", font: "Trebuchet MS" },
  { id: "biscuit", name: "Biscuit", background: "#f1e5d8", border: "#dcc7b2", ink: "#6a5545", accent: "#c4a98e", font: "Georgia" },
  // Rose / pink
  { id: "rose", name: "Rose", background: "#f7e2e3", border: "#e9b9b6", ink: "#9b6668", accent: "#d99a9c", font: "Arial" },
  { id: "blush", name: "Blush", background: "#fbeceb", border: "#f0ccc9", ink: "#a47072", accent: "#e0a9a8", font: "Arial" },
  { id: "berry", name: "Berry", background: "#f3d9db", border: "#e0aeb3", ink: "#8e5a60", accent: "#cc878e", font: "Georgia" },
  { id: "peony", name: "Peony", background: "#f9e7ec", border: "#edc4d2", ink: "#966270", accent: "#dc9eaf", font: "Trebuchet MS" },
  { id: "gum", name: "Bubblegum", background: "#fdeef1", border: "#f5cdd8", ink: "#a86a80", accent: "#e8a8ba", font: "Arial" },
  { id: "flamingo", name: "Flamingo", background: "#fbdde0", border: "#efb4bb", ink: "#9c5c62", accent: "#dd8f98", font: "Arial" },
  // Lavender / purple
  { id: "lavender", name: "Lavender", background: "#eee9f5", border: "#d8c9e8", ink: "#766b8a", accent: "#bfa9d6", font: "Arial" },
  { id: "lilac", name: "Lilac", background: "#f0ecf9", border: "#dcd2ee", ink: "#7a6f96", accent: "#c4b7e0", font: "Georgia" },
  { id: "iris", name: "Iris", background: "#e6e0f2", border: "#c9bce2", ink: "#6b6184", accent: "#a89ac8", font: "Arial" },
  { id: "wisteria", name: "Wisteria", background: "#f1ecf7", border: "#dfd4ea", ink: "#7d7290", accent: "#c6b9d8", font: "Trebuchet MS" },
  { id: "mauve", name: "Mauve", background: "#efe6f0", border: "#dcc7de", ink: "#7c6680", accent: "#c3a2c6", font: "Arial" },
  { id: "orchid", name: "Orchid", background: "#f3eaf6", border: "#e2cde8", ink: "#8a6f93", accent: "#cca9d4", font: "Georgia" },
  // Mint / green
  { id: "mint", name: "Mint", background: "#e8f0e8", border: "#cbdccf", ink: "#617c69", accent: "#a2bfa9", font: "Arial" },
  { id: "sage", name: "Sage", background: "#e9f0ea", border: "#cfdec9", ink: "#657c66", accent: "#a9c0a4", font: "Georgia" },
  { id: "eucalyptus", name: "Eucalyptus", background: "#e3eee6", border: "#c5dbc9", ink: "#5c7a64", accent: "#9abba2", font: "Arial" },
  { id: "pistachio", name: "Pistachio", background: "#eef3e9", border: "#d7e2cc", ink: "#6c8060", accent: "#b3c4a6", font: "Trebuchet MS" },
  { id: "fern", name: "Fern", background: "#e6efe4", border: "#c9dec4", ink: "#5f7c59", accent: "#9dbb98", font: "Arial" },
  { id: "olive", name: "Olive", background: "#eef0e4", border: "#d9dcc4", ink: "#6d704f", accent: "#b6ba93", font: "Georgia" },
  // Ocean / blue
  { id: "sky", name: "Sky", background: "#e6eef5", border: "#c9d9e8", ink: "#5d7188", accent: "#9db8d0", font: "Arial" },
  { id: "powder", name: "Powder", background: "#eaf1f7", border: "#d1dfec", ink: "#657a92", accent: "#a5bcd2", font: "Georgia" },
  { id: "periwinkle", name: "Periwinkle", background: "#e8eaf5", border: "#ccd0e6", ink: "#62688a", accent: "#9ea4c8", font: "Arial" },
  { id: "denim", name: "Denim", background: "#e2eaf2", border: "#c2d2e2", ink: "#566a80", accent: "#93abc4", font: "Trebuchet MS" },
  { id: "lagoon", name: "Lagoon", background: "#e2eff2", border: "#c2dde2", ink: "#567078", accent: "#93bcc4", font: "Arial" },
  { id: "mist", name: "Mist", background: "#eaeff2", border: "#d2dde2", ink: "#66757c", accent: "#a6b8bf", font: "Georgia" },
  // Sunset / orange
  { id: "peach", name: "Peach", background: "#faebe3", border: "#efd0c0", ink: "#9c6a54", accent: "#dfac93", font: "Arial" },
  { id: "apricot", name: "Apricot", background: "#faeadc", border: "#efd0b8", ink: "#9c6f4e", accent: "#dfad85", font: "Georgia" },
  { id: "coral", name: "Coral", background: "#f9e2dc", border: "#eec1b4", ink: "#9c5f52", accent: "#dc9385", font: "Arial" },
  { id: "amber", name: "Amber", background: "#f7ead9", border: "#ebd1ae", ink: "#967040", accent: "#d6ac72", font: "Trebuchet MS" },
  { id: "marigold", name: "Marigold", background: "#f8eeda", border: "#ecd9ae", ink: "#95733c", accent: "#d5b46e", font: "Arial" },
  { id: "terracotta", name: "Terracotta", background: "#f6e2d8", border: "#e8c0ac", ink: "#93604a", accent: "#d49b82", font: "Georgia" },
  // Mono / black-white
  { id: "noir", name: "Noir", background: "#f0f0f0", border: "#d4d4d4", ink: "#3a3a3a", accent: "#9e9e9e", font: "Arial" },
  { id: "graphite", name: "Graphite", background: "#e8e8e8", border: "#c9c9c9", ink: "#333333", accent: "#8f8f8f", font: "Arial" },
  { id: "pearl", name: "Pearl", background: "#fafafa", border: "#e2e2e2", ink: "#444444", accent: "#aaaaaa", font: "Georgia" },
  { id: "charcoal", name: "Charcoal", background: "#e2e2e2", border: "#bfbfbf", ink: "#2c2c2c", accent: "#858585", font: "Arial" },
  { id: "slate", name: "Slate", background: "#ececec", border: "#cfcfcf", ink: "#3f3f3f", accent: "#979797", font: "Trebuchet MS" },
  { id: "ivorynoir", name: "Ivory Noir", background: "#f7f7f5", border: "#dddcd8", ink: "#3c3b39", accent: "#a3a19b", font: "Arial" },
  // Vintage
  { id: "sepia", name: "Sepia", background: "#f0e6d8", border: "#d9c5a8", ink: "#6b5942", accent: "#c0a681", font: "Georgia" },
  { id: "oldpaper", name: "Old Paper", background: "#f3e9d9", border: "#dfccae", ink: "#6e5c44", accent: "#c8b089", font: "Times New Roman" },
  { id: "faded", name: "Faded", background: "#efe7de", border: "#d8c8b8", ink: "#6a5d51", accent: "#bfab99", font: "Georgia" },
  { id: "antique", name: "Antique", background: "#f1e8dc", border: "#dccab2", ink: "#6d5c46", accent: "#c5ac8e", font: "Times New Roman" },
  { id: "rustic", name: "Rustic", background: "#efe4d6", border: "#d7c0a4", ink: "#68553e", accent: "#bfa27e", font: "Arial" },
  // Festive
  { id: "confetti", name: "Confetti", background: "#f5ebf0", border: "#e0c8d6", ink: "#7a5c6a", accent: "#c99ab2", font: "Arial" },
  { id: "party", name: "Party", background: "#f0e9f5", border: "#d8c8e2", ink: "#6d5c7a", accent: "#b99ac9", font: "Trebuchet MS" },
  { id: "neonpop", name: "Neon Pop", background: "#f2e8f8", border: "#dcc4ea", ink: "#6a4a80", accent: "#b98ed0", font: "Arial" },
  { id: "tropical", name: "Tropical", background: "#eaf2e8", border: "#c8d8c4", ink: "#5c725a", accent: "#97b890", font: "Georgia" },
  { id: "galaxy", name: "Galaxy", background: "#e9e6f4", border: "#c8c0de", ink: "#5e547a", accent: "#9c8fc0", font: "Arial" },
];

export const STICKERS = ["♡", "✿", "★", "☁", "୨୧", "✦", "☺", "♥", "✧", "❀", "☾", "✎", "⚘", "❁", "✽", "♫"];
