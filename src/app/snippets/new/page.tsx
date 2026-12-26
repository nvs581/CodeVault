"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { useSnippets } from "@/features/snippets/snippet-context";
import { SnippetForm } from "@/components/snippets/snippet-form";
import { Card, CardContent } from "@/components/ui/card";

export default function NewSnippetPage() {
  const router = useRouter();
  const { createSnippet } = useSnippets();

  return (
    <div className="space-y-6">
      <div className="space-y-1">
        <Link
          href="/library"
          className="inline-flex items-center gap-1 text-xs font-medium text-[var(--muted-foreground)] hover:text-[var(--foreground)]"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          Back to Library
        </Link>
        <h1 className="text-2xl font-bold tracking-tight">New Snippet</h1>
      </div>

      <Card>
        <CardContent className="p-6">
          <SnippetForm
            submitLabel="Create Snippet"
            onSubmit={async (values) => {
              const created = await createSnippet(values);
              router.push(`/snippets/${created.id}`);
            }}
            onCancel={() => router.back()}
          />
        </CardContent>
      </Card>
    </div>
  );
}
