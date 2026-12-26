"use client";

import * as React from "react";
import dynamic from "next/dynamic";
import { Plus, Star } from "lucide-react";
import type { CreateSnippetInput } from "@/types/snippet";
import { SUPPORTED_LANGUAGES } from "@/config/languages";
import { useSnippets } from "@/features/snippets/snippet-context";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select } from "@/components/ui/select";

const CodeEditor = dynamic(
  () => import("@/components/editor/code-editor").then((m) => m.CodeEditor),
  {
    ssr: false,
    loading: () => (
      <div className="flex h-[260px] items-center justify-center rounded-lg border border-[var(--border)] bg-[var(--muted)] text-sm text-[var(--muted-foreground)]">
        Loading code editor...
      </div>
    ),
  }
);

interface SnippetFormProps {
  initialValues?: Partial<CreateSnippetInput>;
  submitLabel?: string;
  onSubmit: (values: CreateSnippetInput) => Promise<void>;
  onCancel?: () => void;
}

export function SnippetForm({
  initialValues,
  submitLabel = "Save Snippet",
  onSubmit,
  onCancel,
}: SnippetFormProps) {
  const { categories, createCategory } = useSnippets();

  const [title, setTitle] = React.useState(initialValues?.title ?? "");
  const [description, setDescription] = React.useState(initialValues?.description ?? "");
  const [language, setLanguage] = React.useState(initialValues?.language ?? "javascript");
  const [categoryId, setCategoryId] = React.useState<string>(initialValues?.categoryId ?? "");
  const [tagsInput, setTagsInput] = React.useState(
    initialValues?.tags ? initialValues.tags.join(", ") : ""
  );
  const [code, setCode] = React.useState(initialValues?.code ?? "");
  const [isFavorite, setIsFavorite] = React.useState(initialValues?.isFavorite ?? false);

  const [addingCategory, setAddingCategory] = React.useState(false);
  const [newCategoryName, setNewCategoryName] = React.useState("");
  const [saving, setSaving] = React.useState(false);
  const [error, setError] = React.useState<string | null>(null);

  const languageCategories = React.useMemo(
    () => categories.filter((c) => c.language === language),
    [categories, language]
  );

  // Reset category if language changes and current category doesn't belong to it
  React.useEffect(() => {
    if (categoryId && !languageCategories.some((c) => c.id === categoryId)) {
      setCategoryId("");
    }
  }, [language, categoryId, languageCategories]);

  const handleAddCategory = async () => {
    const trimmed = newCategoryName.trim();
    if (!trimmed) return;
    const created = await createCategory(trimmed, language);
    setCategoryId(created.id);
    setNewCategoryName("");
    setAddingCategory(false);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    if (!title.trim()) {
      setError("Please enter a snippet title.");
      return;
    }
    if (!code.trim()) {
      setError("Please enter some code.");
      return;
    }

    const tags = tagsInput
      .split(",")
      .map((t) => t.trim())
      .filter(Boolean);

    setSaving(true);
    try {
      await onSubmit({
        title: title.trim(),
        description: description.trim(),
        language,
        categoryId: categoryId || null,
        code,
        tags,
        isFavorite,
      });
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to save snippet.");
    } finally {
      setSaving(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-5">
      {error && (
        <div className="rounded-lg border border-red-500/30 bg-red-500/10 px-4 py-2.5 text-sm text-red-600 dark:text-red-400">
          {error}
        </div>
      )}

      <div className="grid gap-4 sm:grid-cols-2">
        <div className="space-y-1.5 sm:col-span-2">
          <label htmlFor="snippet-title" className="text-sm font-medium">
            Title *
          </label>
          <Input
            id="snippet-title"
            placeholder="e.g., Responsive CSS Grid Auto-Fit"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            required
          />
        </div>

        <div className="space-y-1.5 sm:col-span-2">
          <label htmlFor="snippet-description" className="text-sm font-medium">
            Description
          </label>
          <Input
            id="snippet-description"
            placeholder="Briefly describe what this snippet does"
            value={description}
            onChange={(e) => setDescription(e.target.value)}
          />
        </div>

        <div className="space-y-1.5">
          <label htmlFor="snippet-language" className="text-sm font-medium">
            Language
          </label>
          <Select
            id="snippet-language"
            value={language}
            onChange={(e) => setLanguage(e.target.value)}
          >
            {SUPPORTED_LANGUAGES.map((lang) => (
              <option key={lang.id} value={lang.id}>
                {lang.label}
              </option>
            ))}
          </Select>
        </div>

        <div className="space-y-1.5">
          <div className="flex items-center justify-between">
            <label htmlFor="snippet-category" className="text-sm font-medium">
              Category
            </label>
            <button
              type="button"
              onClick={() => setAddingCategory((v) => !v)}
              className="inline-flex items-center gap-1 text-xs font-medium text-[var(--primary)] hover:underline"
            >
              <Plus className="h-3 w-3" />
              Custom
            </button>
          </div>
          {addingCategory ? (
            <div className="flex gap-2">
              <Input
                placeholder="New category name"
                value={newCategoryName}
                onChange={(e) => setNewCategoryName(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === "Enter") {
                    e.preventDefault();
                    void handleAddCategory();
                  }
                }}
              />
              <Button type="button" size="sm" onClick={() => void handleAddCategory()}>
                Add
              </Button>
            </div>
          ) : (
            <Select
              id="snippet-category"
              value={categoryId}
              onChange={(e) => setCategoryId(e.target.value)}
            >
              <option value="">Uncategorized</option>
              {languageCategories.map((cat) => (
                <option key={cat.id} value={cat.id}>
                  {cat.name}
                  {cat.isCustom ? " (Custom)" : ""}
                </option>
              ))}
            </Select>
          )}
        </div>

        <div className="space-y-1.5 sm:col-span-2">
          <label htmlFor="snippet-tags" className="text-sm font-medium">
            Tags <span className="text-xs text-[var(--muted-foreground)]">(comma-separated)</span>
          </label>
          <Input
            id="snippet-tags"
            placeholder="e.g., grid, layout, responsive"
            value={tagsInput}
            onChange={(e) => setTagsInput(e.target.value)}
          />
        </div>
      </div>

      <div className="space-y-1.5">
        <div className="flex items-center justify-between">
          <label className="text-sm font-medium">Code *</label>
          <button
            type="button"
            onClick={() => setIsFavorite((v) => !v)}
            className="inline-flex items-center gap-1.5 text-xs font-medium text-[var(--muted-foreground)] hover:text-[var(--foreground)]"
          >
            <Star
              className={`h-4 w-4 ${isFavorite ? "fill-amber-400 text-amber-500" : ""}`}
            />
            {isFavorite ? "Favorited" : "Mark as Favorite"}
          </button>
        </div>
        <CodeEditor value={code} onChange={setCode} language={language} />
      </div>

      <div className="flex items-center justify-end gap-2 pt-2">
        {onCancel && (
          <Button type="button" variant="outline" onClick={onCancel}>
            Cancel
          </Button>
        )}
        <Button type="submit" disabled={saving}>
          {saving ? "Saving..." : submitLabel}
        </Button>
      </div>
    </form>
  );
}
