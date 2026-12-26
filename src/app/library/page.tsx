"use client";

import * as React from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import {
  Check,
  Copy,
  CopyPlus,
  Plus,
  Search,
  Star,
  Trash2,
} from "lucide-react";
import { useSnippets } from "@/features/snippets/snippet-context";
import { SUPPORTED_LANGUAGES, getLanguageConfig } from "@/config/languages";
import { formatRelativeDate } from "@/lib/utils/cn";
import type { SnippetSortBy } from "@/types/snippet";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select } from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import { Dialog } from "@/components/ui/dialog";

function LibraryContent() {
  const searchParams = useSearchParams();
  const {
    snippets,
    categories,
    loading,
    toggleFavorite,
    duplicateSnippet,
    deleteSnippet,
  } = useSnippets();

  const [search, setSearch] = React.useState("");
  const [language, setLanguage] = React.useState(searchParams.get("language") ?? "all");
  const [categoryId, setCategoryId] = React.useState(searchParams.get("category") ?? "all");
  const [favoritesOnly, setFavoritesOnly] = React.useState(
    searchParams.get("favorites") === "true"
  );
  const [sortBy, setSortBy] = React.useState<SnippetSortBy>("updatedAt");
  const [copiedId, setCopiedId] = React.useState<string | null>(null);
  const [deleteTargetId, setDeleteTargetId] = React.useState<string | null>(null);

  const availableCategories = React.useMemo(() => {
    if (language === "all") return categories;
    return categories.filter((c) => c.language === language);
  }, [categories, language]);

  const filteredSnippets = React.useMemo(() => {
    const q = search.trim().toLowerCase();
    const list = snippets.filter((s) => {
      if (favoritesOnly && !s.isFavorite) return false;
      if (language !== "all" && s.language !== language) return false;
      if (categoryId !== "all" && s.categoryId !== categoryId) return false;
      if (!q) return true;
      return (
        s.title.toLowerCase().includes(q) ||
        s.description.toLowerCase().includes(q) ||
        s.tags.some((t) => t.toLowerCase().includes(q)) ||
        s.code.toLowerCase().includes(q)
      );
    });

    return list.sort((a, b) => {
      if (sortBy === "title") return a.title.localeCompare(b.title);
      if (sortBy === "createdAt") return b.createdAt.localeCompare(a.createdAt);
      return b.updatedAt.localeCompare(a.updatedAt);
    });
  }, [snippets, search, language, categoryId, favoritesOnly, sortBy]);

  const handleCopy = async (id: string, code: string) => {
    await navigator.clipboard.writeText(code);
    setCopiedId(id);
    setTimeout(() => setCopiedId((curr) => (curr === id ? null : curr)), 1800);
  };

  const handleConfirmDelete = async () => {
    if (!deleteTargetId) return;
    await deleteSnippet(deleteTargetId);
    setDeleteTargetId(null);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Code Library</h1>
          <p className="text-sm text-[var(--muted-foreground)]">
            {filteredSnippets.length} of {snippets.length} snippet
            {snippets.length === 1 ? "" : "s"}
          </p>
        </div>
        <Link href="/snippets/new">
          <Button>
            <Plus className="h-4 w-4" />
            New Snippet
          </Button>
        </Link>
      </div>

      {/* Filters */}
      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-5">
        <div className="relative sm:col-span-2">
          <Search className="pointer-events-none absolute left-3 top-2.5 h-4 w-4 text-[var(--muted-foreground)]" />
          <Input
            placeholder="Search title, description, tags, or code..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="pl-9"
          />
        </div>

        <Select
          aria-label="Filter by language"
          value={language}
          onChange={(e) => {
            setLanguage(e.target.value);
            setCategoryId("all");
          }}
        >
          <option value="all">All Languages</option>
          {SUPPORTED_LANGUAGES.map((lang) => (
            <option key={lang.id} value={lang.id}>
              {lang.label}
            </option>
          ))}
        </Select>

        <Select
          aria-label="Filter by category"
          value={categoryId}
          onChange={(e) => setCategoryId(e.target.value)}
        >
          <option value="all">All Categories</option>
          {availableCategories.map((cat) => (
            <option key={cat.id} value={cat.id}>
              {language === "all" ? `${cat.language.toUpperCase()} · ${cat.name}` : cat.name}
            </option>
          ))}
        </Select>

        <div className="flex gap-2">
          <Select
            aria-label="Sort snippets"
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value as SnippetSortBy)}
          >
            <option value="updatedAt">Recently Updated</option>
            <option value="createdAt">Newest First</option>
            <option value="title">Alphabetical</option>
          </Select>
          <Button
            type="button"
            variant={favoritesOnly ? "default" : "outline"}
            size="icon"
            onClick={() => setFavoritesOnly((v) => !v)}
            title="Toggle favorites only"
            aria-label="Toggle favorites only"
          >
            <Star className={`h-4 w-4 ${favoritesOnly ? "fill-current" : ""}`} />
          </Button>
        </div>
      </div>

      {/* Snippet List */}
      {loading ? (
        <p className="text-sm text-[var(--muted-foreground)]">Loading library...</p>
      ) : filteredSnippets.length === 0 ? (
        <Card>
          <CardContent className="flex flex-col items-center justify-center py-12 text-center">
            <p className="text-sm font-medium">No matching snippets found</p>
            <p className="mt-1 text-xs text-[var(--muted-foreground)]">
              Try adjusting your search or filters, or create a new snippet.
            </p>
            <Link href="/snippets/new" className="mt-4">
              <Button size="sm">
                <Plus className="h-4 w-4" />
                Create Snippet
              </Button>
            </Link>
          </CardContent>
        </Card>
      ) : (
        <div className="grid gap-4 md:grid-cols-2">
          {filteredSnippets.map((snippet) => {
            const lang = getLanguageConfig(snippet.language);
            const cat = categories.find((c) => c.id === snippet.categoryId);

            return (
              <Card key={snippet.id} className="flex flex-col justify-between overflow-hidden">
                <div className="p-5 pb-3 space-y-3">
                  <div className="flex items-start justify-between gap-2">
                    <div className="min-w-0">
                      <Link
                        href={`/snippets/${snippet.id}`}
                        className="block truncate text-base font-semibold hover:text-[var(--primary)] transition-colors"
                      >
                        {snippet.title}
                      </Link>
                      {snippet.description && (
                        <p className="mt-0.5 line-clamp-2 text-xs text-[var(--muted-foreground)]">
                          {snippet.description}
                        </p>
                      )}
                    </div>
                    <button
                      type="button"
                      onClick={() => void toggleFavorite(snippet.id)}
                      className="rounded-md p-1 text-[var(--muted-foreground)] hover:bg-[var(--muted)]"
                      aria-label="Toggle favorite"
                    >
                      <Star
                        className={`h-4 w-4 ${
                          snippet.isFavorite ? "fill-amber-400 text-amber-500" : ""
                        }`}
                      />
                    </button>
                  </div>

                  <div className="flex flex-wrap items-center gap-1.5">
                    <Badge className={lang.color} variant="outline">
                      {lang.label}
                    </Badge>
                    {cat && <Badge variant="secondary">{cat.name}</Badge>}
                    {snippet.tags.slice(0, 3).map((tag) => (
                      <Badge key={tag} variant="outline" className="text-[11px]">
                        #{tag}
                      </Badge>
                    ))}
                  </div>

                  <pre className="max-h-28 overflow-hidden rounded-lg bg-[var(--muted)] p-3 text-xs font-mono text-[var(--foreground)]/90">
                    <code>{snippet.code.slice(0, 280)}</code>
                  </pre>
                </div>

                <div className="flex items-center justify-between border-t border-[var(--border)] bg-[var(--muted)]/40 px-5 py-2.5">
                  <span className="text-xs text-[var(--muted-foreground)]">
                    Updated {formatRelativeDate(snippet.updatedAt)}
                  </span>
                  <div className="flex items-center gap-1">
                    <Button
                      size="sm"
                      variant="ghost"
                      onClick={() => void handleCopy(snippet.id, snippet.code)}
                      title="Copy code"
                    >
                      {copiedId === snippet.id ? (
                        <Check className="h-3.5 w-3.5 text-emerald-500" />
                      ) : (
                        <Copy className="h-3.5 w-3.5" />
                      )}
                      {copiedId === snippet.id ? "Copied" : "Copy"}
                    </Button>
                    <Button
                      size="icon"
                      variant="ghost"
                      onClick={() => void duplicateSnippet(snippet.id)}
                      title="Duplicate snippet"
                      aria-label="Duplicate snippet"
                    >
                      <CopyPlus className="h-3.5 w-3.5" />
                    </Button>
                    <Button
                      size="icon"
                      variant="ghost"
                      onClick={() => setDeleteTargetId(snippet.id)}
                      title="Delete snippet"
                      aria-label="Delete snippet"
                    >
                      <Trash2 className="h-3.5 w-3.5 text-red-500" />
                    </Button>
                  </div>
                </div>
              </Card>
            );
          })}
        </div>
      )}

      <Dialog
        open={Boolean(deleteTargetId)}
        onClose={() => setDeleteTargetId(null)}
        title="Delete Snippet"
        description="Are you sure you want to delete this snippet? This action cannot be undone."
      >
        <div className="flex justify-end gap-2">
          <Button variant="outline" onClick={() => setDeleteTargetId(null)}>
            Cancel
          </Button>
          <Button variant="destructive" onClick={() => void handleConfirmDelete()}>
            Delete
          </Button>
        </div>
      </Dialog>
    </div>
  );
}

export default function LibraryPage() {
  return (
    <React.Suspense
      fallback={<p className="text-sm text-[var(--muted-foreground)]">Loading library...</p>}
    >
      <LibraryContent />
    </React.Suspense>
  );
}
