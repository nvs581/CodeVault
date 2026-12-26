"use client";

import * as React from "react";
import Link from "next/link";
import {
  ArrowRight,
  Clock,
  Code2,
  FileCode2,
  FolderCode,
  Layers,
  Plus,
  Star,
} from "lucide-react";
import { useSnippets } from "@/features/snippets/snippet-context";
import { getLanguageConfig } from "@/config/languages";
import { formatRelativeDate } from "@/lib/utils/cn";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";

export default function DashboardPage() {
  const { snippets, categories, loading, mode } = useSnippets();

  const favoriteSnippets = React.useMemo(
    () => snippets.filter((s) => s.isFavorite).slice(0, 5),
    [snippets]
  );

  const recentSnippets = React.useMemo(() => snippets.slice(0, 5), [snippets]);

  const languagesUsed = React.useMemo(() => {
    const set = new Set(snippets.map((s) => s.language));
    return set.size;
  }, [snippets]);

  const recentCategories = React.useMemo(() => {
    const counts = new Map<string, number>();
    for (const s of snippets) {
      if (s.categoryId) {
        counts.set(s.categoryId, (counts.get(s.categoryId) ?? 0) + 1);
      }
    }
    return Array.from(counts.entries())
      .sort((a, b) => b[1] - a[1])
      .slice(0, 6)
      .map(([catId, count]) => ({
        category: categories.find((c) => c.id === catId),
        count,
      }))
      .filter((item) => Boolean(item.category));
  }, [snippets, categories]);

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Dashboard</h1>
          <p className="text-sm text-[var(--muted-foreground)]">
            Your personal code library and developer utilities ({mode === "cloud" ? "Cloud Sync" : "Guest Mode"}).
          </p>
        </div>
        <div className="flex items-center gap-2">
          <Link href="/tools/css-compressor">
            <Button variant="outline">
              <FileCode2 className="h-4 w-4" />
              CSS Compressor
            </Button>
          </Link>
          <Link href="/snippets/new">
            <Button>
              <Plus className="h-4 w-4" />
              New Snippet
            </Button>
          </Link>
        </div>
      </div>

      {/* Stats */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardDescription>Total Snippets</CardDescription>
            <FolderCode className="h-4 w-4 text-[var(--muted-foreground)]" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{loading ? "—" : snippets.length}</div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardDescription>Languages Used</CardDescription>
            <Code2 className="h-4 w-4 text-[var(--muted-foreground)]" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{loading ? "—" : languagesUsed}</div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardDescription>Favorites</CardDescription>
            <Star className="h-4 w-4 text-amber-500" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              {loading ? "—" : snippets.filter((s) => s.isFavorite).length}
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardDescription>Quick Utility</CardDescription>
            <FileCode2 className="h-4 w-4 text-[var(--primary)]" />
          </CardHeader>
          <CardContent>
            <Link
              href="/tools/css-compressor"
              className="inline-flex items-center gap-1 text-sm font-medium text-[var(--primary)] hover:underline"
            >
              Open CSS Compressor
              <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </CardContent>
        </Card>
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        {/* Recently Updated */}
        <Card>
          <CardHeader className="flex flex-row items-center justify-between">
            <div>
              <CardTitle className="flex items-center gap-2 text-base">
                <Clock className="h-4 w-4 text-[var(--muted-foreground)]" />
                Recently Updated
              </CardTitle>
              <CardDescription>Your latest code snippets</CardDescription>
            </div>
            <Link
              href="/library"
              className="text-xs font-medium text-[var(--primary)] hover:underline"
            >
              View all
            </Link>
          </CardHeader>
          <CardContent>
            {loading ? (
              <p className="text-sm text-[var(--muted-foreground)]">Loading snippets...</p>
            ) : recentSnippets.length === 0 ? (
              <div className="rounded-lg border border-dashed border-[var(--border)] p-6 text-center">
                <p className="text-sm text-[var(--muted-foreground)]">
                  No snippets saved yet. Create your first snippet to get started.
                </p>
                <Link href="/snippets/new" className="mt-3 inline-block">
                  <Button size="sm">Create Snippet</Button>
                </Link>
              </div>
            ) : (
              <ul className="divide-y divide-[var(--border)]">
                {recentSnippets.map((snippet) => {
                  const lang = getLanguageConfig(snippet.language);
                  return (
                    <li key={snippet.id} className="py-2.5 first:pt-0 last:pb-0">
                      <Link
                        href={`/snippets/${snippet.id}`}
                        className="flex items-center justify-between gap-3 rounded-md p-1.5 -mx-1.5 hover:bg-[var(--muted)] transition-colors"
                      >
                        <div className="min-w-0">
                          <p className="truncate text-sm font-medium">{snippet.title}</p>
                          <p className="truncate text-xs text-[var(--muted-foreground)]">
                            {snippet.description || "No description"}
                          </p>
                        </div>
                        <div className="flex items-center gap-2 shrink-0">
                          <Badge className={lang.color} variant="outline">
                            {lang.shortLabel}
                          </Badge>
                          <span className="text-xs text-[var(--muted-foreground)]">
                            {formatRelativeDate(snippet.updatedAt)}
                          </span>
                        </div>
                      </Link>
                    </li>
                  );
                })}
              </ul>
            )}
          </CardContent>
        </Card>

        {/* Favorites */}
        <Card>
          <CardHeader className="flex flex-row items-center justify-between">
            <div>
              <CardTitle className="flex items-center gap-2 text-base">
                <Star className="h-4 w-4 text-amber-500" />
                Favorite Snippets
              </CardTitle>
              <CardDescription>Pinned for quick access</CardDescription>
            </div>
            <Link
              href="/library?favorites=true"
              className="text-xs font-medium text-[var(--primary)] hover:underline"
            >
              View all
            </Link>
          </CardHeader>
          <CardContent>
            {favoriteSnippets.length === 0 ? (
              <div className="rounded-lg border border-dashed border-[var(--border)] p-6 text-center">
                <p className="text-sm text-[var(--muted-foreground)]">
                  Star any snippet to pin it here for quick reuse.
                </p>
              </div>
            ) : (
              <ul className="divide-y divide-[var(--border)]">
                {favoriteSnippets.map((snippet) => {
                  const lang = getLanguageConfig(snippet.language);
                  return (
                    <li key={snippet.id} className="py-2.5 first:pt-0 last:pb-0">
                      <Link
                        href={`/snippets/${snippet.id}`}
                        className="flex items-center justify-between gap-3 rounded-md p-1.5 -mx-1.5 hover:bg-[var(--muted)] transition-colors"
                      >
                        <div className="min-w-0">
                          <p className="truncate text-sm font-medium">{snippet.title}</p>
                          <p className="truncate text-xs text-[var(--muted-foreground)]">
                            {snippet.description || "No description"}
                          </p>
                        </div>
                        <Badge className={lang.color} variant="outline">
                          {lang.shortLabel}
                        </Badge>
                      </Link>
                    </li>
                  );
                })}
              </ul>
            )}
          </CardContent>
        </Card>
      </div>

      {/* Recently Used Categories */}
      {recentCategories.length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-base">
              <Layers className="h-4 w-4 text-[var(--muted-foreground)]" />
              Active Categories
            </CardTitle>
            <CardDescription>Most used language categories in your vault</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="flex flex-wrap gap-2">
              {recentCategories.map(({ category, count }) => {
                if (!category) return null;
                const lang = getLanguageConfig(category.language);
                return (
                  <Link
                    key={category.id}
                    href={`/library?language=${category.language}&category=${category.id}`}
                  >
                    <Badge
                      variant="outline"
                      className="gap-1.5 px-3 py-1 text-xs hover:bg-[var(--muted)] cursor-pointer"
                    >
                      <span className="font-semibold">{lang.shortLabel}</span>
                      <span>·</span>
                      <span>{category.name}</span>
                      <span className="text-[var(--muted-foreground)]">({count})</span>
                    </Badge>
                  </Link>
                );
              })}
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
