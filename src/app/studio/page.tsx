"use client";

import { useState } from "react";
import Link from "next/link";

const BackIcon = () => (
  <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M15 19l-7-7 7-7" />
  </svg>
);

export default function StudioPage() {
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [isCreating, setIsCreating] = useState(false);

  const handleCreate = async () => {
    if (!title.trim()) {
      alert("Inserisci un titolo");
      return;
    }

    setIsCreating(true);
    // TODO: Integrare Remotion per generare video reale
    setTimeout(() => {
      alert("Funzionalità in sviluppo - Remotion integration");
      setIsCreating(false);
    }, 1000);
  };

  return (
    <div className="min-h-screen bg-background">
      <header className="fixed top-0 left-0 right-0 z-50 bg-background/80 backdrop-blur-lg border-b border-border">
        <div className="max-w-7xl mx-auto px-4 h-16 flex items-center gap-4">
          <Link href="/" className="text-muted hover:text-foreground transition-colors">
            <BackIcon />
          </Link>
          <h1 className="text-xl font-bold text-foreground">🎬 Crea la tua storia</h1>
        </div>
      </header>

      <main className="pt-16 pb-8">
        <div className="max-w-2xl mx-auto px-4">
          <div className="bg-surface rounded-xl border border-border p-8">
            <h2 className="text-2xl font-bold text-foreground mb-6">Crea una nuova storia</h2>
            
            <div className="space-y-6">
              <div>
                <label className="block text-sm font-medium text-foreground mb-2">
                  Titolo della storia
                </label>
                <input
                  type="text"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder="Es: La mia avventura"
                  className="w-full px-4 py-2 bg-background border border-border rounded-lg text-foreground placeholder:text-muted focus:outline-none focus:ring-2 focus:ring-primary/50"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-foreground mb-2">
                  Descrizione (opzionale)
                </label>
                <textarea
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  placeholder="Descrivi la tua storia..."
                  rows={4}
                  className="w-full px-4 py-2 bg-background border border-border rounded-lg text-foreground placeholder:text-muted focus:outline-none focus:ring-2 focus:ring-primary/50"
                />
              </div>

              <button
                onClick={handleCreate}
                disabled={isCreating}
                className="w-full px-6 py-3 bg-primary hover:bg-primary/90 disabled:opacity-50 text-white rounded-lg font-medium transition-colors"
              >
                {isCreating ? "Creazione in corso..." : "Crea storia"}
              </button>
            </div>

            <div className="mt-8 p-4 bg-background rounded-lg border border-border">
              <p className="text-sm text-muted">
                <strong>Nota:</strong> Utilizza Remotion per generare video animati di alta qualità. I video verranno creati con AI e potrai venderli nel Marketplace.
              </p>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}
