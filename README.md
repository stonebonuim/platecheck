# platecheck
webbio web opdracht backend

## wat heeft de repo

de repo hebt op dit moment alleen een post van users. hier bij hoef je alleen een naam te geven hier een
voorbeeld:
```bash
{
  "name": "stephan"
}
```

de route is api/v1/users

## Opstarten met Docker (aanbevolen)

Je hebt alleen Docker Desktop nodig (geen lokale Node-installatie vereist):

```bash
docker compose up --build
```

- De backend draait daarna op `http://localhost:3000`.
- TypeORM-migrations worden automatisch uitgevoerd bij het opstarten.
- De SQLite-database wordt bewaard in `database/platecheck.sqlite`.
- Stoppen: `docker compose down`.

## Opstarten zonder Docker

Zorg voor Node.js 22+, kopieer eventueel `.env.example` naar `.env` en draai:

```bash
npm ci
npm run db:migrate
npm run dev
```
