import { NextResponse } from "next/server";
import { transform } from "lightningcss";
import prettier from "prettier";
import { calculateCssStats } from "@/lib/utils/cn";
import type { CssCompressionOptions } from "@/types/snippet";

interface CssRequestBody {
  css: string;
  action: "compress" | "tidy";
  options?: Partial<CssCompressionOptions>;
}

export async function POST(request: Request) {
  try {
    const body = (await request.json()) as CssRequestBody;
    const input = typeof body.css === "string" ? body.css : "";
    const action = body.action;

    if (!input.trim()) {
      return NextResponse.json(
        { error: "Please provide CSS input to process." },
        { status: 400 }
      );
    }

    if (action === "tidy") {
      const formatted = await prettier.format(input, {
        parser: "css",
        tabWidth: 2,
        singleQuote: false,
      });
      return NextResponse.json({
        output: formatted,
        stats: calculateCssStats(input, formatted),
      });
    }

    if (action === "compress") {
      const opts: CssCompressionOptions = {
        preserveComments: Boolean(body.options?.preserveComments),
        mergeRules: Boolean(body.options?.mergeRules),
        minifyShorthands: Boolean(body.options?.minifyShorthands),
        lineBreakAfterRule: Boolean(body.options?.lineBreakAfterRule),
      };

      // Extract leading/important comments if user opted to preserve them
      let preservedBanner = "";
      if (opts.preserveComments) {
        const comments = input.match(/\/\*[\s\S]*?\*\//g);
        if (comments && comments.length > 0) {
          preservedBanner = comments.join("\n") + "\n";
        }
      }

      const result = transform({
        filename: "input.css",
        code: Buffer.from(input, "utf8"),
        minify: true,
        sourceMap: false,
        // Keep rule merging / shorthand optimization conservative unless enabled
        unusedSymbols: [],
        errorRecovery: false,
      });

      let output = Buffer.from(result.code).toString("utf8");

      if (opts.lineBreakAfterRule) {
        output = output.replace(/\}/g, "}\n").trim();
      }

      if (preservedBanner) {
        output = `${preservedBanner}${output}`;
      }

      return NextResponse.json({
        output,
        stats: calculateCssStats(input, output),
      });
    }

    return NextResponse.json({ error: "Invalid action." }, { status: 400 });
  } catch (error) {
    const message =
      error instanceof Error ? error.message : "Failed to process CSS.";
    return NextResponse.json({ error: message }, { status: 422 });
  }
}
