"use client";

import { useState } from "react";
import Link from "next/link";

const BackIcon = () => (
  <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M15 19l-7-7 7-7" />
  </svg>
);

interface Scene {
  text: string;
  duration: number;
  backgroundColor?: string;
}

export default function StudioPage() {
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [scenes, setScenes] = useState<Scene[]>([
    { text: "Scene 1", duration: 3, backgroundColor: "#16213e" },
  ]);
  const [isCreating, setIsCreating] = useState(false);
  const [videoUrl, setVideoUrl] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const addScene = () => {
    setScenes([
      ...scenes,
      { text: `Scene ${scenes.length + 1}`, duration: 3, backgroundColor: "#16213e" },
    ]);
  };

  const updateScene = (index: number, field: keyof Scene, value: any) => {
    const newScenes = [...scenes];
    newScenes[index] = { ...newScenes[index], [field]: value };
    setScenes(newScenes);
  };

  const removeScene = (index: number) => {
    setScenes(scenes.filter((_, i) => i !== index));
  };

  const handleCreate = async () => {
    if (!title.trim()) {
      setError("Inserisci un titolo");
      return;
    }

    if (scenes.length === 0) {
      setError("Aggiungi almeno una scena");
      return;
    }

    setIsCreating(true);
    setError(null);

    try {
      const response = await fetch("/api/remotion/render", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ title, description, scenes }),
      });

      if (!response.ok) {
        throw new Error("Rendering failed");
      }

      const data = await response.json();
      setVideoUrl(data.videoUrl);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Errore nella creazione del video");
    } finally {
      setIsCreating(false);
    }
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
        <div className="max-w-4xl mx-auto px-4">
          <div className="bg-surface rounded-xl border border-border p-8">
            <h2 className="text-2xl font-bold text-foreground mb-6">Crea una nuova storia</h2>

            {error && (
              <div className="mb-6 p-4 bg-error/10 border border-error rounded-lg text-error">
                {error}
              </div>
            )}

            {videoUrl && (
              <div className="mb-6 p-4 bg-success/10 border border-success rounded-lg">
                <p className="text-success font-medium mb-3">✅ Video creato con successo!</p>
                <video src={videoUrl} controls className="w-full rounded-lg" />
                <button
                  onClick={() => {
                    setVideoUrl(null);
                    setTitle("");
                    setDescription("");
                    setScenes([{ text: "Scene 1", duration: 3, backgroundColor: "#16213e" }]);
                  }}
                  className="mt-4 px-6 py-2 bg-primary hover:bg-primary/90 text-white rounded-lg font-medium transition-colors"
                >
                  Crea un'altra storia
                </button>
              </div>
            )}

            {!videoUrl && (
              <>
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
                      rows={2}
                      className="w-full px-4 py-2 bg-background border border-border rounded-lg text-foreground placeholder:text-muted focus:outline-none focus:ring-2 focus:ring-primary/50"
                    />
                  </div>

                  <div>
                    <div className="flex justify-between items-center mb-4">
                      <label className="block text-sm font-medium text-foreground">
                        Scene ({scenes.length})
                      </label>
                      <button
                        onClick={addScene}
                        className="px-3 py-1 bg-secondary hover:bg-secondary/90 text-white rounded text-sm font-medium transition-colors"
                      >
                        + Aggiungi scena
                      </button>
                    </div>

                    <div className="space-y-4">
                      {scenes.map((scene, index) => (
                        <div key={index} className="p-4 bg-background border border-border rounded-lg space-y-3">
                          <div className="flex justify-between items-start">
                            <p className="font-medium text-foreground">Scena {index + 1}</p>
                            {scenes.length > 1 && (
                              <button
                                onClick={() => removeScene(index)}
                                className="text-error hover:text-error/80 text-sm"
                              >
                                Rimuovi
                              </button>
                            )}
                          </div>

                          <textarea
                            value={scene.text}
                            onChange={(e) => updateScene(index, "text", e.target.value)}
                            placeholder="Testo della scena..."
                            rows={2}
                            className="w-full px-3 py-2 bg-surface border border-border rounded text-foreground placeholder:text-muted focus:outline-none focus:ring-2 focus:ring-primary/50 text-sm"
                          />

                          <div className="grid grid-cols-2 gap-3">
                            <div>
                              <label className="text-xs text-muted mb-1 block">Durata (secondi)</label>
                              <input
                                type="number"
                                min="1"
                                max="30"
                                value={scene.duration}
                                onChange={(e) => updateScene(index, "duration", parseInt(e.target.value))}
                                className="w-full px-3 py-2 bg-surface border border-border rounded text-foreground focus:outline-none focus:ring-2 focus:ring-primary/50 text-sm"
                              />
                            </div>
                            <div>
                              <label className="text-xs text-muted mb-1 block">Colore sfondo</label>
                              <input
                                type="color"
                                value={scene.backgroundColor || "#16213e"}
                                onChange={(e) => updateScene(index, "backgroundColor", e.target.value)}
                                className="w-full h-10 rounded cursor-pointer"
                              />
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>

                  <button
                    onClick={handleCreate}
                    disabled={isCreating}
                    className="w-full px-6 py-3 bg-primary hover:bg-primary/90 disabled:opacity-50 text-white rounded-lg font-medium transition-colors"
                  >
                    {isCreating ? "Creazione in corso..." : "Crea video"}
                  </button>
                </div>
              </>
            )}
          </div>
        </div>
      </main>
    </div>
  );
}
