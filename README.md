# Progetto Gruppo 28

Applicazione web sviluppata con Next.js, React, TypeScript e SQLite. Il progetto simula un portale di ricette con ricerca, categorie, raccolte, account utente, ricette salvate, commenti, valutazioni e pannello di amministrazione.

## Funzionalita

- Home page con ricette, categorie e sezioni promozionali
- Ricerca ricette con filtri per categoria, ingredienti, raccolte e autore
- Pagine di dettaglio ricetta con ingredienti, passaggi, strumenti, commenti e valutazioni
- Registrazione, login, modifica profilo, cambio password ed eliminazione account
- Area personale con ricette salvate e note
- Dashboard admin per ricette, categorie, raccolte, strumenti, utenti, commenti e statistiche
- Database SQLite locale con script di popolamento dati

## Tecnologie

- Next.js 14
- React 18
- TypeScript
- Tailwind CSS
- SQLite con better-sqlite3
- bcryptjs per l'hashing delle password
- Jest per i test

## Requisiti

- Node.js 18 o superiore
- npm

## Installazione

```bash
npm install
```

Per configurare un account admin locale, copia `.env.example` in `.env.local` e valorizza:

```bash
ADMIN_USERNAME=admin
ADMIN_PASSWORD=una-password-sicura
ADMIN_EMAIL=admin@example.local
```

Il database SQLite viene creato localmente al primo avvio. Il file `database.sqlite` non deve essere pubblicato nel repository.

## Avvio in sviluppo

```bash
npm run dev
```

Apri [http://localhost:3000](http://localhost:3000) nel browser.

## Script utili

```bash
npm run build
npm run lint
```

Gli script nella cartella `scripts/` servono a popolare o aggiornare dati locali di test. Usali solo su un database di sviluppo.

## Sicurezza

- Le password degli utenti sono salvate con bcrypt.
- Le credenziali admin non sono hardcodate: vanno configurate tramite variabili ambiente locali.
- File `.env*`, database SQLite, log e file di credenziali locali sono esclusi da Git.
- Non pubblicare database, credenziali o dump contenenti dati utente.

## Note per la pubblicazione

Prima di rendere pubblico il repository, verifica che non ci siano file sensibili tracciati:

```bash
git status
git ls-files database.sqlite CREDENZIALI_UTENTI_MVP.txt
```

Se il repository ha gia avuto commit con file sensibili, pulisci anche la cronologia Git prima di pubblicarlo o crea un nuovo repository partendo da uno snapshot pulito.
