import type { SupabaseClient } from "@supabase/supabase-js";
import type { Category, CodeSnippet } from "@/types/snippet";
import { buildDefaultCategories } from "@/config/languages";

interface SnippetRow {
  id: string;
  user_id: string;
  title: string;
  description: string;
  language: string;
  category_id: string | null;
  code: string;
  tags: string[] | null;
  is_favorite: boolean;
  created_at: string;
  updated_at: string;
}

interface CategoryRow {
  id: string;
  user_id: string | null;
  name: string;
  language: string;
  is_custom: boolean;
  created_at: string;
}

function rowToSnippet(row: SnippetRow): CodeSnippet {
  return {
    id: row.id,
    title: row.title,
    description: row.description ?? "",
    language: row.language,
    categoryId: row.category_id,
    code: row.code,
    tags: Array.isArray(row.tags) ? row.tags : [],
    isFavorite: Boolean(row.is_favorite),
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  };
}

export async function fetchCloudSnippets(
  supabase: SupabaseClient,
  userId: string
): Promise<CodeSnippet[]> {
  const { data, error } = await supabase
    .from("snippets")
    .select("*")
    .eq("user_id", userId)
    .order("updated_at", { ascending: false });

  if (error) throw error;
  return (data as SnippetRow[]).map(rowToSnippet);
}

export async function upsertCloudSnippet(
  supabase: SupabaseClient,
  userId: string,
  snippet: CodeSnippet
): Promise<CodeSnippet> {
  const payload = {
    id: snippet.id,
    user_id: userId,
    title: snippet.title,
    description: snippet.description,
    language: snippet.language,
    category_id: snippet.categoryId,
    code: snippet.code,
    tags: snippet.tags,
    is_favorite: snippet.isFavorite,
    created_at: snippet.createdAt,
    updated_at: snippet.updatedAt,
  };

  const { data, error } = await supabase
    .from("snippets")
    .upsert(payload, { onConflict: "id" })
    .select()
    .single();

  if (error) throw error;
  return rowToSnippet(data as SnippetRow);
}

export async function deleteCloudSnippet(
  supabase: SupabaseClient,
  userId: string,
  id: string
): Promise<void> {
  const { error } = await supabase
    .from("snippets")
    .delete()
    .eq("id", id)
    .eq("user_id", userId);

  if (error) throw error;
}

export async function fetchCloudCategories(
  supabase: SupabaseClient,
  userId: string
): Promise<Category[]> {
  const { data, error } = await supabase
    .from("categories")
    .select("*")
    .eq("user_id", userId);

  if (error) throw error;

  const defaults = buildDefaultCategories();
  const custom: Category[] = (data as CategoryRow[]).map((row) => ({
    id: row.id,
    name: row.name,
    language: row.language,
    isCustom: row.is_custom,
    createdAt: row.created_at,
  }));

  return [...defaults, ...custom];
}

export async function upsertCloudCategory(
  supabase: SupabaseClient,
  userId: string,
  category: Category
): Promise<Category> {
  const { data, error } = await supabase
    .from("categories")
    .upsert({
      id: category.id,
      user_id: userId,
      name: category.name,
      language: category.language,
      is_custom: category.isCustom,
      created_at: category.createdAt,
    })
    .select()
    .single();

  if (error) throw error;
  const row = data as CategoryRow;
  return {
    id: row.id,
    name: row.name,
    language: row.language,
    isCustom: row.is_custom,
    createdAt: row.created_at,
  };
}

export async function deleteCloudCategory(
  supabase: SupabaseClient,
  userId: string,
  id: string
): Promise<void> {
  const { error } = await supabase
    .from("categories")
    .delete()
    .eq("id", id)
    .eq("user_id", userId);

  if (error) throw error;
}

export interface MigrationResult {
  imported: number;
  skippedDuplicates: number;
  failed: number;
}

export async function migrateGuestSnippetsToCloud(
  supabase: SupabaseClient,
  userId: string,
  guestSnippets: CodeSnippet[],
  existingCloudSnippets: CodeSnippet[]
): Promise<MigrationResult> {
  const existingKeys = new Set(
    existingCloudSnippets.map((s) => `${s.title.trim().toLowerCase()}::${s.language}::${s.code}`)
  );

  let imported = 0;
  let skippedDuplicates = 0;
  let failed = 0;

  for (const snippet of guestSnippets) {
    const key = `${snippet.title.trim().toLowerCase()}::${snippet.language}::${snippet.code}`;
    if (existingKeys.has(key)) {
      skippedDuplicates += 1;
      continue;
    }

    try {
      await upsertCloudSnippet(supabase, userId, {
        ...snippet,
        id: crypto.randomUUID(),
      });
      existingKeys.add(key);
      imported += 1;
    } catch {
      failed += 1;
    }
  }

  return { imported, skippedDuplicates, failed };
}
