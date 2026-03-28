"use client";

import { useState } from "react";
import { MessageSquare, CheckCircle, Send } from "lucide-react";
import type { Comment } from "@/lib/types";

interface Props {
  contractId: string;
  suggestionId?: string;
  comments: Comment[];
  onAdd: (text: string) => void;
  onResolve: (id: string) => void;
  currentUser?: string;
}

export function CommentThread({
  contractId,
  suggestionId,
  comments,
  onAdd,
  onResolve,
  currentUser = "You",
}: Props) {
  const [draft, setDraft] = useState("");
  const [expanded, setExpanded] = useState(false);

  const relevant = comments.filter(
    (c) => c.contractId === contractId && c.suggestionId === suggestionId
  );
  const unresolved = relevant.filter((c) => !c.resolved);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const text = draft.trim();
    if (!text) return;
    onAdd(text);
    setDraft("");
    setExpanded(true);
  };

  return (
    <div className="mt-3 border-t border-gray-100 pt-3">
      {/* Toggle */}
      <button
        type="button"
        onClick={() => setExpanded(!expanded)}
        className="flex items-center gap-1.5 text-xs text-gray-500 hover:text-indigo-600 transition-colors"
      >
        <MessageSquare className="w-3.5 h-3.5" />
        {unresolved.length > 0
          ? `${unresolved.length} comment${unresolved.length > 1 ? "s" : ""}`
          : "Add comment"}
      </button>

      {expanded && (
        <div className="mt-2 space-y-2">
          {/* Existing comments */}
          {relevant.map((c) => (
            <div
              key={c.id}
              className={`rounded-lg px-3 py-2 text-xs ${
                c.resolved ? "bg-gray-50 text-gray-400" : "bg-indigo-50 text-gray-700"
              }`}
            >
              <div className="flex items-center justify-between mb-0.5">
                <span className="font-semibold">{c.author}</span>
                <div className="flex items-center gap-2 text-gray-400">
                  <span>
                    {new Date(c.createdAt).toLocaleTimeString("en-GB", {
                      hour: "2-digit", minute: "2-digit",
                    })}
                  </span>
                  {!c.resolved && (
                    <button
                      type="button"
                      onClick={() => onResolve(c.id)}
                      title="Resolve"
                      className="hover:text-green-600 transition-colors"
                    >
                      <CheckCircle className="w-3.5 h-3.5" />
                    </button>
                  )}
                </div>
              </div>
              <p className="leading-relaxed">{c.text}</p>
            </div>
          ))}

          {/* New comment input */}
          <form onSubmit={handleSubmit} className="flex items-center gap-2">
            <input
              type="text"
              value={draft}
              onChange={(e) => setDraft(e.target.value)}
              placeholder="Add a note or question…"
              className="flex-1 text-xs px-3 py-1.5 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-400"
            />
            <button
              type="submit"
              disabled={!draft.trim()}
              className="p-1.5 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 disabled:opacity-40 transition-colors"
            >
              <Send className="w-3 h-3" />
            </button>
          </form>
        </div>
      )}
    </div>
  );
}
