"use client";

import * as React from "react";
import dynamic from "next/dynamic";
import {
  Check,
  Copy,
  Download,
  Eraser,
  FileCode2,
  Minimize2,
  Sparkles,
  Upload,
} from "lucide-react";
import type { CssCompressionOptions, CssProcessStats } from "@/types/snippet";
import { formatBytes } from "@/lib/utils/cn";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";

const CodeEditor = dynamic(
  () => import("@/components/editor/code-editor").then((m) => m.CodeEditor),
  {
    ssr: false,
    loading: () => (
      <div className="flex h-[320px] items-center justify-center rounded-lg border border-[var(--border)] bg-[var(--muted)] text-sm text-[var(--muted-foreground)]">
        Loading CSS editor...
      </div>
    ),
  }
);

const SAMPLE_CSS = `/* Primary Card Component */
.card {
  display: flex;
  flex-direction: column;
  padding-top: 24px;
  padding-right: 24px;
  padding-bottom: 24px;
  padding-left: 24px;
  margin: 0px auto;
  background-color: #ffffff;
  border: 1px solid #e4e4e7;
  border-radius: 12px;
  box-shadow: 0px 4px 12px rgba(0, 0, 0, 0.06);
}

.card__title {
  font-size: 1.25rem;
  font-weight: 600;
  color: #09090b;
  margin-bottom: 8px;
}

.card__body {
  font-size: 0.875rem;
  line-height: 1.6;
  color: #52525b;
}

@media (max-width: 640px) {
  .card {
    padding: 16px;
  }
}
`;

export default function CssCompressorPage() {
  const [inputCss, setInputCss] = React.useState("");
  const [outputCss, setOutputCss] = React.useState("");
  const [stats, setStats] = React.useState<CssProcessStats | null>(null);
  const [error, setError] = React.useState<string | null>(null);
  const [processing, setProcessing] = React.useState(false);
  const [copied, setCopied] = React.useState(false);

  const [options, setOptions] = React.useState<CssCompressionOptions>({
    preserveComments: false,
    mergeRules: true,
    minifyShorthands: true,
    lineBreakAfterRule: false,
  });

  const fileInputRef = React.useRef<HTMLInputElement>(null);

  const runAction = async (action: "compress" | "tidy") => {
    setError(null);
    if (!inputCss.trim()) {
      setError("Paste CSS or load the example before processing.");
      return;
    }

    setProcessing(true);
    try {
      const res = await fetch("/api/css", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ css: inputCss, action, options }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Failed to process CSS.");
        return;
      }
      setOutputCss(data.output);
      setStats(data.stats);
    } catch {
      setError("Network error while processing CSS.");
    } finally {
      setProcessing(false);
    }
  };

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === "string") {
        setInputCss(reader.result);
        setError(null);
      }
    };
    reader.readAsText(file);
    e.target.value = "";
  };

  const handleCopy = async () => {
    if (!outputCss) return;
    await navigator.clipboard.writeText(outputCss);
    setCopied(true);
    setTimeout(() => setCopied(false), 1800);
  };

  const handleDownload = () => {
    if (!outputCss) return;
    const blob = new Blob([outputCss], { type: "text/css;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "codevault-output.css";
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleClear = () => {
    setInputCss("");
    setOutputCss("");
    setStats(null);
    setError(null);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="flex items-center gap-2 text-2xl font-bold tracking-tight">
            <FileCode2 className="h-6 w-6 text-[var(--primary)]" />
            CSS Compressor & Cleaner
          </h1>
          <p className="text-sm text-[var(--muted-foreground)]">
            Syntax-aware CSS minification (Lightning CSS) and formatting (Prettier). No login required.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <input
            ref={fileInputRef}
            type="file"
            accept=".css,text/css"
            onChange={handleFileUpload}
            className="hidden"
          />
          <Button
            variant="outline"
            size="sm"
            onClick={() => fileInputRef.current?.click()}
          >
            <Upload className="h-4 w-4" />
            Upload .css
          </Button>
          <Button
            variant="outline"
            size="sm"
            onClick={() => {
              setInputCss(SAMPLE_CSS);
              setError(null);
            }}
          >
            Load Example
          </Button>
          <Button variant="ghost" size="sm" onClick={handleClear}>
            <Eraser className="h-4 w-4" />
            Clear
          </Button>
        </div>
      </div>

      {/* Options & Actions */}
      <Card>
        <CardContent className="flex flex-wrap items-center justify-between gap-4 p-4">
          <div className="flex flex-wrap items-center gap-4 text-sm">
            <label className="flex items-center gap-2 cursor-pointer">
              <input
                type="checkbox"
                checked={options.preserveComments}
                onChange={(e) =>
                  setOptions((o) => ({ ...o, preserveComments: e.target.checked }))
                }
                className="rounded border-[var(--border)]"
              />
              Preserve comments
            </label>
            <label className="flex items-center gap-2 cursor-pointer">
              <input
                type="checkbox"
                checked={options.lineBreakAfterRule}
                onChange={(e) =>
                  setOptions((o) => ({ ...o, lineBreakAfterRule: e.target.checked }))
                }
                className="rounded border-[var(--border)]"
              />
              Line break after {"}"}
            </label>
          </div>

          <div className="flex items-center gap-2">
            <Button
              onClick={() => void runAction("compress")}
              disabled={processing}
            >
              <Minimize2 className="h-4 w-4" />
              {processing ? "Processing..." : "Compress CSS"}
            </Button>
            <Button
              variant="secondary"
              onClick={() => void runAction("tidy")}
              disabled={processing}
            >
              <Sparkles className="h-4 w-4" />
              Tidy Up CSS
            </Button>
          </div>
        </CardContent>
      </Card>

      {error && (
        <div className="rounded-lg border border-red-500/30 bg-red-500/10 px-4 py-3 text-sm text-red-600 dark:text-red-400">
          {error}
        </div>
      )}

      {/* Stats */}
      {stats && (
        <div className="grid gap-3 sm:grid-cols-3">
          <Card>
            <CardHeader className="p-4 pb-1">
              <CardDescription>Original Size</CardDescription>
            </CardHeader>
            <CardContent className="p-4 pt-0 text-lg font-semibold">
              {formatBytes(stats.originalBytes)}
            </CardContent>
          </Card>
          <Card>
            <CardHeader className="p-4 pb-1">
              <CardDescription>Processed Size</CardDescription>
            </CardHeader>
            <CardContent className="p-4 pt-0 text-lg font-semibold">
              {formatBytes(stats.processedBytes)}
            </CardContent>
          </Card>
          <Card>
            <CardHeader className="p-4 pb-1">
              <CardDescription>Difference</CardDescription>
            </CardHeader>
            <CardContent className="p-4 pt-0 text-lg font-semibold">
              <span
                className={
                  stats.savedBytes >= 0
                    ? "text-emerald-600 dark:text-emerald-400"
                    : "text-amber-600 dark:text-amber-400"
                }
              >
                {stats.savedBytes >= 0 ? "-" : "+"}
                {formatBytes(Math.abs(stats.savedBytes))} ({Math.abs(stats.savedPercent)}%)
              </span>
            </CardContent>
          </Card>
        </div>
      )}

      {/* Two-panel editor */}
      <div className="grid gap-6 lg:grid-cols-2">
        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-base">Input CSS</CardTitle>
            <CardDescription>Paste your stylesheet or upload a .css file</CardDescription>
          </CardHeader>
          <CardContent>
            <CodeEditor
              value={inputCss}
              onChange={setInputCss}
              language="css"
              minHeight="320px"
              placeholder="Paste CSS here..."
            />
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-3">
            <div>
              <CardTitle className="text-base">Processed Output</CardTitle>
              <CardDescription>Copy or download the result</CardDescription>
            </div>
            <div className="flex items-center gap-1.5">
              <Button
                size="sm"
                variant="outline"
                disabled={!outputCss}
                onClick={() => void handleCopy()}
              >
                {copied ? (
                  <Check className="h-3.5 w-3.5 text-emerald-500" />
                ) : (
                  <Copy className="h-3.5 w-3.5" />
                )}
                {copied ? "Copied" : "Copy"}
              </Button>
              <Button
                size="sm"
                variant="outline"
                disabled={!outputCss}
                onClick={handleDownload}
              >
                <Download className="h-3.5 w-3.5" />
                Download
              </Button>
            </div>
          </CardHeader>
          <CardContent>
            <CodeEditor
              value={outputCss}
              language="css"
              readOnly
              minHeight="320px"
              placeholder="Processed CSS will appear here..."
            />
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
