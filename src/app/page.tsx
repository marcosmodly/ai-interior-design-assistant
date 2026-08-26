"use client";

import { useState } from "react";
import { STYLE_OPTIONS } from "@/lib/types";
import type { DesignResult } from "@/lib/types";

function fileToBase64(file: File): Promise<{ data: string; mediaType: string }> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      const result = reader.result as string;
      resolve({
        data: result.slice(result.indexOf(",") + 1),
        mediaType: file.type,
      });
    };
    reader.onerror = () => reject(reader.error);
    reader.readAsDataURL(file);
  });
}

function shoppingSearchUrl(query: string): string {
  return `https://www.google.com/search?tbm=shop&q=${encodeURIComponent(query)}`;
}

export default function Home() {
  const [file, setFile] = useState<File | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [style, setStyle] = useState<string>(STYLE_OPTIONS[0]);
  const [notes, setNotes] = useState("");
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<DesignResult | null>(null);
  const [error, setError] = useState<string | null>(null);

  function handleFileChange(e: React.ChangeEvent<HTMLInputElement>) {
    const selected = e.target.files?.[0] ?? null;
    setFile(selected);
    setResult(null);
    setError(null);
    if (previewUrl) URL.revokeObjectURL(previewUrl);
    setPreviewUrl(selected ? URL.createObjectURL(selected) : null);
  }

  async function handleGenerate() {
    if (!file) return;
    setLoading(true);
    setError(null);
    setResult(null);

    try {
      const { data, mediaType } = await fileToBase64(file);
      const res = await fetch("/api/design", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ base64Image: data, mediaType, style, notes }),
      });
      const responseData = await res.json();
      if (!res.ok) {
        setError(responseData.error ?? "Something went wrong generating the design.");
        return;
      }
      setResult(responseData as DesignResult);
    } catch {
      setError("Couldn't read or upload that image. Try again.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="mx-auto flex min-h-screen max-w-3xl flex-col gap-8 px-6 py-16">
      <header className="flex flex-col gap-2">
        <h1 className="text-3xl font-bold tracking-tight text-slate-900">
          AI Interior Design Assistant
        </h1>
        <p className="text-slate-600">
          Upload a photo of a room, pick a style, and get a concept, color palette, furniture
          suggestions with real dimensions, materials, and lighting — grounded in your actual
          room, not a generic template.
        </p>
      </header>

      <div className="flex flex-col gap-4">
        <label className="flex cursor-pointer flex-col items-center justify-center gap-2 overflow-hidden rounded-2xl border-2 border-dashed border-slate-300 px-6 py-10 text-center transition hover:border-slate-400">
          <input type="file" accept="image/jpeg,image/png,image/webp" onChange={handleFileChange} className="hidden" />
          {previewUrl ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={previewUrl} alt="Room preview" className="max-h-64 rounded-lg object-contain" />
          ) : (
            <>
              <span className="text-sm font-medium text-slate-700">Click to choose a room photo</span>
              <span className="text-xs text-slate-400">JPEG, PNG, or WebP — up to 5MB</span>
            </>
          )}
        </label>

        <div className="flex flex-col gap-1.5">
          <span className="text-sm font-medium text-slate-700">Style</span>
          <div className="flex flex-wrap gap-1.5">
            {STYLE_OPTIONS.map((s) => (
              <button
                key={s}
                type="button"
                onClick={() => setStyle(s)}
                className={`rounded-full px-3 py-1 text-xs font-medium transition ${
                  style === s
                    ? "bg-slate-900 text-white"
                    : "border border-slate-300 text-slate-600 hover:bg-slate-100"
                }`}
              >
                {s}
              </button>
            ))}
          </div>
        </div>

        <label className="flex flex-col gap-1.5">
          <span className="text-sm font-medium text-slate-700">
            Notes <span className="font-normal text-slate-400">(optional — budget, must-keep pieces, etc.)</span>
          </span>
          <textarea
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
            rows={2}
            placeholder="e.g. Keep the existing sofa, budget-conscious, needs a home-office corner"
            className="rounded-lg border border-slate-300 px-4 py-2.5 text-sm outline-none focus:border-slate-500"
          />
        </label>

        <button
          type="button"
          onClick={handleGenerate}
          disabled={!file || loading}
          className="self-start rounded-lg bg-slate-900 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-slate-700 disabled:opacity-50"
        >
          {loading ? "Designing…" : "Generate design"}
        </button>
      </div>

      {error && (
        <p className="rounded-lg border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700">
          {error}
        </p>
      )}

      {loading && (
        <p className="text-sm text-slate-500">
          Looking at the room and putting together a design plan — this usually takes 15-25 seconds.
        </p>
      )}

      {result && (
        <div className="flex flex-col gap-8">
          <section className="flex flex-col gap-2 rounded-2xl border border-slate-200 p-6">
            <span className="text-xs font-semibold uppercase tracking-wide text-slate-400">
              {result.roomType} · {result.style}
            </span>
            <p className="text-sm leading-relaxed text-slate-700">{result.concept}</p>
          </section>

          <section className="flex flex-col gap-3">
            <h2 className="text-lg font-semibold text-slate-900">Color palette</h2>
            <div className="flex flex-wrap gap-3">
              {result.colorPalette.map((c) => (
                <div key={c.hex} className="flex flex-col items-center gap-1.5">
                  <div
                    className="h-14 w-14 rounded-full border border-slate-200"
                    style={{ backgroundColor: c.hex }}
                  />
                  <span className="text-xs font-medium text-slate-600">{c.name}</span>
                  <span className="text-[11px] text-slate-400">{c.hex}</span>
                </div>
              ))}
            </div>
          </section>

          <section className="flex flex-col gap-3">
            <h2 className="text-lg font-semibold text-slate-900">Furniture & decor</h2>
            <div className="flex flex-col gap-3">
              {result.furniture.map((f) => (
                <div key={f.item} className="rounded-xl border border-slate-200 p-4">
                  <div className="flex items-start justify-between gap-4">
                    <h3 className="font-semibold text-slate-900">{f.item}</h3>
                    <a
                      href={shoppingSearchUrl(f.searchQuery)}
                      target="_blank"
                      rel="noopener noreferrer nofollow"
                      className="whitespace-nowrap text-xs font-medium text-blue-600 hover:underline"
                    >
                      Shop similar →
                    </a>
                  </div>
                  <p className="mt-1 text-sm text-slate-600">{f.description}</p>
                  <dl className="mt-2 flex flex-wrap gap-x-6 gap-y-1 text-xs text-slate-500">
                    <div>
                      <dt className="inline font-medium text-slate-600">Dimensions: </dt>
                      <dd className="inline">{f.approxDimensions}</dd>
                    </div>
                    <div>
                      <dt className="inline font-medium text-slate-600">Materials: </dt>
                      <dd className="inline">{f.materials}</dd>
                    </div>
                  </dl>
                </div>
              ))}
            </div>
          </section>

          <div className="grid grid-cols-1 gap-6 sm:grid-cols-2">
            <section className="flex flex-col gap-3">
              <h2 className="text-lg font-semibold text-slate-900">Materials & finishes</h2>
              <ul className="flex flex-col gap-1.5">
                {result.materials.map((m) => (
                  <li key={m} className="text-sm text-slate-700">
                    • {m}
                  </li>
                ))}
              </ul>
            </section>

            <section className="flex flex-col gap-3">
              <h2 className="text-lg font-semibold text-slate-900">Lighting</h2>
              <ul className="flex flex-col gap-1.5">
                {result.lighting.map((l) => (
                  <li key={l} className="text-sm text-slate-700">
                    • {l}
                  </li>
                ))}
              </ul>
            </section>
          </div>
        </div>
      )}
    </main>
  );
}
