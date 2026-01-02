# GView Web App - Design Document

## Overview
GView è una piattaforma web per la creazione, condivisione e monetizzazione di serie TV animate generate con AI. Integrata nel Growverse tramite il Growser e accessibile da browser mobile.

## Target Platforms
- **Growser** (browser interno Growverse su UE5)
- **Browser Mobile** (Chrome, Safari, Firefox)
- **Browser Desktop** (per creator che editano)

## Color Palette
| Token | Light | Dark | Usage |
|-------|-------|------|-------|
| primary | #8B5CF6 | #A78BFA | Accent, buttons, links |
| secondary | #EC4899 | #F472B6 | Highlights, badges |
| accent | #06B6D4 | #22D3EE | Special elements |
| background | #FFFFFF | #0F0F0F | Page background |
| surface | #F8FAFC | #1A1A1A | Cards, panels |
| foreground | #1E293B | #F1F5F9 | Text |
| muted | #64748B | #94A3B8 | Secondary text |
| border | #E2E8F0 | #2D2D2D | Borders |
| success | #22C55E | #4ADE80 | Success states |
| error | #EF4444 | #F87171 | Error states |

## Screen List

### 1. Homepage / Feed
- Hero section con video in evidenza
- Feed personalizzato serie TV
- Sezione "Trending Now"
- Sezione "Nuove Uscite"
- Sezione "Per Te" (AI-curated)

### 2. TV Live
- Grid canali TV disponibili
- Player video fullscreen
- Filtri: categoria, paese, lingua
- Lista preferiti

### 3. Studio (Editor Remotion)
- Canvas preview video
- Timeline con scene
- Panel proprietà (testo, immagini, animazioni)
- Library asset (templates, musica, effetti)
- Export settings

### 4. Marketplace
- Grid serie TV in vendita/affitto
- Filtri: genere, prezzo, rating
- Dettaglio serie con trailer
- Pulsante acquista/affitta
- Recensioni utenti

### 5. Tornei
- Torneo attivo con countdown
- Tema del mese
- Submissions dei partecipanti
- Sistema votazione
- Leaderboard torneo
- Archivio tornei passati

### 6. Leaderboard
- Top Creator (per guadagni, voti, views)
- Top Serie TV (per rating, views, vendite)
- Filtri temporali: settimana, mese, anno, sempre

### 7. Profilo Utente
- Avatar e info
- Statistiche (views, likes, guadagni)
- Badge e livello
- Serie TV create
- Serie TV acquistate
- Storico transazioni

### 8. Creator Dashboard
- Analytics dettagliati
- Guadagni e royalties
- Gestione serie TV
- Impostazioni payout

## Key User Flows

### Flow 1: Creare una Serie TV
1. User clicca "Crea" → Studio
2. Sceglie template o inizia da zero
3. Aggiunge scene, testo, immagini
4. Preview in tempo reale
5. Esporta video
6. Pubblica su Marketplace (gratis, vendita, affitto)

### Flow 2: Acquistare una Serie TV
1. User naviga Marketplace
2. Trova serie interessante
3. Guarda trailer/preview
4. Clicca "Acquista" o "Affitta"
5. Conferma pagamento
6. Serie aggiunta alla libreria

### Flow 3: Partecipare a Torneo
1. User vede banner torneo attivo
2. Legge tema e regole
3. Crea serie TV sul tema
4. Submits entro deadline
5. Community vota
6. Vincitore annunciato

## Component Architecture

### Layout Components
- `Header` - Logo, navigation, user menu
- `Sidebar` - Navigation links (desktop)
- `BottomNav` - Navigation (mobile)
- `Footer` - Links, copyright

### Feature Components
- `VideoPlayer` - HLS streaming player
- `RemotionEditor` - Video creation studio
- `SeriesCard` - Card per serie TV
- `ChannelCard` - Card per canali TV
- `LeaderboardRow` - Riga classifica
- `TournamentBanner` - Banner torneo attivo
- `RatingStars` - Sistema voto stelle
- `BadgeDisplay` - Mostra badge utente

### Form Components
- `SearchBar` - Ricerca globale
- `FilterPanel` - Filtri per liste
- `PriceInput` - Input prezzo con valuta
- `CategorySelect` - Selezione categorie

## Responsive Breakpoints
- Mobile: < 640px
- Tablet: 640px - 1024px
- Desktop: > 1024px
- Growser: trattato come tablet/desktop

## API Structure
```
/api/auth/* - Autenticazione
/api/series/* - CRUD serie TV
/api/marketplace/* - Transazioni
/api/tournaments/* - Gestione tornei
/api/leaderboard/* - Classifiche
/api/users/* - Profili utente
/api/tv/* - Canali IPTV
/api/render/* - Remotion rendering
```
