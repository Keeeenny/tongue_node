# tongue_node

API REST realizzata con **Node.js**, **TypeScript**, **Express** e **MySQL** per gestire utenti, post e interazioni (like e commenti), con statistiche aggregate filtrabili per data e città.

Il progetto è solo back end ed è nato per mettere alla prova le mie conoscenze su Node e sulla progettazione di API.

## Indice

- [Funzionalità](#funzionalità)
- [Setup](#setup)
- [Test](#test)
- [Formato delle risposte](#formato-delle-risposte)
- [API Utenti](#api-utenti)
- [API Post](#api-post)
- [API Interazioni](#api-interazioni)
- [API Statistiche](#api-statistiche)
- [Errori](#errori)

## Funzionalità

- Inserimento, modifica e cancellazione di utenti, post e interazioni
- Visualizzazione dei post con le interazioni aggregate per città e tipo
- Filtri per data del post, data dell’interazione e città
- Query con **prepared statement** contro la SQL Injection
- Validazione degli input e gestione centralizzata degli errori

## Setup

### Requisiti

- Node.js 20 o superiore
- MySQL 8 (o MariaDB)

### 1. Installazione

```bash
git clone https://github.com/Keeeenny/tongue-node.git
cd tongue-node
npm install
```

### 2. Variabili d’ambiente

Crea un file `.env` nella root del progetto:

```env
DB_HOST=localhost
DB_PORT=3306
DB_USER=il_tuo_utente
DB_PASSWORD=la_tua_password
DB_NAME=tongue_node
```

### 3. Database

Il file `migrations.sql` crea il database `tongue_node`, le tabelle e alcuni dati di esempio:

```bash
mysql -u root -p < migrations.sql
```

> **Nota:** per ripartire da zero esegui prima `DROP DATABASE tongue_node;`.

### 4. Avvio

| Comando | Cosa fa |
| --- | --- |
| `npm run dev` | Avvia in sviluppo, con riavvio automatico |
| `npm run build` | Compila TypeScript nella cartella `dist/` |
| `npm start` | Avvia la versione compilata |

Il server risponde su `http://localhost:3000`.

## Test

Si possono provare le API in due modi:

- **Manualmente**, con [Postman](https://www.postman.com/) o un’app simile: avvia il server con `npm run dev` e invia le richieste riportate nelle sezioni delle API.
- **In automatico**, eseguendo tutti i test o un gruppo alla volta. Non serve avviare il server.

### Test automatici

I test usano **Mocha**, **Chai** e **Supertest**:

```bash
npm test
```

> **Attenzione:** i test leggono e scrivono sul database indicato nel `.env`. Si aspettano i dati di `migrations.sql`, quindi conviene partire da un database appena creato.

### Eseguire un gruppo alla volta

Alcuni test stampano molte tabelle. Puoi eseguire un solo gruppo (`describe`) senza modificare il codice:

| Comando | Cosa testa |
| --- | --- |
| `npm run test:users` | API Utenti |
| `npm run test:posts` | API Post |
| `npm run test:interactions` | API Interazioni |
| `npm run test:stats` | API Statistiche |
| `npm run test:errors` | Casi di errore |

## Formato delle risposte

Tutte le API restituiscono JSON con la stessa struttura. Il campo `data` è presente solo quando c’è qualcosa da restituire.

```json
{
  "status": "success",
  "statusCode": 201,
  "message": "User created successfully",
  "data": { "id": 11 }
}
```

Per le richieste con un body usa l’header `Content-Type: application/json`.

---

## API Utenti

| Metodo | URL | Descrizione |
| --- | --- | --- |
| `GET` | `/users` | Elenco degli utenti |
| `POST` | `/users` | Crea un utente |
| `PATCH` | `/users/:id` | Modifica un utente |
| `DELETE` | `/users/:id` | Elimina un utente |

### Creare un utente

| Campo | Tipo | Regole |
| --- | --- | --- |
| `nickname` | stringa | obbligatorio, unico, massimo 50 caratteri |
| `age` | intero | obbligatorio, tra 16 e 120 |
| `city` | stringa | obbligatorio, massimo 50 caratteri |

```http
POST http://localhost:3000/users
Content-Type: application/json

{
  "nickname": "GiuliaMi",
  "age": 25,
  "city": "Milano"
}
```

### Modificare un utente

Invia solo i campi da cambiare.

```http
PATCH http://localhost:3000/users/11
Content-Type: application/json

{
  "city": "Torino"
}
```

### Eliminare un utente

```http
DELETE http://localhost:3000/users/11
```

> Eliminando un utente vengono cancellati anche i suoi post e le sue interazioni.

## API Post

| Metodo | URL | Descrizione |
| --- | --- | --- |
| `GET` | `/posts` | Elenco dei post |
| `POST` | `/posts` | Crea un post |
| `PATCH` | `/posts/:id` | Modifica il titolo |
| `DELETE` | `/posts/:id` | Elimina un post e le sue interazioni |

### Creare un post

| Campo | Tipo | Regole |
| --- | --- | --- |
| `user_id` | intero | obbligatorio, utente esistente |
| `title` | stringa | obbligatorio, massimo 255 caratteri |

La data di inserimento (`created_at`) è impostata automaticamente.

```http
POST http://localhost:3000/posts
Content-Type: application/json

{
  "user_id": 1,
  "title": "Weekend sul lago"
}
```

### Modificare un post

```http
PATCH http://localhost:3000/posts/9
Content-Type: application/json

{
  "title": "Weekend sul Lago di Como"
}
```

### Eliminare un post

```http
DELETE http://localhost:3000/posts/9
```

## API Interazioni

| Metodo | URL | Descrizione |
| --- | --- | --- |
| `GET` | `/interactions` | Elenco delle interazioni |
| `POST` | `/interactions` | Crea un like o un commento |
| `PATCH` | `/interactions/:id` | Modifica il testo di un commento |
| `DELETE` | `/interactions/:id` | Elimina un’interazione |

### Creare un’interazione

| Campo | Tipo | Regole |
| --- | --- | --- |
| `user_id` | intero | obbligatorio, utente esistente |
| `post_id` | intero | obbligatorio, post esistente |
| `type` | stringa | `like` o `comment` |
| `content` | stringa | obbligatorio per i commenti (massimo 500 caratteri), non ammesso per i like |

L’orario dell’interazione è impostato automaticamente.

**Like**

```http
POST http://localhost:3000/interactions
Content-Type: application/json

{
  "user_id": 3,
  "post_id": 1,
  "type": "like"
}
```

**Commento**

```http
POST http://localhost:3000/interactions
Content-Type: application/json

{
  "user_id": 4,
  "post_id": 1,
  "type": "comment",
  "content": "Bellissimo!"
}
```

### Modificare un commento

```http
PATCH http://localhost:3000/interactions/35
Content-Type: application/json

{
  "content": "Ci torno anche io"
}
```

### Eliminare un’interazione

```http
DELETE http://localhost:3000/interactions/35
```

## API Statistiche

```http
GET http://localhost:3000/posts/stats
```

Restituisce tutti i post con il numero di interazioni, raggruppate per **città dell’utente che ha interagito** e **tipo**.

### Parametri

Sono tutti facoltativi e si possono combinare. Le date hanno il formato `YYYY-MM-DD`.

| Parametro | Descrizione |
| --- | --- |
| `postDate` | Data del post |
| `postDateFilter` | `before`, `after`, `on`, `between` |
| `postDateTo` | Data finale, solo con `between` |
| `intDate` | Data dell’interazione |
| `intDateFilter` | `before`, `after`, `on`, `between` |
| `intDateTo` | Data finale, solo con `between` |
| `intCity` | Città dell’utente che ha interagito |

- `before` e `after` **escludono** il giorno indicato.
- `between` **include** entrambi gli estremi.
- Una data senza filtro vale come `on`.
- I filtri sui post riducono l’elenco dei post. I filtri sulle interazioni cambiano solo i conteggi: i post senza risultati restano in elenco.

### Esempi

Post pubblicati in un giorno preciso:

```http
GET http://localhost:3000/posts/stats?postDate=2026-02-14&postDateFilter=on
```

Post pubblicati in un intervallo:

```http
GET http://localhost:3000/posts/stats?postDate=2026-01-01&postDateTo=2026-02-28&postDateFilter=between
```

Interazioni degli utenti di Madrid:

```http
GET http://localhost:3000/posts/stats?intCity=Madrid
```

Interazioni successive a una data:

```http
GET http://localhost:3000/posts/stats?intDate=2026-03-01&intDateFilter=after
```

Tutti i filtri insieme:

```http
GET http://localhost:3000/posts/stats?postDate=2026-02-01&postDateFilter=before&intDate=2026-01-01&intDateTo=2026-01-31&intDateFilter=between&intCity=Madrid
```

### Esempio di risposta

Ogni riga è una combinazione di post, città e tipo. Un post senza interazioni ha `city`, `type` e `interactions` a `null`.

```json
{
  "status": "success",
  "statusCode": 200,
  "message": "Posts retrieved successfully",
  "data": [
    {
      "id": 1,
      "user_id": 1,
      "title": "I will be back",
      "created_at": "2026-01-10T09:00:00.000Z",
      "city": "Madrid",
      "type": "like",
      "interactions": "2"
    }
  ]
}
```

---

## Errori

```json
{
  "status": "error",
  "statusCode": 409,
  "message": "Resource already exists"
}
```

| Codice | Quando succede |
| --- | --- |
| `400` | Campi mancanti, non ammessi o non validi, JSON malformato |
| `404` | La risorsa da modificare o eliminare non esiste |
| `409` | La risorsa esiste già (es. nickname occupato) |
| `422` | L’utente o il post indicato non esiste |
| `500` | Errore interno del server |
