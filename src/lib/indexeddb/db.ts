import { openDB, type DBSchema, type IDBPDatabase } from "idb";
import type { Category, CodeSnippet } from "@/types/snippet";
import { buildDefaultCategories } from "@/config/languages";

interface CodeVaultDB extends DBSchema {
  snippets: {
    key: string;
    value: CodeSnippet;
    indexes: {
      "by-language": string;
      "by-updated": string;
    };
  };
  categories: {
    key: string;
    value: Category;
    indexes: {
      "by-language": string;
    };
  };
}

const DB_NAME = "codevault-guest-db";
const DB_VERSION = 1;

let dbPromise: Promise<IDBPDatabase<CodeVaultDB>> | null = null;

function getDB(): Promise<IDBPDatabase<CodeVaultDB>> {
  if (typeof window === "undefined") {
    throw new Error("IndexedDB is only available in the browser.");
  }
  if (!dbPromise) {
    dbPromise = openDB<CodeVaultDB>(DB_NAME, DB_VERSION, {
      upgrade(db) {
        if (!db.objectStoreNames.contains("snippets")) {
          const snippetStore = db.createObjectStore("snippets", { keyPath: "id" });
          snippetStore.createIndex("by-language", "language");
          snippetStore.createIndex("by-updated", "updatedAt");
        }
        if (!db.objectStoreNames.contains("categories")) {
          const categoryStore = db.createObjectStore("categories", { keyPath: "id" });
          categoryStore.createIndex("by-language", "language");
        }
      },
    });
  }
  return dbPromise;
}

export async function getAllGuestSnippets(): Promise<CodeSnippet[]> {
  const db = await getDB();
  const all = await db.getAll("snippets");
  return all.sort((a, b) => b.updatedAt.localeCompare(a.updatedAt));
}

export async function getGuestSnippet(id: string): Promise<CodeSnippet | undefined> {
  const db = await getDB();
  return db.get("snippets", id);
}

export async function putGuestSnippet(snippet: CodeSnippet): Promise<CodeSnippet> {
  const db = await getDB();
  await db.put("snippets", snippet);
  return snippet;
}

export async function deleteGuestSnippet(id: string): Promise<void> {
  const db = await getDB();
  await db.delete("snippets", id);
}

export async function getAllGuestCategories(): Promise<Category[]> {
  const db = await getDB();
  const custom = await db.getAll("categories");
  const defaults = buildDefaultCategories();
  const seen = new Set(defaults.map((c) => c.id));
  const merged = [...defaults];
  for (const cat of custom) {
    if (!seen.has(cat.id)) {
      merged.push(cat);
    }
  }
  return merged;
}

export async function putGuestCategory(category: Category): Promise<Category> {
  const db = await getDB();
  await db.put("categories", category);
  return category;
}

export async function deleteGuestCategory(id: string): Promise<void> {
  const db = await getDB();
  await db.delete("categories", id);
}
