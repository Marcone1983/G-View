"use client";

import Link from "next/link";

const BackIcon = () => (
  <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M15 19l-7-7 7-7" />
  </svg>
);

export default function MarketplacePage() {
  return (
    <div className="min-h-screen bg-background">
      <header className="fixed top-0 left-0 right-0 z-50 bg-background/80 backdrop-blur-lg border-b border-border">
        <div className="max-w-7xl mx-auto px-4 h-16 flex items-center gap-4">
          <Link href="/" className="text-muted hover:text-foreground transition-colors">
            <BackIcon />
          </Link>
          <h1 className="text-xl font-bold text-foreground">💰 Marketplace</h1>
        </div>
      </header>

      <main className="pt-16 pb-8">
        <div className="max-w-7xl mx-auto px-4">
          <h2 className="text-2xl font-bold text-foreground mb-8">Vendi o affitta le tue storie</h2>
          
          <div className="grid md:grid-cols-2 gap-8">
            <div className="bg-surface rounded-xl border border-border p-8">
              <h3 className="text-xl font-bold text-foreground mb-4">📊 Vendi le tue storie</h3>
              <p className="text-muted mb-6">Carica le tue storie e vendi i diritti. Guadagna il 95% di ogni vendita (5% royalty per GView).</p>
              <button className="w-full px-6 py-3 bg-primary hover:bg-primary/90 text-white rounded-lg font-medium transition-colors">Carica storia</button>
            </div>

            <div className="bg-surface rounded-xl border border-border p-8">
              <h3 className="text-xl font-bold text-foreground mb-4">🎥 Affitta le tue storie</h3>
              <p className="text-muted mb-6">Affitta le tue storie per un periodo limitato. Guadagna il 95% di ogni affitto (5% royalty per GView).</p>
              <button className="w-full px-6 py-3 bg-secondary hover:bg-secondary/90 text-white rounded-lg font-medium transition-colors">Affitta storia</button>
            </div>
          </div>

          <div className="mt-12">
            <h3 className="text-xl font-bold text-foreground mb-6">Storie disponibili</h3>
            <div className="grid md:grid-cols-3 gap-6">
              <div className="bg-surface rounded-xl border border-border overflow-hidden hover:border-primary/50 transition-colors">
                <div className="aspect-video bg-gradient-to-br from-primary/20 to-secondary/20 flex items-center justify-center">
                  <span className="text-4xl">🎬</span>
                </div>
                <div className="p-4">
                  <h4 className="font-bold text-foreground">Nessuna storia caricata</h4>
                  <p className="text-sm text-muted mt-2">Crea una storia nel Studio per venderla qui</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}
