# AI TV - Design Document

## App Concept
Una TV personalizzata con AI che mostra automaticamente contenuti video in base ai gusti dell'utente, senza dover cercare o cambiare canale. Include anche mini-episodi generati da AI su temi scelti dall'utente.

---

## Screen List

### 1. Home Feed (Tab principale)
La schermata principale con feed video verticale stile TikTok/Reels.

### 2. AI Stories (Tab)
Sezione per creare e guardare mini-episodi generati da AI su temi personalizzati.

### 3. Discover (Tab)
Esplora categorie e tendenze, scopri nuovi contenuti.

### 4. Profile (Tab)
Profilo utente con statistiche, badge, preferenze e cronologia.

### 5. Story Creator (Modal)
Interfaccia per creare una nuova AI Story scegliendo tema e stile.

### 6. Story Player (Full Screen)
Player per guardare gli episodi delle AI Stories con opzioni di voto.

### 7. Preferences Setup (Onboarding)
Configurazione iniziale delle preferenze dell'utente.

---

## Primary Content and Functionality

### Home Feed
- **Video Cards**: Feed verticale infinito con video consigliati dall'AI
- **Quick Actions**: Like, Skip, Save, Share
- **Category Pills**: Filtri rapidi per categoria (Notizie, Sport, Intrattenimento, etc.)
- **Auto-play**: I video partono automaticamente senza interazione
- **AI Learning**: L'algoritmo impara dalle interazioni (tempo di visione, skip, like)

### AI Stories
- **My Stories**: Lista delle storie create dall'utente
- **Trending Stories**: Storie popolari della community
- **Create Button**: FAB per creare nuova storia
- **Episode Cards**: Preview degli episodi con thumbnail e titolo

### Discover
- **Categories Grid**: Griglia di categorie con icone
- **Trending Topics**: Argomenti di tendenza
- **For You Section**: Suggerimenti personalizzati
- **Search Bar**: Ricerca contenuti

### Profile
- **Avatar & Stats**: Foto profilo, punti, livello
- **Badges Collection**: Badge guadagnati
- **Watch History**: Cronologia visioni
- **Preferences**: Gestione preferenze
- **Settings**: Impostazioni app

---

## Key User Flows

### Flow 1: Prima Apertura (Onboarding)
1. Splash screen con logo
2. Schermata "Cosa ti piace guardare?"
3. Selezione 3-5 categorie preferite
4. Schermata "Quanto tempo vuoi dedicare?"
5. Redirect al Home Feed personalizzato

### Flow 2: Visione Passiva
1. Utente apre app → Home Feed
2. Video parte automaticamente
3. Swipe up → prossimo video
4. Tap cuore → like (AI impara)
5. Long press → menu opzioni

### Flow 3: Creazione AI Story
1. Tap su "+" in AI Stories
2. Inserisci tema/argomento
3. Scegli stile (Drama, Comedy, Thriller, etc.)
4. Scegli durata episodio
5. AI genera primo episodio
6. Guarda episodio
7. Vota per influenzare prossimo episodio

### Flow 4: Interazione con AI Story
1. Apri episodio
2. Guarda contenuto
3. Al termine: 2-3 opzioni di voto
4. Vota per direzione storia
5. Attendi prossimo episodio (notifica)

---

## Color Choices

### Primary Palette
- **Primary**: `#8B5CF6` (Viola vibrante - rappresenta AI/innovazione)
- **Secondary**: `#EC4899` (Rosa acceso - energia e creatività)
- **Accent**: `#06B6D4` (Cyan - tecnologia e futuro)

### Semantic Colors
- **Background Light**: `#FAFAFA`
- **Background Dark**: `#0F0F0F`
- **Surface Light**: `#FFFFFF`
- **Surface Dark**: `#1A1A1A`
- **Text Primary Light**: `#111111`
- **Text Primary Dark**: `#F5F5F5`
- **Text Muted Light**: `#6B7280`
- **Text Muted Dark**: `#9CA3AF`

### Gradient (per elementi speciali)
- AI Stories: `linear-gradient(135deg, #8B5CF6, #EC4899)`
- Live/Trending: `linear-gradient(135deg, #EF4444, #F97316)`

---

## Typography

- **Headings**: SF Pro Display / System Bold
- **Body**: SF Pro Text / System Regular
- **Numbers/Stats**: SF Pro Rounded / Tabular figures

---

## Component Patterns

### Video Card
- Aspect ratio 9:16 (verticale)
- Overlay gradient in basso per testo
- Titolo, canale, durata
- Barra progresso sottile

### Story Card
- Thumbnail quadrato con angoli arrotondati
- Badge "New Episode" se disponibile
- Progress bar per episodi visti
- Titolo e genere

### Action Buttons
- Icone con feedback haptic
- Animazione scale on press
- Badge per contatori

### Bottom Tab Bar
- 4 tab: Home, Stories, Discover, Profile
- Icone SF Symbols
- Badge notifiche su Stories

---

## Animations

- **Page Transitions**: Slide orizzontale tra tab
- **Video Swipe**: Snap verticale con physics
- **Like**: Cuore che scala e pulsa
- **Loading**: Shimmer effect su placeholder
- **Story Generation**: Progress animato con particelle

---

## Accessibility

- Contrasto minimo 4.5:1 per testo
- Touch target minimo 44x44pt
- VoiceOver labels per tutti gli elementi
- Reduce Motion rispettato
