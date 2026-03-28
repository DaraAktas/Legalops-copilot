"use client";

/**
 * DiffView — word-level inline diff between originalText and revisedText.
 *
 * Uses a simple LCS-based word diff (no external dependency).
 * Renders:
 *   - Deleted words in red with strikethrough
 *   - Added words in green with underline
 *   - Unchanged words in normal color
 */

type DiffOp = { type: "equal" | "delete" | "insert"; text: string };

function wordDiff(original: string, revised: string): DiffOp[] {
  const origWords = original.split(/(\s+)/);
  const newWords = revised.split(/(\s+)/);

  // Build LCS table
  const m = origWords.length;
  const n = newWords.length;
  const dp: number[][] = Array.from({ length: m + 1 }, () => new Array(n + 1).fill(0));

  for (let i = 1; i <= m; i++) {
    for (let j = 1; j <= n; j++) {
      if (origWords[i - 1] === newWords[j - 1]) {
        dp[i][j] = dp[i - 1][j - 1] + 1;
      } else {
        dp[i][j] = Math.max(dp[i - 1][j], dp[i][j - 1]);
      }
    }
  }

  // Backtrack
  const ops: DiffOp[] = [];
  let i = m, j = n;
  while (i > 0 || j > 0) {
    if (i > 0 && j > 0 && origWords[i - 1] === newWords[j - 1]) {
      ops.unshift({ type: "equal", text: origWords[i - 1] });
      i--; j--;
    } else if (j > 0 && (i === 0 || dp[i][j - 1] >= dp[i - 1][j])) {
      ops.unshift({ type: "insert", text: newWords[j - 1] });
      j--;
    } else {
      ops.unshift({ type: "delete", text: origWords[i - 1] });
      i--;
    }
  }

  return ops;
}

export function DiffView({
  original,
  revised,
  className,
}: {
  original: string;
  revised: string;
  className?: string;
}) {
  const ops = wordDiff(original, revised);
  const hasChanges = ops.some((o) => o.type !== "equal");

  if (!hasChanges) {
    return (
      <p className={`text-xs text-gray-500 font-mono leading-relaxed ${className ?? ""}`}>
        {original}
      </p>
    );
  }

  return (
    <p className={`text-xs font-mono leading-relaxed ${className ?? ""}`}>
      {ops.map((op, i) => {
        if (op.type === "equal") {
          return <span key={i} className="text-gray-700">{op.text}</span>;
        }
        if (op.type === "delete") {
          return (
            <span key={i} className="text-red-600 bg-red-100 line-through px-0.5 rounded-sm">
              {op.text}
            </span>
          );
        }
        return (
          <span key={i} className="text-green-700 bg-green-100 underline px-0.5 rounded-sm">
            {op.text}
          </span>
        );
      })}
    </p>
  );
}

/** Side-by-side diff view with labels */
export function SideBySideDiff({
  original,
  revised,
}: {
  original: string;
  revised: string;
}) {
  return (
    <div className="grid grid-cols-2 gap-2 text-xs font-mono">
      <div className="bg-red-50 border border-red-200 rounded-lg p-3">
        <p className="font-sans font-semibold text-red-600 mb-2 text-xs">− Original</p>
        <DiffView original={original} revised={revised} />
      </div>
      <div className="bg-green-50 border border-green-200 rounded-lg p-3">
        <p className="font-sans font-semibold text-green-600 mb-2 text-xs">+ Revised</p>
        <DiffView original={revised} revised={revised} />
      </div>
    </div>
  );
}

/** Inline unified diff */
export function InlineDiff({ original, revised }: { original: string; revised: string }) {
  return (
    <div className="bg-gray-50 border border-gray-200 rounded-lg p-3">
      <p className="text-xs text-gray-400 font-sans mb-2">Inline diff</p>
      <DiffView original={original} revised={revised} />
    </div>
  );
}
