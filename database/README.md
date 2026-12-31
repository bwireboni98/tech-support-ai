# Database — Neon PostgreSQL

This folder owns the schema design, SQL migrations, and seed scripts for **Tech Support AI** running on **Neon DB (Serverless PostgreSQL)**.

## Structure

```text
database/
├── docs/
│   └── schema.md                             # Table definitions & future RAG tables
├── migrations/
│   ├── 001_create_advice_conversations.sql   # Conversations table
│   └── 002_create_advice_messages.sql        # Messages table with FK + index
├── seeds/                                    # Optional dev/test seed data
├── .env.example                              # Neon connection string template
├── package.json
└── README.md
```

## Notes

- Always use a **Neon dev branch** when testing new migrations before applying to production.
- Never commit `.env` or real connection strings.
