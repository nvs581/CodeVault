"use client";

import * as React from "react";
import { Cloud, Download, HardDrive, LogIn, LogOut, Upload } from "lucide-react";
import { useSnippets } from "@/features/snippets/snippet-context";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Select } from "@/components/ui/select";

export default function SettingsPage() {
  const {
    mode,
    user,
    supabaseReady,
    preferences,
    updatePreferences,
    signInWithGoogle,
    signOut,
    exportLibraryJson,
    importLibraryJson,
  } = useSnippets();

  const [importMessage, setImportMessage] = React.useState<string | null>(null);
  const fileRef = React.useRef<HTMLInputElement>(null);

  const handleExport = () => {
    const json = exportLibraryJson();
    const blob = new Blob([json], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `codevault-backup-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleImport = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = async () => {
      try {
        if (typeof reader.result !== "string") return;
        const count = await importLibraryJson(reader.result);
        setImportMessage(`Successfully imported ${count} snippet(s).`);
      } catch (err) {
        setImportMessage(
          err instanceof Error ? err.message : "Failed to import backup file."
        );
      }
    };
    reader.readAsText(file);
    e.target.value = "";
  };

  return (
    <div className="space-y-6 max-w-3xl">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">Settings</h1>
        <p className="text-sm text-[var(--muted-foreground)]">
          Manage appearance, editor preferences, data backups, and account sync.
        </p>
      </div>

      {/* Appearance */}
      <Card>
        <CardHeader>
          <CardTitle className="text-base">Appearance</CardTitle>
          <CardDescription>Choose how CodeVault looks on your device.</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="max-w-xs space-y-1.5">
            <label htmlFor="theme-select" className="text-sm font-medium">
              Theme
            </label>
            <Select
              id="theme-select"
              value={preferences.theme}
              onChange={(e) =>
                updatePreferences({
                  theme: e.target.value as "light" | "dark" | "system",
                })
              }
            >
              <option value="system">System</option>
              <option value="light">Light</option>
              <option value="dark">Dark</option>
            </Select>
          </div>
        </CardContent>
      </Card>

      {/* Editor Preferences */}
      <Card>
        <CardHeader>
          <CardTitle className="text-base">Editor Preferences</CardTitle>
          <CardDescription>Customize CodeMirror 6 editor behavior.</CardDescription>
        </CardHeader>
        <CardContent className="grid gap-4 sm:grid-cols-2">
          <div className="space-y-1.5">
            <label htmlFor="font-size" className="text-sm font-medium">
              Font Size (px)
            </label>
            <Select
              id="font-size"
              value={String(preferences.editorFontSize)}
              onChange={(e) =>
                updatePreferences({ editorFontSize: Number(e.target.value) })
              }
            >
              {[12, 13, 14, 15, 16, 18].map((size) => (
                <option key={size} value={size}>
                  {size}px
                </option>
              ))}
            </Select>
          </div>

          <div className="space-y-1.5">
            <label htmlFor="tab-size" className="text-sm font-medium">
              Tab Size
            </label>
            <Select
              id="tab-size"
              value={String(preferences.editorTabSize)}
              onChange={(e) =>
                updatePreferences({ editorTabSize: Number(e.target.value) })
              }
            >
              <option value="2">2 spaces</option>
              <option value="4">4 spaces</option>
            </Select>
          </div>

          <label className="flex items-center gap-2 text-sm cursor-pointer sm:col-span-2">
            <input
              type="checkbox"
              checked={preferences.editorWordWrap}
              onChange={(e) =>
                updatePreferences({ editorWordWrap: e.target.checked })
              }
              className="rounded border-[var(--border)]"
            />
            Enable word wrap in code editor
          </label>
        </CardContent>
      </Card>

      {/* Backup & Restore */}
      <Card>
        <CardHeader>
          <CardTitle className="text-base">Backup & Restore</CardTitle>
          <CardDescription>
            Export your snippets as JSON or import a previous backup. Recommended for Guest Mode users since browser storage is device-specific.
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-3">
          <div className="flex flex-wrap gap-2">
            <Button variant="outline" onClick={handleExport}>
              <Download className="h-4 w-4" />
              Export JSON Backup
            </Button>
            <input
              ref={fileRef}
              type="file"
              accept="application/json,.json"
              onChange={handleImport}
              className="hidden"
            />
            <Button variant="outline" onClick={() => fileRef.current?.click()}>
              <Upload className="h-4 w-4" />
              Import JSON Backup
            </Button>
          </div>
          {importMessage && (
            <p className="text-sm text-[var(--muted-foreground)]">{importMessage}</p>
          )}
        </CardContent>
      </Card>

      {/* Account & Storage */}
      <Card>
        <CardHeader>
          <CardTitle className="text-base">Account & Cloud Sync</CardTitle>
          <CardDescription>
            Sign in with Google via Supabase to synchronize snippets across devices.
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex items-center gap-3 rounded-lg bg-[var(--muted)] p-3.5 text-sm">
            {mode === "cloud" ? (
              <>
                <Cloud className="h-5 w-5 text-emerald-500 shrink-0" />
                <div>
                  <p className="font-medium">
                    Signed in as {user?.email ?? "Google User"}
                  </p>
                  <p className="text-xs text-[var(--muted-foreground)]">
                    Snippets are synced to Supabase PostgreSQL. Signing out will not delete your cloud or local guest data.
                  </p>
                </div>
              </>
            ) : (
              <>
                <HardDrive className="h-5 w-5 text-amber-500 shrink-0" />
                <div>
                  <p className="font-medium">Guest Mode (IndexedDB)</p>
                  <p className="text-xs text-[var(--muted-foreground)]">
                    Snippets are stored locally in this browser. Clear browser data may remove them.
                  </p>
                </div>
              </>
            )}
          </div>

          {mode === "cloud" ? (
            <Button variant="outline" onClick={() => void signOut()}>
              <LogOut className="h-4 w-4" />
              Sign Out
            </Button>
          ) : (
            <div className="space-y-2">
              <Button
                onClick={() => void signInWithGoogle()}
                disabled={!supabaseReady}
              >
                <LogIn className="h-4 w-4" />
                Sign in with Google
              </Button>
              {!supabaseReady && (
                <p className="text-xs text-[var(--muted-foreground)]">
                  To enable Google Auth & Cloud Sync, add{" "}
                  <code>NEXT_PUBLIC_SUPABASE_URL</code> and{" "}
                  <code>NEXT_PUBLIC_SUPABASE_ANON_KEY</code> to <code>.env.local</code>.
                </p>
              )}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
