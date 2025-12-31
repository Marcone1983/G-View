# GView 📺

**Nel Growverse, ognuno merita la propria TV.**

GView è un'applicazione mobile rivoluzionaria che offre un'esperienza televisiva completamente personalizzata grazie all'intelligenza artificiale.

![GView Logo](assets/images/icon.png)

## 🌟 Caratteristiche Principali

### 🎯 Feed Video Personalizzato
- Sistema di voto **pollice su/giù** per insegnare all'AI i tuoi gusti
- I video con pollice giù spariscono **per sempre**
- L'AI analizza le tue preferenze e personalizza il feed

### 📺 TV Mode
- Autoplay continuo senza interruzioni
- Niente ricerche, niente scroll
- Puro intrattenimento personalizzato

### ✨ AI Stories
- Diventa il **regista** delle tue serie TV
- Scegli un tema e l'AI genera episodi
- **Vota** cosa succede dopo nella storia
- Episodi interattivi generati dall'intelligenza artificiale

### 📊 AI Learning Stats
- Visualizza cosa l'AI ha imparato sui tuoi gusti
- Categorie preferite
- Tag che ami e tag che eviti
- Accuratezza dell'AI in tempo reale

## 🛠️ Tech Stack

- **Frontend**: React Native + Expo SDK 54
- **Styling**: NativeWind (Tailwind CSS)
- **Backend**: Node.js + tRPC
- **Database**: PostgreSQL + Drizzle ORM
- **AI**: LLM integrato per generazione storie

## 🚀 Quick Start

```bash
# Installa dipendenze
pnpm install

# Avvia in development
pnpm dev

# Esegui test
pnpm test
```

## 📱 Struttura App

```
app/
├── (tabs)/
│   ├── index.tsx      # Home Feed
│   ├── stories.tsx    # AI Stories
│   ├── discover.tsx   # Esplora categorie
│   └── profile.tsx    # Profilo e stats
├── tv-mode.tsx        # Modalità TV
├── ai-stats.tsx       # Statistiche AI
├── create-story.tsx   # Crea nuova storia
└── story-player.tsx   # Player storie interattive
```

## 🎨 Brand Colors

| Colore | Hex | Uso |
|--------|-----|-----|
| Primary | `#8B5CF6` | Viola - Colore principale |
| Secondary | `#EC4899` | Rosa - Accenti |
| Accent | `#06B6D4` | Cyan - Highlights |

## 📄 Licenza

Proprietà di Growverse. Tutti i diritti riservati.

---

**GView** - *La TV che impara chi sei* 🚀
