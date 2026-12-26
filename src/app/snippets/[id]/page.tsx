"use client";

import * as React from "react";
import dynamic from "next/dynamic";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import {
  ArrowLeft,
  Check,
  Copy,
  CopyPlus,
  Pencil,
  Star,
  Trash2,
} from "lucide-react";
import { useSnippets } from "@/features/snippets/snippet-context";
import { getLanguageConfig } from "@/config/languages";
import { formatRelativeDate } from "@/lib/utils/cn";
import { SnippetForm } from "@/components/snippets/snippet-form";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import { Dialog } from "@/components/ui/dialog";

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

export default function SnippetDetailPage() {
  const params = useParams<{ id: string }>();
  const router = useRouter();
  const {
    snippets,
    categories,
    loading,
    updateSnippet,
    deleteSnippet,
    duplicateSnippet,
    toggleFavorite,
  } = useSnippets();

  const [editing, setEditing] = React.useState(false);
  const [copied, setCopied] = React.useState(false);
  const [deleteOpen, setDeleteOpen] = React.useState(false);

  const snippet = snippets.find((s) => s.id === params.id);

  if (loading) {
    return <p className="text-sm text-[var(--muted-foreground)]">Loading snippet...</p>;
  }

  if (!snippet) {
    return (
      <div className="space-y-4">
        <h1 className="text-xl font-bold">Snippet not found</h1>
        <Link href="/library">
          <Button variant="outline">Back to Library</Button>
        </Link>
      </div>
    );
  }

  const lang = getLanguageConfig(snippet.language);
  const category = categories.find((c) => c.id === snippet.categoryId);

  const handleCopy = async () => {
    await navigator.clipboard.writeText(snippet.code);
    setCopied(true);
    setTimeout(() => setCopied(false), 1800);
  };

  const handleDuplicate = async () => {
    const copy = await duplicateSnippet(snippet.id);
    if (copy) router.push(`/snippets/${copy.id}`);
  };

  const handleDelete = async () => {
    await deleteSnippet(snippet.id);
    router.push("/library");
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div className="space-y-1">
          <Link
            href="/library"
            className="inline-flex items-center gap-1 text-xs font-medium text-[var(--muted-foreground)] hover:text-[var(--foreground)]"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            Back to Library
          </Link>
          <h1 className="text-2xl font-bold tracking-tight">{snippet.title}</h1>
          {snippet.description && (
            <p className="text-sm text-[var(--muted-foreground)]">{snippet.description}</p>
          )}
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <Button variant="outline" size="sm" onClick={() => void toggleFavorite(snippet.id)}>
            <Star
              className={`h-4 w-4 ${
                snippet.isFavorite ? "fill-amber-400 text-amber-500" : ""
              }`}
            />
            {snippet.isFavorite ? "Favorited" : "Favorite"}
          </Button>
          <Button variant="outline" size="sm" onClick={() => void handleCopy()}>
            {copied ? (
              <Check className="h-4 w-4 text-emerald-500" />
            ) : (
              <Copy className="h-4 w-4" />
            )}
            {copied ? "Copied" : "Copy"}
          </Button>
          <Button variant="outline" size="sm" onClick={() => void handleDuplicate()}>
            <CopyPlus className="h-4 w-4" />
            Duplicate
          </Button>
          {!editing && (
            <Button size="sm" onClick={() => setEditing(true)}>
              <Pencil className="h-4 w-4" />
              Edit
            </Button>
          )}
          <Button
            variant="destructive"
            size="sm"
            onClick={() => setDeleteOpen(true)}
          >
            <Trash2 className="h-4 w-4" />
            Delete
          </Button>
        </div>
      </div>

      {editing ? (
        <Card>
          <CardContent className="p-6">
            <SnippetForm
              initialValues={snippet}
              submitLabel="Save Changes"
              onSubmit={async (values) => {
                await updateSnippet(snippet.id, values);
                setEditing(false);
              }}
              onCancel={() => setEditing(false)}
            />
          </CardContent>
        </Card>
      ) : (
        <div className="space-y-4">
          <div className="flex flex-wrap items-center gap-2">
            <Badge className={lang.color} variant="outline">
              {lang.label}
            </Badge>
            {category && <Badge variant="secondary">{category.name}</Badge>}
            {snippet.tags.map((tag) => (
              <Badge key={tag} variant="outline">
                #{tag}
              </Badge>
            ))}
            <span className="ml-auto text-xs text-[var(--muted-foreground)]">
              Updated {formatRelativeDate(snippet.updatedAt)}
            </span>
          </div>

          <CodeEditor value={snippet.code} language={snippet.language} readOnly />
        </div>
      )}

      <Dialog
        open={deleteOpen}
        onClose={() => setDeleteOpen(false)}
        title="Delete Snippet"
        description={`Are you sure you want to delete "${snippet.title}"? This action cannot be undone.`}
      >
        <div className="flex justify-end gap-2">
          <Button variant="outline" onClick={() => setDeleteOpen(false)}>
            Cancel
          </Button>
          <Button variant="destructive" onClick={() => void handleDelete()}>
            Delete
          </Button>
        </div>
      </Dialog>
    </div>
  );
}
