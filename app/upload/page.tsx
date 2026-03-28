"use client";

import { useState, useCallback } from "react";
import { useRouter } from "next/navigation";
import AppLayout from "@/components/layout/AppLayout";
import { Button, Card } from "@/components/ui";
import { Upload, FileText, ArrowLeft, CheckCircle } from "lucide-react";

export default function UploadPage() {
  const router = useRouter();
  const [dragOver, setDragOver] = useState(false);
  const [uploaded, setUploaded] = useState<{ name: string; size: string } | null>(null);
  const [pastedText, setPastedText] = useState("");
  const [mode, setMode] = useState<"file" | "text">("file");

  const handleDrop = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setDragOver(false);
    const file = e.dataTransfer.files[0];
    if (file) {
      setUploaded({ name: file.name, size: formatSize(file.size) });
    }
  }, []);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) setUploaded({ name: file.name, size: formatSize(file.size) });
  };

  const canProceed = (mode === "file" && uploaded) || (mode === "text" && pastedText.trim().length > 50);

  // Simulate: always routes to action chooser for c5 (demo contract)
  const handleProceed = () => {
    router.push("/action/c5?source=upload");
  };

  return (
    <AppLayout>
      <div className="max-w-2xl mx-auto px-6 py-10">
        {/* Back */}
        <button
          onClick={() => router.push("/")}
          className="flex items-center gap-1.5 text-sm text-gray-500 hover:text-gray-800 mb-8 transition-colors"
        >
          <ArrowLeft className="w-4 h-4" /> Back to home
        </button>

        <h1 className="text-2xl font-bold text-gray-900 mb-1">Upload Contract</h1>
        <p className="text-gray-500 text-sm mb-8">
          Upload a file or paste contract text to begin analysis.
        </p>

        {/* Mode toggle */}
        <div className="flex gap-2 mb-6">
          {(["file", "text"] as const).map((m) => (
            <button
              key={m}
              onClick={() => setMode(m)}
              className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
                mode === m
                  ? "bg-indigo-600 text-white"
                  : "bg-white border border-gray-300 text-gray-600 hover:bg-gray-50"
              }`}
            >
              {m === "file" ? "Upload File" : "Paste Text"}
            </button>
          ))}
        </div>

        {mode === "file" ? (
          <>
            {/* Drop zone */}
            {!uploaded ? (
              <div
                onDragOver={(e) => { e.preventDefault(); setDragOver(true); }}
                onDragLeave={() => setDragOver(false)}
                onDrop={handleDrop}
                className={`
                  border-2 border-dashed rounded-xl p-12 text-center transition-all duration-200
                  ${dragOver
                    ? "border-indigo-400 bg-indigo-50"
                    : "border-gray-300 hover:border-indigo-300 hover:bg-gray-50"
                  }
                `}
              >
                <Upload className="w-10 h-10 text-gray-400 mx-auto mb-4" />
                <p className="text-gray-600 font-medium mb-1">
                  Drag & drop your contract here
                </p>
                <p className="text-sm text-gray-400 mb-4">
                  Supports PDF, DOCX, DOC, TXT — up to 10MB
                </p>
                <label className="cursor-pointer inline-flex items-center gap-2 px-4 py-2 bg-indigo-600 text-white text-sm font-medium rounded-lg hover:bg-indigo-700 transition-colors">
                  <Upload className="w-4 h-4" />
                  Browse Files
                  <input type="file" className="hidden" accept=".pdf,.docx,.doc,.txt" onChange={handleFileChange} />
                </label>
              </div>
            ) : (
              <Card className="p-5">
                <div className="flex items-center gap-4">
                  <div className="w-12 h-12 bg-green-100 rounded-xl flex items-center justify-center">
                    <CheckCircle className="w-6 h-6 text-green-600" />
                  </div>
                  <div className="flex-1">
                    <p className="font-medium text-gray-900">{uploaded.name}</p>
                    <p className="text-sm text-gray-500">{uploaded.size} · Ready to analyze</p>
                  </div>
                  <button
                    onClick={() => setUploaded(null)}
                    className="text-sm text-gray-400 hover:text-red-500 transition-colors"
                  >
                    Remove
                  </button>
                </div>
              </Card>
            )}
          </>
        ) : (
          <div>
            <textarea
              value={pastedText}
              onChange={(e) => setPastedText(e.target.value)}
              placeholder="Paste your contract text here…"
              className="w-full h-64 px-4 py-3 border border-gray-300 rounded-xl text-sm font-mono text-gray-700 resize-none focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
            />
            <p className="text-xs text-gray-400 mt-1">
              {pastedText.length} characters · Minimum 50 required
            </p>
          </div>
        )}

        {/* Proceed */}
        <div className="mt-8 flex gap-3">
          <Button
            onClick={handleProceed}
            disabled={!canProceed}
            size="lg"
            className="flex-1"
          >
            <FileText className="w-4 h-4" />
            Analyze Contract
          </Button>
        </div>

        <p className="text-xs text-gray-400 text-center mt-4">
          Your contract is processed securely and never stored without your permission.
        </p>
      </div>
    </AppLayout>
  );
}

function formatSize(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}
