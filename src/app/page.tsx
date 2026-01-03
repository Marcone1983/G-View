"use client";

import Link from "next/link";

export default function Home() {
  return (
    <div className="min-h-screen bg-background">
      <header className="fixed top-0 left-0 right-0 z-50 bg-background/80 backdrop-blur-lg border-b border-border">
        <div className="max-w-7xl mx-auto px-4 h-16 flex items-center justify-between">
          <h1 className="text-2xl font-bold text-foreground">GView</h1>
          <nav className="flex gap-6">
            <Link href="/tv" className="text-muted hover:text-foreground transition-colors">
              TV Live
            </Link>
            <Link href="/studio" className="text-muted hover:text-foreground transition-colors">
              Crea la tua storia
            </Link>
            <Link href="/marketplace" className="text-muted hover:text-foreground transition-colors">
              Marketplace
            </Link>
            <Link href="/leaderboard" className="text-muted hover:text-foreground transition-colors">
              Leaderboard
            </Link>
            <Link href="/tournaments" className="text-muted hover:text-foreground transition-colors">
              Tornei
            </Link>
          </nav>
        </div>
      </header>

      <main className="pt-16 max-w-7xl mx-auto px-4 py-16">
        <h2 className="text-4xl font-bold text-foreground mb-4">GView - La Tua TV Personalizzata</h2>
        <p className="text-lg text-muted mb-8">Guarda canali TV reali, crea storie, vendi i tuoi contenuti e vinci tornei</p>
        <div className="flex gap-4">
          <Link href="/tv" className="px-6 py-3 bg-primary hover:bg-primary/90 text-white rounded-lg font-medium transition-colors">
            Guarda TV Live
          </Link>
          <Link href="/studio" className="px-6 py-3 bg-secondary hover:bg-secondary/90 text-white rounded-lg font-medium transition-colors">
            Crea Video
          </Link>
        </div>
      </main>
    </div>
  );
}
