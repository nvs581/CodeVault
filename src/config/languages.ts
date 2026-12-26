import type { Category } from "@/types/snippet";

export interface LanguageConfig {
  id: string;
  label: string;
  shortLabel: string;
  extension: string;
  color: string;
  defaultCategories: string[];
}

export const SUPPORTED_LANGUAGES: LanguageConfig[] = [
  {
    id: "html",
    label: "HTML",
    shortLabel: "HTML",
    extension: ".html",
    color: "bg-orange-500/15 text-orange-600 dark:text-orange-400 border-orange-500/30",
    defaultCategories: ["Structure", "Forms", "Components", "Templates"],
  },
  {
    id: "css",
    label: "CSS",
    shortLabel: "CSS",
    extension: ".css",
    color: "bg-sky-500/15 text-sky-600 dark:text-sky-400 border-sky-500/30",
    defaultCategories: ["Layout", "Components", "Utilities", "Animations", "Responsive"],
  },
  {
    id: "javascript",
    label: "JavaScript",
    shortLabel: "JS",
    extension: ".js",
    color: "bg-amber-500/15 text-amber-600 dark:text-amber-400 border-amber-500/30",
    defaultCategories: ["Functions", "DOM Manipulation", "Events", "Utilities"],
  },
  {
    id: "typescript",
    label: "TypeScript",
    shortLabel: "TS",
    extension: ".ts",
    color: "bg-blue-500/15 text-blue-600 dark:text-blue-400 border-blue-500/30",
    defaultCategories: ["Types", "Interfaces", "Functions", "Utilities"],
  },
  {
    id: "php",
    label: "PHP",
    shortLabel: "PHP",
    extension: ".php",
    color: "bg-indigo-500/15 text-indigo-600 dark:text-indigo-400 border-indigo-500/30",
    defaultCategories: ["Functions", "WordPress Hooks", "Classes", "Utilities"],
  },
  {
    id: "json",
    label: "JSON",
    shortLabel: "JSON",
    extension: ".json",
    color: "bg-emerald-500/15 text-emerald-600 dark:text-emerald-400 border-emerald-500/30",
    defaultCategories: ["Configurations", "API Responses", "Data Structures"],
  },
  {
    id: "sql",
    label: "SQL",
    shortLabel: "SQL",
    extension: ".sql",
    color: "bg-purple-500/15 text-purple-600 dark:text-purple-400 border-purple-500/30",
    defaultCategories: ["Queries", "Joins", "Tables", "Procedures"],
  },
  {
    id: "xml",
    label: "XML",
    shortLabel: "XML",
    extension: ".xml",
    color: "bg-rose-500/15 text-rose-600 dark:text-rose-400 border-rose-500/30",
    defaultCategories: ["Schemas", "Configurations", "Feeds", "Templates"],
  },
  {
    id: "python",
    label: "Python",
    shortLabel: "PY",
    extension: ".py",
    color: "bg-teal-500/15 text-teal-600 dark:text-teal-400 border-teal-500/30",
    defaultCategories: ["Functions", "Scripts", "Data Processing", "Utilities"],
  },
  {
    id: "bash",
    label: "Bash",
    shortLabel: "SH",
    extension: ".sh",
    color: "bg-zinc-500/15 text-zinc-700 dark:text-zinc-300 border-zinc-500/30",
    defaultCategories: ["Automation", "Git", "Deployment", "System"],
  },
];

export function getLanguageConfig(languageId: string): LanguageConfig {
  return (
    SUPPORTED_LANGUAGES.find((lang) => lang.id === languageId) ?? {
      id: languageId,
      label: languageId.toUpperCase(),
      shortLabel: languageId.slice(0, 4).toUpperCase(),
      extension: ".txt",
      color: "bg-zinc-500/15 text-zinc-600 dark:text-zinc-400 border-zinc-500/30",
      defaultCategories: ["General"],
    }
  );
}

export function buildDefaultCategories(): Category[] {
  const now = new Date().toISOString();
  const categories: Category[] = [];
  for (const lang of SUPPORTED_LANGUAGES) {
    for (const name of lang.defaultCategories) {
      const slug = name.toLowerCase().replace(/[^a-z0-9]+/g, "-");
      categories.push({
        id: `default-${lang.id}-${slug}`,
        name,
        language: lang.id,
        isCustom: false,
        createdAt: now,
      });
    }
  }
  return categories;
}
