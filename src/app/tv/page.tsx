"use client";

import { useState, useEffect } from "react";
import Link from "next/link";

const BackIcon = () => (
  <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M15 19l-7-7 7-7" />
  </svg>
);

interface Channel {
  id: string;
  name: string;
  url: string;
}

export default function TVPage() {
  const [channels, setChannels] = useState<Channel[]>([]);
  const [selectedChannel, setSelectedChannel] = useState<Channel | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const fetchChannels = async () => {
      try {
        setLoading(true);
        // Carica canali IPTV reali da API iptv-org
        const response = await fetch("https://iptv-org.github.io/api/channels.json?countries=IT");
        const data = await response.json();
        
        // Filtra canali con URL valido
        const validChannels = data
          .filter((ch: any) => ch.url && ch.name)
          .slice(0, 30);
        
        setChannels(validChannels);
        if (validChannels.length > 0) {
          setSelectedChannel(validChannels[0]);
        }
      } catch (err) {
        setError("Errore nel caricamento dei canali");
        console.error(err);
      } finally {
        setLoading(false);
      }
    };

    fetchChannels();
  }, []);

  return (
    <div className="min-h-screen bg-background">
      <header className="fixed top-0 left-0 right-0 z-50 bg-background/80 backdrop-blur-lg border-b border-border">
        <div className="max-w-7xl mx-auto px-4 h-16 flex items-center gap-4">
          <Link href="/" className="text-muted hover:text-foreground transition-colors">
            <BackIcon />
          </Link>
          <h1 className="text-xl font-bold text-foreground">📺 TV Live</h1>
        </div>
      </header>

      <main className="pt-16 pb-8">
        <div className="max-w-7xl mx-auto px-4">
          {loading ? (
            <div className="flex items-center justify-center h-96">
              <p className="text-muted">Caricamento canali...</p>
            </div>
          ) : error ? (
            <div className="flex items-center justify-center h-96">
              <p className="text-error">{error}</p>
            </div>
          ) : channels.length === 0 ? (
            <div className="flex items-center justify-center h-96">
              <p className="text-muted">Nessun canale disponibile</p>
            </div>
          ) : (
            <div className="grid lg:grid-cols-4 gap-6">
              {/* Player */}
              <div className="lg:col-span-3">
                {selectedChannel ? (
                  <div className="bg-black rounded-xl overflow-hidden">
                    <div className="aspect-video bg-black flex items-center justify-center">
                      <video
                        key={selectedChannel.url}
                        src={selectedChannel.url}
                        controls
                        autoPlay
                        className="w-full h-full"
                        onError={() => setError("Impossibile riprodurre questo canale")}
                      />
                    </div>
                    <div className="p-4 bg-surface">
                      <h2 className="text-xl font-bold text-foreground">{selectedChannel.name}</h2>
                    </div>
                  </div>
                ) : null}
              </div>

              {/* Channels List */}
              <div className="lg:col-span-1">
                <h3 className="font-bold text-foreground mb-4">Canali ({channels.length})</h3>
                <div className="space-y-2 max-h-[600px] overflow-y-auto">
                  {channels.map(channel => (
                    <button
                      key={channel.id}
                      onClick={() => setSelectedChannel(channel)}
                      className={`w-full text-left px-3 py-2 rounded-lg transition-colors text-sm ${
                        selectedChannel?.id === channel.id
                          ? "bg-primary text-white"
                          : "bg-surface text-muted hover:bg-surface/80"
                      }`}
                    >
                      <p className="truncate">{channel.name}</p>
                    </button>
                  ))}
                </div>
              </div>
            </div>
          )}
        </div>
      </main>
    </div>
  );
}
