"use client";

import * as React from "react";
import type { User } from "@supabase/supabase-js";
import type {
  Category,
  CodeSnippet,
  CreateSnippetInput,
  StorageMode,
  UpdateSnippetInput,
  UserPreferences,
} from "@/types/snippet";
import {
  deleteGuestCategory,
  deleteGuestSnippet,
  getAllGuestCategories,
  getAllGuestSnippets,
  putGuestCategory,
  putGuestSnippet,
} from "@/lib/indexeddb/db";
import {
  getSupabaseBrowserClient,
  isSupabaseConfigured,
} from "@/lib/supabase/client";
import {
  deleteCloudCategory,
  deleteCloudSnippet,
  fetchCloudCategories,
  fetchCloudSnippets,
  migrateGuestSnippetsToCloud,
  upsertCloudCategory,
  upsertCloudSnippet,
  type MigrationResult,
} from "@/lib/supabase/snippets";

const PREFS_KEY = "codevault-preferences";

const DEFAULT_PREFERENCES: UserPreferences = {
  theme: "system",
  editorFontSize: 14,
  editorTabSize: 2,
  editorWordWrap: true,
};

interface SnippetContextValue {
  snippets: CodeSnippet[];
  categories: Category[];
  loading: boolean;
  mode: StorageMode;
  user: User | null;
  supabaseReady: boolean;
  preferences: UserPreferences;
  pendingGuestSnippets: CodeSnippet[];
  migrationDismissed: boolean;
  createSnippet: (input: CreateSnippetInput) => Promise<CodeSnippet>;
  updateSnippet: (id: string, input: UpdateSnippetInput) => Promise<CodeSnippet | null>;
  deleteSnippet: (id: string) => Promise<void>;
  duplicateSnippet: (id: string) => Promise<CodeSnippet | null>;
  toggleFavorite: (id: string) => Promise<void>;
  createCategory: (name: string, language: string) => Promise<Category>;
  deleteCategory: (id: string) => Promise<void>;
  updatePreferences: (patch: Partial<UserPreferences>) => void;
  signInWithGoogle: () => Promise<void>;
  signOut: () => Promise<void>;
  migrateGuestSnippets: () => Promise<MigrationResult>;
  dismissMigration: () => void;
  exportLibraryJson: () => string;
  importLibraryJson: (jsonText: string) => Promise<number>;
}

const SnippetContext = React.createContext<SnippetContextValue | null>(null);

export function SnippetProvider({ children }: { children: React.ReactNode }) {
  const [snippets, setSnippets] = React.useState<CodeSnippet[]>([]);
  const [categories, setCategories] = React.useState<Category[]>([]);
  const [loading, setLoading] = React.useState(true);
  const [user, setUser] = React.useState<User | null>(null);
  const [pendingGuestSnippets, setPendingGuestSnippets] = React.useState<CodeSnippet[]>([]);
  const [migrationDismissed, setMigrationDismissed] = React.useState(false);
  const [preferences, setPreferences] = React.useState<UserPreferences>(DEFAULT_PREFERENCES);

  const supabaseReady = isSupabaseConfigured();
  const mode: StorageMode = user ? "cloud" : "guest";

  // Load & apply preferences
  React.useEffect(() => {
    try {
      const saved = localStorage.getItem(PREFS_KEY);
      if (saved) {
        setPreferences({ ...DEFAULT_PREFERENCES, ...JSON.parse(saved) });
      }
    } catch {
      // Ignore malformed localStorage
    }
  }, []);

  React.useEffect(() => {
    const root = document.documentElement;
    const prefersDark = window.matchMedia("(prefers-color-scheme: dark)").matches;
    const isDark =
      preferences.theme === "dark" ||
      (preferences.theme === "system" && prefersDark);
    root.classList.toggle("dark", isDark);
  }, [preferences.theme]);

  const updatePreferences = React.useCallback((patch: Partial<UserPreferences>) => {
    setPreferences((prev) => {
      const next = { ...prev, ...patch };
      try {
        localStorage.setItem(PREFS_KEY, JSON.stringify(next));
      } catch {
        // Ignore storage quota errors
      }
      return next;
    });
  }, []);

  // Load data for current mode
  const loadData = React.useCallback(async (activeUser: User | null) => {
    setLoading(true);
    try {
      if (activeUser) {
        const supabase = getSupabaseBrowserClient();
        if (supabase) {
          const [cloudSnippets, cloudCategories, guestSnippets] = await Promise.all([
            fetchCloudSnippets(supabase, activeUser.id),
            fetchCloudCategories(supabase, activeUser.id),
            getAllGuestSnippets(),
          ]);
          setSnippets(cloudSnippets);
          setCategories(cloudCategories);
          setPendingGuestSnippets(guestSnippets);
          return;
        }
      }

      const [guestSnippets, guestCategories] = await Promise.all([
        getAllGuestSnippets(),
        getAllGuestCategories(),
      ]);
      setSnippets(guestSnippets);
      setCategories(guestCategories);
      setPendingGuestSnippets([]);
    } finally {
      setLoading(false);
    }
  }, []);

  // Subscribe to Supabase auth state
  React.useEffect(() => {
    const supabase = getSupabaseBrowserClient();
    if (!supabase) {
      void loadData(null);
      return;
    }

    let mounted = true;

    supabase.auth.getUser().then(({ data }) => {
      if (!mounted) return;
      const activeUser = data.user ?? null;
      setUser(activeUser);
      void loadData(activeUser);
    });

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_event, session) => {
      const activeUser = session?.user ?? null;
      setUser(activeUser);
      setMigrationDismissed(false);
      void loadData(activeUser);
    });

    return () => {
      mounted = false;
      subscription.unsubscribe();
    };
  }, [loadData]);

  const createSnippet = React.useCallback(
    async (input: CreateSnippetInput): Promise<CodeSnippet> => {
      const now = new Date().toISOString();
      const snippet: CodeSnippet = {
        ...input,
        id: crypto.randomUUID(),
        createdAt: now,
        updatedAt: now,
      };

      if (user) {
        const supabase = getSupabaseBrowserClient();
        if (supabase) {
          const saved = await upsertCloudSnippet(supabase, user.id, snippet);
          setSnippets((prev) => [saved, ...prev]);
          return saved;
        }
      }

      await putGuestSnippet(snippet);
      setSnippets((prev) => [snippet, ...prev]);
      return snippet;
    },
    [user]
  );

  const updateSnippet = React.useCallback(
    async (id: string, input: UpdateSnippetInput): Promise<CodeSnippet | null> => {
      const existing = snippets.find((s) => s.id === id);
      if (!existing) return null;

      const updated: CodeSnippet = {
        ...existing,
        ...input,
        id: existing.id,
        createdAt: existing.createdAt,
        updatedAt: new Date().toISOString(),
      };

      if (user) {
        const supabase = getSupabaseBrowserClient();
        if (supabase) {
          const saved = await upsertCloudSnippet(supabase, user.id, updated);
          setSnippets((prev) => prev.map((s) => (s.id === id ? saved : s)));
          return saved;
        }
      }

      await putGuestSnippet(updated);
      setSnippets((prev) => prev.map((s) => (s.id === id ? updated : s)));
      return updated;
    },
    [snippets, user]
  );

  const deleteSnippet = React.useCallback(
    async (id: string) => {
      if (user) {
        const supabase = getSupabaseBrowserClient();
        if (supabase) {
          await deleteCloudSnippet(supabase, user.id, id);
          setSnippets((prev) => prev.filter((s) => s.id !== id));
          return;
        }
      }

      await deleteGuestSnippet(id);
      setSnippets((prev) => prev.filter((s) => s.id !== id));
    },
    [user]
  );

  const duplicateSnippet = React.useCallback(
    async (id: string): Promise<CodeSnippet | null> => {
      const existing = snippets.find((s) => s.id === id);
      if (!existing) return null;

      return createSnippet({
        title: `${existing.title} (Copy)`,
        description: existing.description,
        language: existing.language,
        categoryId: existing.categoryId,
        code: existing.code,
        tags: [...existing.tags],
        isFavorite: false,
      });
    },
    [snippets, createSnippet]
  );

  const toggleFavorite = React.useCallback(
    async (id: string) => {
      const existing = snippets.find((s) => s.id === id);
      if (!existing) return;
      await updateSnippet(id, { isFavorite: !existing.isFavorite });
    },
    [snippets, updateSnippet]
  );

  const createCategory = React.useCallback(
    async (name: string, language: string): Promise<Category> => {
      const category: Category = {
        id: crypto.randomUUID(),
        name: name.trim(),
        language,
        isCustom: true,
        createdAt: new Date().toISOString(),
      };

      if (user) {
        const supabase = getSupabaseBrowserClient();
        if (supabase) {
          const saved = await upsertCloudCategory(supabase, user.id, category);
          setCategories((prev) => [...prev, saved]);
          return saved;
        }
      }

      await putGuestCategory(category);
      setCategories((prev) => [...prev, category]);
      return category;
    },
    [user]
  );

  const deleteCategory = React.useCallback(
    async (id: string) => {
      if (user) {
        const supabase = getSupabaseBrowserClient();
        if (supabase) {
          await deleteCloudCategory(supabase, user.id, id);
          setCategories((prev) => prev.filter((c) => c.id !== id));
          return;
        }
      }

      await deleteGuestCategory(id);
      setCategories((prev) => prev.filter((c) => c.id !== id));
    },
    [user]
  );

  const signInWithGoogle = React.useCallback(async () => {
    const supabase = getSupabaseBrowserClient();
    if (!supabase) return;
    const redirectTo = `${window.location.origin}/auth/callback`;
    await supabase.auth.signInWithOAuth({
      provider: "google",
      options: { redirectTo },
    });
  }, []);

  const signOut = React.useCallback(async () => {
    const supabase = getSupabaseBrowserClient();
    if (!supabase) return;
    await supabase.auth.signOut();
  }, []);

  const migrateGuestSnippets = React.useCallback(async (): Promise<MigrationResult> => {
    const supabase = getSupabaseBrowserClient();
    if (!supabase || !user) {
      return { imported: 0, skippedDuplicates: 0, failed: 0 };
    }
    const result = await migrateGuestSnippetsToCloud(
      supabase,
      user.id,
      pendingGuestSnippets,
      snippets
    );
    if (result.imported > 0) {
      const refreshed = await fetchCloudSnippets(supabase, user.id);
      setSnippets(refreshed);
    }
    if (result.failed === 0) {
      setMigrationDismissed(true);
    }
    return result;
  }, [user, pendingGuestSnippets, snippets]);

  const dismissMigration = React.useCallback(() => {
    setMigrationDismissed(true);
  }, []);

  const exportLibraryJson = React.useCallback(() => {
    return JSON.stringify(
      {
        exportedAt: new Date().toISOString(),
        version: "1.0",
        snippets,
        customCategories: categories.filter((c) => c.isCustom),
      },
      null,
      2
    );
  }, [snippets, categories]);

  const importLibraryJson = React.useCallback(
    async (jsonText: string): Promise<number> => {
      const parsed = JSON.parse(jsonText) as { snippets?: CreateSnippetInput[] };
      if (!Array.isArray(parsed.snippets)) {
        throw new Error("Invalid backup format: missing snippets array.");
      }
      let count = 0;
      for (const item of parsed.snippets) {
        if (!item.title || !item.language || typeof item.code !== "string") continue;
        await createSnippet({
          title: item.title,
          description: item.description ?? "",
          language: item.language,
          categoryId: item.categoryId ?? null,
          code: item.code,
          tags: Array.isArray(item.tags) ? item.tags : [],
          isFavorite: Boolean(item.isFavorite),
        });
        count += 1;
      }
      return count;
    },
    [createSnippet]
  );

  const value: SnippetContextValue = {
    snippets,
    categories,
    loading,
    mode,
    user,
    supabaseReady,
    preferences,
    pendingGuestSnippets,
    migrationDismissed,
    createSnippet,
    updateSnippet,
    deleteSnippet,
    duplicateSnippet,
    toggleFavorite,
    createCategory,
    deleteCategory,
    updatePreferences,
    signInWithGoogle,
    signOut,
    migrateGuestSnippets,
    dismissMigration,
    exportLibraryJson,
    importLibraryJson,
  };

  return <SnippetContext.Provider value={value}>{children}</SnippetContext.Provider>;
}

export function useSnippets() {
  const ctx = React.useContext(SnippetContext);
  if (!ctx) {
    throw new Error("useSnippets must be used within a SnippetProvider");
  }
  return ctx;
}
