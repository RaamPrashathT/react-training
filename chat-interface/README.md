# Virtualization Chat Interface

First step React chat app for learning basic TanStack Query data fetching.

This version intentionally does not include infinite scrolling, virtualization, Intersection Observer, or scroll position preservation.

## Install

```bash
npm install
```

## Run

Start the Express backend first:

```bash
cd "../message-generator"
npm start
```

Then start this React app:

```bash
cd "../virtualization-chat-interface"
npm run dev
```

Open:

```text
http://localhost:5173
```

## API URL

By default, the app requests:

```text
http://localhost:3000/messages
```

To use a different backend URL, create a `.env` file:

```bash
VITE_API_BASE_URL=http://localhost:3000
```
