# Message Generator

A lightweight Express.js backend that simulates a chat application with exactly 1,000,000 messages without a database and without storing all messages in memory.

## Install

```bash
npm install
```

## Run

```bash
npm start
```

For development with automatic restart on supported Node.js versions:

```bash
npm run dev
```

The server runs at:

```text
http://localhost:3000
```

## Endpoint

```http
GET /messages?before=<messageId>&limit=<limit>
```

Defaults:

- `before`: omitted, which returns the newest messages
- `limit`: `50`

Example:

```bash
curl "http://localhost:3000/messages?limit=50"
curl "http://localhost:3000/messages?before=999951&limit=50"
```

The response always reports `total` as `1000000`. Messages are generated only for the requested cursor slice, returned in ascending order, and include deterministic senders, text, timestamps, avatars, statuses, and type values.

Each response is delayed by a deterministic 300-800ms timeout based on the cursor. This makes loading states easier to test while keeping repeated requests reproducible.
