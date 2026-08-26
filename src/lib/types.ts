export interface ColorSwatch {
  name: string;
  hex: string;
}

export interface FurnitureSuggestion {
  item: string;
  description: string;
  approxDimensions: string;
  materials: string;
  /** A plain search phrase (e.g. "walnut mid-century sideboard"), not a real product link — the app builds a search URL from this. */
  searchQuery: string;
}

export interface DesignResult {
  roomType: string;
  style: string;
  concept: string;
  colorPalette: ColorSwatch[];
  furniture: FurnitureSuggestion[];
  materials: string[];
  lighting: string[];
}

export const STYLE_OPTIONS = [
  "Scandinavian",
  "Modern minimalist",
  "Mid-century modern",
  "Industrial",
  "Bohemian",
  "Coastal",
  "Traditional",
  "Japandi",
] as const;
