# Installation av PostgreSQL och pgweb

## 1. Installera PostgreSQL

### Mac (med Homebrew)

```bash
brew install postgresql@17
```

Starta PostgreSQL:

```bash
brew services start postgresql@17
```

Verifiera att det funkar:

```bash
psql --version
```

### Windows

1. Ladda ner PostgreSQL från [https://www.postgresql.org/download/windows/](https://www.postgresql.org/download/windows/)
2. Kör installationsfilen och följ guiden
3. Kom ihåg lösenordet du sätter för användaren `postgres`
4. Se till att PostgreSQL läggs till i PATH (väljs i installationen)

Verifiera att det funkar genom att öppna en terminal:

```bash
psql --version
```

## 2. Skapa databasen

Öppna en terminal och kör:

```bash
psql -U postgres
```

> **Mac-användare:** Om du installerat med Homebrew kan det räcka med `psql postgres`

Nu är du inne i PostgreSQL-terminalen. Skapa databasen:

```sql
CREATE DATABASE banksajt;
```

Anslut till databasen:

```sql
\c banksajt
```

Skapa tabellerna:

```sql
CREATE TABLE users (
  id SERIAL PRIMARY KEY,
  username VARCHAR(100) NOT NULL,
  password VARCHAR(100) NOT NULL
);

CREATE TABLE accounts (
  id SERIAL PRIMARY KEY,
  user_id INTEGER REFERENCES users(id),
  amount NUMERIC(10, 2) DEFAULT 0
);

CREATE TABLE sessions (
  id SERIAL PRIMARY KEY,
  user_id INTEGER REFERENCES users(id),
  token VARCHAR(100) NOT NULL
);
```

Verifiera att tabellerna skapades:

```sql
\dt
```

Avsluta PostgreSQL-terminalen:

```sql
\q
```

## 3. Installera pgweb

pgweb är ett webbaserat verktyg för att se och hantera din PostgreSQL-databas i webbläsaren.

### Mac (med Homebrew)

```bash
brew install pgweb
```

### Windows

Ladda ner senaste versionen från [https://github.com/sosedoff/pgweb/releases](https://github.com/sosedoff/pgweb/releases). Ladda ner `.exe`-filen och lägg den i en mapp som finns i din PATH.

## 4. Starta pgweb

```bash
pgweb --host localhost --port 5432 --user postgres --db banksajt
```

> **Mac/Homebrew-användare:** Om du inte har ett lösenord kan du lägga till `--pass=""` eller skippa `--pass`-flaggan.

Öppna webbläsaren och gå till [http://localhost:8081](http://localhost:8081)

Nu kan du se dina tabeller, köra SQL-frågor och se data direkt i webbläsaren.
