# Palestra

App React + TypeScript + json-server per comporre l'allenamento di oggi: si sfogliano gli esercizi, si aggiungono i propri e si scelgono quelli da fare.

## Come si avvia

```
npm install
npm run dev
```

Parte sia il frontend (Vite, http://localhost:5173) sia json-server (http://localhost:3000) con i dati di `db.json`.
Per controllare che compili: `npm run build`.

## Livelli fatti

**Base**
- CRUD degli esercizi sempre sul server
- Pagine: lista, aggiunta, dettaglio con modifica, intestazione su tutte, pagina per indirizzo inesistente e per esercizio inesistente
- Un solo form per aggiungere e modificare, con un messaggio sotto ogni campo sbagliato
- Caricamento visibile e bottoni disattivati durante il salvataggio/eliminazione
- Allenamento di oggi: si aggiunge e si toglie (click sulla riga), niente duplicati, si vede quali ci sono già, nell'intestazione esercizi e serie totali, resta cambiando pagina
- Niente `any`, `npm run build` senza errori

**Medio**
- Ricerca per nome nell'indirizzo (`?search=`)
- Caricamento, errore e lista in un solo stato; con json-server spento messaggio e «Riprova»
- Se un salvataggio o un'eliminazione falliscono, un messaggio lo dice e la lista resta com'era
- Gruppo muscolare scelto con una tendina, nome visibile in lista e dettaglio
- Allenamento sempre coerente: modificare le serie o eliminare un esercizio aggiorna l'intestazione
