"use client";

import * as React from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  Cloud,
  Code2,
  FileCode2,
  FolderCode,
  HardDrive,
  LayoutDashboard,
  LogIn,
  LogOut,
  Menu,
  Plus,
  Settings,
  Star,
  UploadCloud,
  X,
} from "lucide-react";
import { cn } from "@/lib/utils/cn";
import { useSnippets } from "@/features/snippets/snippet-context";
import { Button } from "@/components/ui/button";
import { Dialog } from "@/components/ui/dialog";

const NAV_ITEMS = [
  { href: "/", label: "Dashboard", icon: LayoutDashboard },
  { href: "/library", label: "Code Library", icon: FolderCode },
  { href: "/library?favorites=true", label: "Favorites", icon: Star },
  { href: "/tools/css-compressor", label: "CSS Compressor", icon: FileCode2 },
  { href: "/settings", label: "Settings", icon: Settings },
];

export function AppShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const {
    mode,
    user,
    supabaseReady,
    signInWithGoogle,
    signOut,
    pendingGuestSnippets,
    migrationDismissed,
    migrateGuestSnippets,
    dismissMigration,
  } = useSnippets();

  const [mobileMenuOpen, setMobileMenuOpen] = React.useState(false);
  const [migrationDialogOpen, setMigrationDialogOpen] = React.useState(false);
  const [migrating, setMigrating] = React.useState(false);
  const [migrationStatus, setMigrationStatus] = React.useState<string | null>(null);

  const showMigrationBanner =
    mode === "cloud" && pendingGuestSnippets.length > 0 && !migrationDismissed;

  const handleMigrate = async () => {
    setMigrating(true);
    setMigrationStatus(null);
    try {
      const result = await migrateGuestSnippets();
      setMigrationStatus(
        `Imported ${result.imported} snippet(s), skipped ${result.skippedDuplicates} duplicate(s)${
          result.failed > 0 ? `, ${result.failed} failed` : ""
        }. Local guest copies were preserved.`
      );
    } catch {
      setMigrationStatus("Migration failed. Your local guest snippets are still safe.");
    } finally {
      setMigrating(false);
    }
  };

  const navContent = (
    <div className="flex h-full flex-col">
      <div className="flex h-14 items-center gap-2.5 border-b border-[var(--border)] px-4">
        <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-[var(--primary)] text-[var(--primary-foreground)]">
          <Code2 className="h-4 w-4" />
        </div>
        <div className="flex flex-col">
          <span className="text-sm font-bold tracking-tight">CodeVault</span>
          <span className="text-[11px] text-[var(--muted-foreground)]">
            Developer Library
          </span>
        </div>
      </div>

      <div className="p-3">
        <Link href="/snippets/new" onClick={() => setMobileMenuOpen(false)}>
          <Button className="w-full justify-start">
            <Plus className="h-4 w-4" />
            New Snippet
          </Button>
        </Link>
      </div>

      <nav className="flex-1 space-y-1 px-3 py-1" aria-label="Main navigation">
        {NAV_ITEMS.map((item) => {
          const Icon = item.icon;
          const isActive =
            item.href === "/"
              ? pathname === "/"
              : item.href.startsWith("/library?")
                ? false
                : pathname.startsWith(item.href);

          return (
            <Link
              key={item.href}
              href={item.href}
              onClick={() => setMobileMenuOpen(false)}
              className={cn(
                "flex items-center gap-2.5 rounded-lg px-3 py-2 text-sm font-medium transition-colors",
                isActive
                  ? "bg-[var(--primary)]/10 text-[var(--primary)]"
                  : "text-[var(--muted-foreground)] hover:bg-[var(--muted)] hover:text-[var(--foreground)]"
              )}
            >
              <Icon className="h-4 w-4 shrink-0" />
              {item.label}
            </Link>
          );
        })}
      </nav>

      <div className="border-t border-[var(--border)] p-3 space-y-2.5">
        <div className="flex items-center gap-2 rounded-lg bg-[var(--muted)] px-3 py-2 text-xs">
          {mode === "cloud" ? (
            <>
              <Cloud className="h-3.5 w-3.5 text-emerald-500 shrink-0" />
              <div className="min-w-0">
                <p className="font-medium truncate">
                  {user?.user_metadata?.full_name || user?.email || "Signed In"}
                </p>
                <p className="text-[11px] text-[var(--muted-foreground)]">Cloud Sync Active</p>
              </div>
            </>
          ) : (
            <>
              <HardDrive className="h-3.5 w-3.5 text-amber-500 shrink-0" />
              <div className="min-w-0">
                <p className="font-medium">Guest Mode</p>
                <p className="text-[11px] text-[var(--muted-foreground)]">
                  Saved in this browser
                </p>
              </div>
            </>
          )}
        </div>

        {mode === "cloud" ? (
          <Button
            variant="outline"
            size="sm"
            className="w-full"
            onClick={() => void signOut()}
          >
            <LogOut className="h-3.5 w-3.5" />
            Sign Out
          </Button>
        ) : (
          <Button
            variant="outline"
            size="sm"
            className="w-full"
            disabled={!supabaseReady}
            title={
              supabaseReady
                ? "Sign in with Google to sync snippets across devices"
                : "Configure Supabase env variables to enable Google Sign-In"
            }
            onClick={() => void signInWithGoogle()}
          >
            <LogIn className="h-3.5 w-3.5" />
            {supabaseReady ? "Sign in with Google" : "Google Auth (Setup Required)"}
          </Button>
        )}
      </div>
    </div>
  );

  return (
    <div className="flex min-h-screen bg-[var(--background)] text-[var(--foreground)]">
      {/* Desktop sidebar */}
      <aside className="hidden w-64 shrink-0 border-r border-[var(--border)] bg-[var(--card)] md:block">
        <div className="sticky top-0 h-screen">{navContent}</div>
      </aside>

      {/* Mobile sidebar drawer */}
      {mobileMenuOpen && (
        <div className="fixed inset-0 z-50 flex md:hidden">
          <div
            className="fixed inset-0 bg-black/50"
            onClick={() => setMobileMenuOpen(false)}
          />
          <aside className="relative z-10 w-64 bg-[var(--card)] shadow-xl">
            <button
              type="button"
              onClick={() => setMobileMenuOpen(false)}
              className="absolute right-3 top-3.5 rounded-md p-1 text-[var(--muted-foreground)] hover:bg-[var(--muted)]"
              aria-label="Close navigation"
            >
              <X className="h-4 w-4" />
            </button>
            {navContent}
          </aside>
        </div>
      )}

      {/* Main area */}
      <div className="flex min-w-0 flex-1 flex-col">
        {/* Mobile header */}
        <header className="flex h-14 items-center justify-between border-b border-[var(--border)] bg-[var(--card)] px-4 md:hidden">
          <button
            type="button"
            onClick={() => setMobileMenuOpen(true)}
            className="rounded-lg p-1.5 hover:bg-[var(--muted)]"
            aria-label="Open navigation"
          >
            <Menu className="h-5 w-5" />
          </button>
          <Link href="/" className="flex items-center gap-2 font-bold">
            <Code2 className="h-4 w-4 text-[var(--primary)]" />
            CodeVault
          </Link>
          <Link href="/snippets/new">
            <Button size="icon" variant="ghost" aria-label="New snippet">
              <Plus className="h-4 w-4" />
            </Button>
          </Link>
        </header>

        {/* Guest-to-Cloud migration banner */}
        {showMigrationBanner && (
          <div className="border-b border-blue-500/30 bg-blue-500/10 px-4 py-2.5 text-sm">
            <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <UploadCloud className="h-4 w-4 text-blue-600 dark:text-blue-400 shrink-0" />
                <span>
                  Found <strong>{pendingGuestSnippets.length}</strong> local guest snippet
                  {pendingGuestSnippets.length === 1 ? "" : "s"} in this browser. Import
                  them into your cloud account?
                </span>
              </div>
              <div className="flex items-center gap-2">
                <Button size="sm" onClick={() => setMigrationDialogOpen(true)}>
                  Import Snippets
                </Button>
                <Button size="sm" variant="ghost" onClick={dismissMigration}>
                  Later
                </Button>
              </div>
            </div>
          </div>
        )}

        <main className="mx-auto w-full max-w-6xl flex-1 p-4 sm:p-6 lg:p-8">
          {children}
        </main>
      </div>

      <Dialog
        open={migrationDialogOpen}
        onClose={() => setMigrationDialogOpen(false)}
        title="Import Guest Snippets"
        description={`Upload ${pendingGuestSnippets.length} local snippet(s) to your cloud account. Duplicates are skipped automatically and local copies remain untouched.`}
      >
        <div className="space-y-4">
          {migrationStatus && (
            <p className="rounded-lg bg-[var(--muted)] p-3 text-sm">{migrationStatus}</p>
          )}
          <div className="flex justify-end gap-2">
            <Button variant="outline" onClick={() => setMigrationDialogOpen(false)}>
              Close
            </Button>
            <Button onClick={handleMigrate} disabled={migrating}>
              {migrating ? "Importing..." : "Confirm Import"}
            </Button>
          </div>
        </div>
      </Dialog>
    </div>
  );
}
