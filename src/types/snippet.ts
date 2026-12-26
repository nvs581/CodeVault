export type SupportedLanguage =
  | "html"
  | "css"
  | "javascript"
  | "typescript"
  | "php"
  | "json"
  | "sql"
  | "xml"
  | "python"
  | "bash"
  | (string & {});

export interface CodeSnippet {
  id: string;
  title: string;
  description: string;
  language: SupportedLanguage;
  categoryId: string | null;
  code: string;
  tags: string[];
  isFavorite: boolean;
  createdAt: string;
  updatedAt: string;
}

export type CreateSnippetInput = Omit<
  CodeSnippet,
  "id" | "createdAt" | "updatedAt"
>;

export type UpdateSnippetInput = Partial<CreateSnippetInput>;

export interface Category {
  id: string;
  name: string;
  language: SupportedLanguage;
  isCustom: boolean;
  createdAt: string;
}

export interface UserPreferences {
  theme: "light" | "dark" | "system";
  editorFontSize: number;
  editorTabSize: number;
  editorWordWrap: boolean;
}

export type StorageMode = "guest" | "cloud";

export type SnippetSortBy = "updatedAt" | "createdAt" | "title";

export interface SnippetFilter {
  search: string;
  language: string;
  categoryId: string;
  favoritesOnly: boolean;
  sortBy: SnippetSortBy;
}

export interface CssCompressionOptions {
  preserveComments: boolean;
  mergeRules: boolean;
  minifyShorthands: boolean;
  lineBreakAfterRule: boolean;
}

export interface CssProcessStats {
  originalBytes: number;
  processedBytes: number;
  savedBytes: number;
  savedPercent: number;
}

export interface CssProcessResult {
  output: string;
  stats: CssProcessStats;
}
