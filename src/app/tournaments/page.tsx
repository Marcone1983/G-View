"use client";

import Link from "next/link";

const BackIcon = () => (
  <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M15 19l-7-7 7-7" />
  </svg>
);

export default function TournamentsPage() {
  return (
    <div className="min-h-screen bg-background">
      <header className="fixed top-0 left-0 right-0 z-50 bg-background/80 backdrop-blur-lg border-b border-border">
        <div className="max-w-7xl mx-auto px-4 h-16 flex items-center gap-4">
          <Link href="/" className="text-muted hover:text-foreground transition-colors">
            <BackIcon />
          </Link>
          <h1 className="text-xl font-bold text-foreground">🎮 Tornei</h1>
        </div>
      </header>

      <main className="pt-16 pb-8">
        <div className="max-w-7xl mx-auto px-4">
          <h2 className="text-2xl font-bold text-foreground mb-8">Tornei Mensili</h2>
          
          <div className="bg-surface rounded-xl border border-border p-8 mb-8">
            <div className="flex justify-between items-start mb-6">
              <div>
                <h3 className="text-xl font-bold text-foreground">Torneo di Gennaio</h3>
                <p className="text-muted mt-2">Tema: "Avventure Fantastiche"</p>
              </div>
              <div className="text-right">
                <p className="text-sm text-muted">Scadenza</p>
                <p className="text-2xl font-bold text-primary">31 Gen</p>
              </div>
            </div>
            <button className="w-full px-6 py-3 bg-primary hover:bg-primary/90 text-white rounded-lg font-medium transition-colors">
              Partecipa al torneo
            </button>
          </div>

          <div className="mt-12">
            <h3 className="text-xl font-bold text-foreground mb-6">Premi</h3>
            <div className="grid md:grid-cols-3 gap-6">
              <div className="bg-gradient-to-br from-yellow-500/20 to-yellow-600/20 rounded-xl border border-yellow-500/30 p-6 text-center">
                <p className="text-3xl mb-2">🥇</p>
                <p className="font-bold text-foreground">1° Posto</p>
                <p className="text-sm text-muted mt-2">Spotlight sulla homepage</p>
              </div>
              <div className="bg-gradient-to-br from-gray-400/20 to-gray-500/20 rounded-xl border border-gray-400/30 p-6 text-center">
                <p className="text-3xl mb-2">🥈</p>
                <p className="font-bold text-foreground">2° Posto</p>
                <p className="text-sm text-muted mt-2">Promozione nei social</p>
              </div>
              <div className="bg-gradient-to-br from-orange-500/20 to-orange-600/20 rounded-xl border border-orange-500/30 p-6 text-center">
                <p className="text-3xl mb-2">🥉</p>
                <p className="font-bold text-foreground">3° Posto</p>
                <p className="text-sm text-muted mt-2">Badge esclusivo</p>
              </div>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}
