const express = require("express");
const cors = require("cors");

const app = express();
const PORT = 4000;
const ALLOWED_ORIGINS = ["http://localhost:5137", "http://localhost:5173"];

// Keep every open SSE response in memory so all browser tabs get the same emails.
const clients = new Set();

app.use(
  cors({
    origin(origin, callback) {
      if (!origin || ALLOWED_ORIGINS.includes(origin)) {
        callback(null, true);
        return;
      }

      callback(new Error("Not allowed by CORS"));
    },
  })
);

app.get("/health", (req, res) => {
  res.json({ status: "ok" });
});

app.get("/events", (req, res) => {
  // These headers tell the browser this is a long-lived SSE stream.
  res.setHeader("Content-Type", "text/event-stream");
  res.setHeader("Cache-Control", "no-cache");
  res.setHeader("Connection", "keep-alive");
  res.setHeader("Access-Control-Allow-Origin", req.headers.origin || ALLOWED_ORIGINS[0]);
  res.flushHeaders();

  clients.add(res);

  // Send an initial comment so the client knows the stream is open.
  res.write(": connected\n\n");

  req.on("close", () => {
    clients.delete(res);
    res.end();
  });
});

function randomItem(items) {
  return items[Math.floor(Math.random() * items.length)];
}

function randomBoolean() {
  return Math.random() < 0.3;
}

function randomIntervalMs() {
  return Math.floor(Math.random() * 5001) + 10000;
}

function createId() {
  return `${Date.now()}-${Math.random().toString(36).slice(2, 10)}`;
}

function generateFakeEmail() {
  const senders = [
    { name: "GitHub", email: "notifications@github.com" },
    { name: "Google", email: "no-reply@accounts.google.com" },
    { name: "Amazon", email: "shipment-tracking@amazon.com" },
    { name: "LinkedIn", email: "messages-noreply@linkedin.com" },
    { name: "Stripe", email: "support@stripe.com" },
    { name: "Netflix", email: "info@account.netflix.com" },
    { name: "Vercel", email: "notifications@vercel.com" },
    { name: "Railway", email: "team@railway.app" },
    { name: "Discord", email: "noreply@discord.com" },
    { name: "Notion", email: "notify@mail.notion.so" },
    { name: "Figma", email: "no-reply@figma.com" },
    { name: "Slack", email: "feedback@slack.com" },
  ];

  const subjects = [
    "Your deployment completed successfully",
    "Security alert for your account",
    "You have a new message waiting",
    "Payment receipt for your latest invoice",
    "Weekly activity summary",
    "A new device signed in",
    "Your order is out for delivery",
    "Action needed: update your billing details",
    "New comment on your project",
    "Your trial workspace is ready",
    "Password reset requested",
    "Invitation to collaborate",
  ];

  const previews = [
    "Here is a quick update on your recent activity and the next steps available in your account.",
    "We noticed a sign-in from a device or location you do not usually use.",
    "Your latest build finished and is now available for review.",
    "Thanks for your payment. A copy of the receipt is available in your dashboard.",
    "A teammate mentioned you in a thread and is waiting for your response.",
    "Your package has left the facility and should arrive soon.",
    "Please review your billing settings to keep your services running without interruption.",
    "A collaborator left feedback on the file you shared earlier today.",
    "Your workspace has been created and is ready for your first project.",
    "If this was not you, please secure your account as soon as possible.",
  ];

  const sender = randomItem(senders);

  return {
    id: createId(),
    from: sender.name,
    email: sender.email,
    subject: randomItem(subjects),
    preview: randomItem(previews),
    timestamp: new Date().toISOString(),
    important: randomBoolean(),
  };
}

function sendSse(res, eventName, data) {
  res.write(`event: ${eventName}\n`);
  res.write(`data: ${JSON.stringify(data)}\n\n`);
}

function broadcastEmail() {
  const email = generateFakeEmail();

  for (const client of clients) {
    sendSse(client, "email", email);
  }

  console.log(`Broadcasted email ${email.id} to ${clients.size} client(s).`);
}

function scheduleNextEmail() {
  setTimeout(() => {
    broadcastEmail();
    scheduleNextEmail();
  }, randomIntervalMs());
}

// Heartbeats keep proxies and browsers from treating the quiet connection as dead.
setInterval(() => {
  for (const client of clients) {
    client.write(": heartbeat\n\n");
  }
}, 30000);

scheduleNextEmail();

app.listen(PORT, () => {
  console.log(`Email SSE server running at http://localhost:${PORT}`);
  console.log(`SSE endpoint: http://localhost:${PORT}/events`);
});
