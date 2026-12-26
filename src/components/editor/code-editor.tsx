"use client";

import * as React from "react";
import CodeMirror from "@uiw/react-codemirror";
import { html } from "@codemirror/lang-html";
import { css } from "@codemirror/lang-css";
import { javascript } from "@codemirror/lang-javascript";
import { php } from "@codemirror/lang-php";
import { json } from "@codemirror/lang-json";
import { sql } from "@codemirror/lang-sql";
import { xml } from "@codemirror/lang-xml";
import { python } from "@codemirror/lang-python";
import { StreamLanguage } from "@codemirror/language";
import { shell } from "@codemirror/legacy-modes/mode/shell";
import { oneDark } from "@codemirror/theme-one-dark";
import { EditorView } from "@codemirror/view";
import type { Extension } from "@codemirror/state";
import { useSnippets } from "@/features/snippets/snippet-context";

function getLanguageExtension(language: string): Extension[] {
  switch (language.toLowerCase()) {
    case "html":
      return [html()];
    case "css":
      return [css()];
    case "javascript":
      return [javascript({ jsx: true })];
    case "typescript":
      return [javascript({ jsx: true, typescript: true })];
    case "php":
      return [php()];
    case "json":
      return [json()];
    case "sql":
      return [sql()];
    case "xml":
      return [xml()];
    case "python":
      return [python()];
    case "bash":
      return [StreamLanguage.define(shell)];
    default:
      return [];
  }
}

interface CodeEditorProps {
  value: string;
  onChange?: (value: string) => void;
  language: string;
  readOnly?: boolean;
  minHeight?: string;
  placeholder?: string;
}

export function CodeEditor({
  value,
  onChange,
  language,
  readOnly = false,
  minHeight = "260px",
  placeholder = "Paste or write your code here...",
}: CodeEditorProps) {
  const { preferences } = useSnippets();
  const [isDark, setIsDark] = React.useState(false);

  React.useEffect(() => {
    const checkDark = () =>
      setIsDark(document.documentElement.classList.contains("dark"));
    checkDark();
    const observer = new MutationObserver(checkDark);
    observer.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ["class"],
    });
    return () => observer.disconnect();
  }, []);

  const extensions = React.useMemo(() => {
    const exts: Extension[] = [
      ...getLanguageExtension(language),
      EditorView.theme({
        "&": {
          fontSize: `${preferences.editorFontSize}px`,
        },
        ".cm-scroller": {
          fontFamily:
            "var(--font-geist-mono), ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace",
        },
      }),
    ];
    if (preferences.editorWordWrap) {
      exts.push(EditorView.lineWrapping);
    }
    return exts;
  }, [language, preferences.editorFontSize, preferences.editorWordWrap]);

  return (
    <div className="overflow-hidden rounded-lg border border-[var(--border)]">
      <CodeMirror
        value={value}
        height="auto"
        minHeight={minHeight}
        maxHeight="600px"
        theme={isDark ? oneDark : "light"}
        extensions={extensions}
        onChange={(val) => onChange?.(val)}
        readOnly={readOnly}
        editable={!readOnly}
        placeholder={placeholder}
        basicSetup={{
          lineNumbers: true,
          highlightActiveLineGutter: !readOnly,
          highlightActiveLine: !readOnly,
          foldGutter: true,
          bracketMatching: true,
          autocompletion: !readOnly,
          tabSize: preferences.editorTabSize,
        }}
      />
    </div>
  );
}
