'use client';

import Link from 'next/link';
import { useState } from 'react';

interface FirecrawlResponse {
  screenshot: string;
  branding: {
    colorScheme: string;
    fonts: Array<{ family: string; count: number }>;
    colors: {
      primary: string;
      accent: string;
      background: string;
      textPrimary: string;
      link: string;
    };
    typography: {
      fontFamilies: {
        primary: string;
        heading: string;
      };
      fontStacks: {
        body: string[];
        heading: string[];
        paragraph: string[];
      };
      fontSizes: {
        h1: string;
        h2: string;
        body: string;
      };
    };
    spacing: {
      baseUnit: number;
      borderRadius: string;
    };
    images: {
      logo: string;
      favicon: string;
      ogImage: string | null;
    };
  };
  metadata: {
    title: string;
    description: string;
    url: string;
    [key: string]: any;
  };
  summary: string;
}

export default function Home() {
  const [website, setWebsite] = useState('');
  const [outreachGoal, setOutreachGoal] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [result, setResult] = useState<FirecrawlResponse | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);

    try {
      const response = await fetch('/api/generate', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ website }),
      });

      const data = await response.json();
      console.log('Response:', data);
      setResult(data);
    } catch (error) {
      console.error('Error:', error);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="flex h-screen bg-white font-sans">
      <div className="flex w-full">
        {/* Left side - Copy (always visible) */}
        <div className="flex w-1/2 h-screen items-center justify-center px-12">
          <div className="max-w-xl">
            <h1 className="text-5xl font-bold tracking-tight text-zinc-900 sm:text-6xl">
              Send personalized interactive games instead of boring outreach emails.
            </h1>
          </div>
        </div>

        {/* Right side - Form or Results */}
        <div className={`flex w-1/2 h-screen justify-center bg-zinc-50 px-12 py-12 overflow-y-auto ${!result ? 'items-center' : 'items-start'}`}>
          {!result ? (
            <div className="w-full max-w-md">
              <form onSubmit={handleSubmit} className="flex flex-col gap-4">
                <input
                  type="text"
                  placeholder="Outreach goal"
                  value={outreachGoal}
                  onChange={(e) => setOutreachGoal(e.target.value)}
                  className="rounded-xl border border-zinc-200 bg-white px-6 py-4 text-base text-zinc-900 placeholder-zinc-400 shadow-sm transition-all focus:border-zinc-400 focus:outline-none focus:ring-4 focus:ring-zinc-100"
                />
                <input
                  type="text"
                  placeholder="example.com"
                  value={website}
                  onChange={(e) => setWebsite(e.target.value)}
                  className="rounded-xl border border-zinc-200 bg-white px-6 py-4 text-base text-zinc-900 placeholder-zinc-400 shadow-sm transition-all focus:border-zinc-400 focus:outline-none focus:ring-4 focus:ring-zinc-100"
                  required
                />
                <button
                  type="submit"
                  disabled={isLoading}
                  className="rounded-xl bg-zinc-900 px-8 py-4 text-base font-semibold text-white shadow-lg transition-all hover:bg-zinc-800 hover:shadow-xl active:scale-95 disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  {isLoading ? 'Generating...' : 'Generate Game'}
                </button>
              </form>

              <div className="mt-6 flex flex-col items-center gap-3">
                <div className="flex items-center justify-center gap-2 text-sm text-zinc-500">
                  <svg className="h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" />
                  </svg>
                  <span>Powered by Cursor SDK</span>
                </div>
                <Link
                  href="/snake"
                  className="rounded-lg bg-zinc-100 px-4 py-2 text-sm font-medium text-zinc-700 transition-all hover:bg-zinc-200 hover:text-zinc-900"
                >
                  🐍 Play Granola Snake
                </Link>
              </div>
            </div>
          ) : (
            <div className="w-full max-w-2xl">
              {/* Header with back button */}
              <div className="mb-6">
                <button
                  onClick={() => {
                    setResult(null);
                    setWebsite('');
                  }}
                  className="rounded-lg bg-white px-4 py-2 text-sm font-medium text-zinc-900 shadow-sm transition-all hover:bg-zinc-100"
                >
                  ← New Analysis
                </button>
              </div>

              <div className="space-y-6">
                {/* Screenshot */}
                {result.screenshot && (
                  <div className="rounded-xl border border-zinc-200 bg-white p-4 shadow-sm">
                    <h2 className="mb-3 text-lg font-semibold text-zinc-900">Screenshot</h2>
                    <img
                      src={result.screenshot}
                      alt="Website screenshot"
                      className="w-full rounded-lg border border-zinc-200"
                    />
                  </div>
                )}

                {/* Summary */}
                {result.summary && (
                  <div className="rounded-xl border border-zinc-200 bg-white p-4 shadow-sm">
                    <h2 className="mb-3 text-lg font-semibold text-zinc-900">Summary</h2>
                    <p className="text-sm text-zinc-700 leading-relaxed">{result.summary}</p>
                  </div>
                )}

                {/* Branding Colors */}
                {result.branding?.colors && (
                  <div className="rounded-xl border border-zinc-200 bg-white p-4 shadow-sm">
                    <h2 className="mb-3 text-lg font-semibold text-zinc-900">Brand Colors</h2>
                    <div className="grid grid-cols-3 gap-3">
                      {Object.entries(result.branding.colors).map(([name, color]) => (
                        <div key={name} className="space-y-2">
                          <div
                            className="h-16 w-full rounded-lg border border-zinc-200 shadow-sm"
                            style={{ backgroundColor: color }}
                          />
                          <div>
                            <p className="text-xs font-medium text-zinc-900 capitalize">
                              {name.replace(/([A-Z])/g, ' $1').trim()}
                            </p>
                            <p className="font-mono text-xs text-zinc-500">{color}</p>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {/* Typography */}
                {result.branding?.typography && (
                  <div className="rounded-xl border border-zinc-200 bg-white p-4 shadow-sm">
                    <h2 className="mb-3 text-lg font-semibold text-zinc-900">Typography</h2>
                    <div className="space-y-3">
                      <div>
                        <h3 className="text-xs font-medium text-zinc-700">Primary Font</h3>
                        <p className="mt-1 text-sm text-zinc-900">
                          {result.branding.typography.fontFamilies.primary}
                        </p>
                      </div>
                      <div>
                        <h3 className="text-xs font-medium text-zinc-700">Font Sizes</h3>
                        <div className="mt-2 grid grid-cols-3 gap-3">
                          {Object.entries(result.branding.typography.fontSizes).map(([key, size]) => (
                            <div key={key}>
                              <p className="text-xs text-zinc-500 uppercase">{key}</p>
                              <p className="font-mono text-sm text-zinc-900">{size}</p>
                            </div>
                          ))}
                        </div>
                      </div>
                    </div>
                  </div>
                )}

                {/* Top Fonts */}
                {result.branding?.fonts && result.branding.fonts.length > 0 && (
                  <div className="rounded-xl border border-zinc-200 bg-white p-4 shadow-sm">
                    <h2 className="mb-3 text-lg font-semibold text-zinc-900">Font Usage</h2>
                    <div className="space-y-2">
                      {result.branding.fonts.slice(0, 5).map((font, idx) => (
                        <div key={idx} className="flex items-center justify-between">
                          <span className="text-sm text-zinc-900">{font.family}</span>
                          <span className="text-sm text-zinc-500">{font.count} uses</span>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {/* Metadata */}
                {result.metadata && (
                  <div className="rounded-xl border border-zinc-200 bg-white p-4 shadow-sm">
                    <h2 className="mb-3 text-lg font-semibold text-zinc-900">Metadata</h2>
                    <div className="space-y-2">
                      {result.branding?.images?.favicon && (
                        <div>
                          <h3 className="text-xs font-medium text-zinc-700">Favicon</h3>
                          <img
                            src={result.branding.images.favicon}
                            alt="Favicon"
                            className="mt-1 h-8 w-8 rounded border border-zinc-200"
                          />
                        </div>
                      )}
                      {result.metadata.title && (
                        <div>
                          <h3 className="text-xs font-medium text-zinc-700">Title</h3>
                          <p className="mt-1 text-sm text-zinc-900">{result.metadata.title}</p>
                        </div>
                      )}
                      {result.metadata.description && (
                        <div>
                          <h3 className="text-xs font-medium text-zinc-700">Description</h3>
                          <p className="mt-1 text-sm text-zinc-900">{result.metadata.description}</p>
                        </div>
                      )}
                      {result.metadata.url && (
                        <div>
                          <h3 className="text-xs font-medium text-zinc-700">URL</h3>
                          <a
                            href={result.metadata.url}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="mt-1 text-sm text-blue-600 hover:underline"
                          >
                            {result.metadata.url}
                          </a>
                        </div>
                      )}
                    </div>
                  </div>
                )}

                {/* CTA Button */}
                <div className="pt-4">
                  <button
                    onClick={() => {
                      const dataToPass = {
                        title: result.metadata?.title || 'Untitled',
                        outreachGoal: outreachGoal,
                      };
                      const encodedData = encodeURIComponent(JSON.stringify(dataToPass));
                      window.open(`/outreach?data=${encodedData}`, '_blank');
                    }}
                    className="block w-full rounded-xl bg-zinc-900 px-8 py-4 text-center text-base font-semibold text-white shadow-lg transition-all hover:bg-zinc-800 hover:shadow-xl active:scale-95"
                  >
                    Generate Page
                  </button>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
