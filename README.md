# Workshop: Backend med Node.js, Express och PostgreSQL - Banksajt

I denna workshop ska vi skapa ett backend-API för en banksajt med Node.js, Express och PostgreSQL. Vi testar våra endpoints med Thunder Client (VS Code extension) och använder pgweb för att se databasen.

## Förutsättningar

- Node.js installerat
- PostgreSQL installerat och igång
- pgweb installerat
- Thunder Client (VS Code extension) eller liknande REST-klient

> **Första gången?** Följ guiden i [INSTALLATION.md](INSTALLATION.md) för att installera PostgreSQL och pgweb.

## Kom igång

```bash
npm install
```

### Skapa `.env`-fil

Skapa en fil som heter `.env` i projektets rotmapp med följande innehåll:

**Mac:**

```
PORT=3001
DATABASE_URL=postgresql://localhost:5432/banksajt
```

**Linux & Windows:**

```
PORT=3001
DATABASE_URL=postgresql://postgres:DITTLÖSENORD@localhost:5432/banksajt
```

> Byt ut `DITTLÖSENORD` mot lösenordet du valde vid PostgreSQL-installationen.

### Starta servern

```bash
npm run dev
```

Servern startar på [http://localhost:3001](http://localhost:3001).

Starta pgweb i en separat terminal:

```bash
pgweb --host localhost --port 5432 --user postgres --db banksajt
```

pgweb körs på [http://localhost:8081](http://localhost:8081).

---

## Databasstruktur

Banksajten har tre tabeller i PostgreSQL:

### users

| Kolumn   | Typ          | Beskrivning          |
| -------- | ------------ | -------------------- |
| id       | SERIAL (PK)  | Unikt id             |
| username | VARCHAR(100) | Användarnamn         |
| password | VARCHAR(100) | Lösenord             |

### accounts

| Kolumn  | Typ           | Beskrivning                  |
| ------- | ------------- | ---------------------------- |
| id      | SERIAL (PK)   | Unikt id                     |
| user_id | INTEGER (FK)  | Kopplat till users.id        |
| amount  | NUMERIC(10,2) | Saldo (default 0)           |

### sessions

| Kolumn  | Typ          | Beskrivning                  |
| ------- | ------------ | ---------------------------- |
| id      | SERIAL (PK)  | Unikt id                     |
| user_id | INTEGER (FK) | Kopplat till users.id        |
| token   | VARCHAR(100) | Engångslösenord (OTP)        |

> Om du inte redan skapat tabellerna, se [INSTALLATION.md](INSTALLATION.md).

---

## Startkod

I `src/server.ts` finns startkod med:

- Express-server som läser port från `.env`
- Databasuppkoppling i `src/db.ts` med `pg` (PostgreSQL-klient) och `DATABASE_URL` från `.env`
- En `query`-funktion (importerad från `db.ts`) för att köra SQL-förfrågningar
- En `generateOTP`-funktion för att skapa engångslösenord

```ts
// Så här använder du query-funktionen:
const rows = await query("SELECT * FROM users");
const rows = await query("SELECT * FROM users WHERE id = $1", [id]);
```


---

## Uppgifter

### 1. Skapa användare

**Endpoint:** `POST /users`

Skapa en route som:

1. Tar emot `username` och `password` från request body
2. Skapar en ny användare i `users`-tabellen med en `INSERT INTO`
3. Skapar ett bankkonto i `accounts`-tabellen med saldo 0, kopplat till den nya användaren
4. Skickar tillbaka den skapade användaren och kontot som JSON

**SQL-hjälp:**

```sql
INSERT INTO users (username, password) VALUES ($1, $2) RETURNING *
INSERT INTO accounts (user_id, amount) VALUES ($1, 0) RETURNING *
```

> `RETURNING *` ger tillbaka den skapade raden direkt - en PostgreSQL-finess!

**Testa med Thunder Client:**

```
POST http://localhost:3001/users
Body (JSON):
{
  "username": "Joe",
  "password": "hemligt"
}
```

**Förväntat svar:**

```json
{
  "user": { "id": 1, "username": "Joe", "password": "hemligt" },
  "account": { "id": 1, "user_id": 1, "amount": "0.00" }
}
```

> Kolla i pgweb att det finns en rad i `users` och en i `accounts`!

---

### 2. Logga in

**Endpoint:** `POST /sessions`

Skapa en route som:

1. Tar emot `username` och `password` från request body
2. Kontrollerar i databasen att användaren finns med rätt lösenord (`SELECT` med `WHERE`)
3. Om användaren finns: skapa ett engångslösenord med `generateOTP()` och spara i `sessions`-tabellen
4. Skicka tillbaka token i response
5. Om användaren inte finns: skicka tillbaka felmeddelande med status 401

**SQL-hjälp:**

```sql
SELECT * FROM users WHERE username = $1 AND password = $2
INSERT INTO sessions (user_id, token) VALUES ($1, $2) RETURNING *
```

**Testa med Thunder Client:**

```
POST http://localhost:3001/sessions
Body (JSON):
{
  "username": "Joe",
  "password": "hemligt"
}
```

**Förväntat svar:**

```json
{
  "token": "384629"
}
```

> Kolla i pgweb att det finns en rad i `sessions`-tabellen!

---

### 3. Visa saldo

**Endpoint:** `POST /me/accounts`

Skapa en route som:

1. Tar emot `token` från request body
2. Slår upp sessionen i `sessions`-tabellen för att hitta `user_id`
3. Om token finns: hämta kontot från `accounts`-tabellen baserat på `user_id`
4. Skicka tillbaka kontoinformationen som JSON
5. Om token inte finns: skicka tillbaka felmeddelande med status 401

**SQL-hjälp:**

```sql
SELECT * FROM sessions WHERE token = $1
SELECT * FROM accounts WHERE user_id = $1
```

**Testa med Thunder Client:**

```
POST http://localhost:3001/me/accounts
Body (JSON):
{
  "token": "384629"
}
```

> Använd den token du fick tillbaka när du loggade in!

**Förväntat svar:**

```json
{
  "account": { "id": 1, "user_id": 1, "amount": "0.00" }
}
```

#### Extra: Skicka token via header istället

I verkligheten skickas tokens inte i request body utan i en **header**. Testa att ändra din route så att den läser token från `Authorization`-headern istället:

```ts
const token = req.headers.authorization;
```

**Testa med Thunder Client:**

```
POST http://localhost:3001/me/accounts
Headers:
  Authorization: 384629
```

> Gör samma ändring för uppgift 4 om du vill!

---

### 4. Sätt in pengar

**Endpoint:** `POST /me/accounts/transactions`

Skapa en route som:

1. Tar emot `token` och `amount` från request body
2. Slår upp sessionen i `sessions`-tabellen för att hitta `user_id`
3. Om token finns: uppdatera saldot i `accounts`-tabellen med `UPDATE`
4. Skicka tillbaka det uppdaterade kontot som JSON
5. Om token inte finns: skicka tillbaka felmeddelande med status 401

**SQL-hjälp:**

```sql
UPDATE accounts SET amount = amount + $1 WHERE user_id = $2 RETURNING *
```

**Testa med Thunder Client:**

```
POST http://localhost:3001/me/accounts/transactions
Body (JSON):
{
  "token": "384629",
  "amount": 500
}
```

**Förväntat svar:**

```json
{
  "account": { "id": 1, "user_id": 1, "amount": "500.00" }
}
```

> Gå till pgweb och kolla att saldot har ändrats i `accounts`-tabellen!

---

## Testa hela flödet

1. **Skapa en användare** - `POST /users`
2. **Logga in** - `POST /sessions` (spara token)
3. **Kolla saldo** - `POST /me/accounts` (skicka med token)
4. **Sätt in pengar** - `POST /me/accounts/transactions` (skicka med token och amount)
5. **Kolla saldo igen** - `POST /me/accounts` (verifiera att saldot uppdaterats)

Använd pgweb parallellt för att se hur datan ändras i tabellerna!

---

## Bra att veta

- **`$1, $2, $3...`** - PostgreSQL:s parametrar i SQL-frågor (förhindrar SQL-injection)
- **`RETURNING *`** - Ger tillbaka raden som skapades/uppdaterades direkt
- **`SERIAL`** - Auto-incrementerande heltal (PostgreSQL skapar id:t automatiskt)
- **`NUMERIC(10,2)`** - Tal med 2 decimaler, bra för pengar
- **`REFERENCES`** - Foreign key, kopplar ihop tabeller

## Resurser

- [Express dokumentation](https://expressjs.com/)
- [node-postgres (pg) dokumentation](https://node-postgres.com/)
- [PostgreSQL dokumentation](https://www.postgresql.org/docs/)
- [pgweb](https://github.com/sosedoff/pgweb)
