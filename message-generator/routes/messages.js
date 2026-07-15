const express = require('express');

const router = express.Router();

const TOTAL_MESSAGES = 1000000;
const DEFAULT_LIMIT = 50;
const MAX_LIMIT = 1000;
const BASE_TIMESTAMP = Date.UTC(2026, 0, 1, 10, 0, 0, 0);
const MIN_DELAY_MS = 300;
const MAX_DELAY_MS = 800;
const statuses = ['sent', 'delivered', 'seen'];

const messageTemplates = [
  'Hey, are you free for a quick chat?',
  'I just pushed the latest changes.',
  'Can you take a look when you get a minute?',
  'That sounds good to me.',
  'I will check and get back to you.',
  'Thanks for the update.',
  'Let me know if anything changes.',
  'I think we are almost there.',
  'Could you send the link again?',
  'The meeting notes are ready.',
  'I found a simpler way to handle it.',
  'That bug was easier to reproduce than expected.',
  'I am testing the edge cases now.',
  'This should work better on slower networks.',
  'The UI feels much smoother now.',
  'Can we revisit this after lunch?',
  'I added a few comments to the file.',
  'The response time looks stable.',
  'I am going to clean up the branch.',
  'We should keep this lightweight.',
  'The demo data is loading properly.',
  'I like the direction this is going.',
  'Can you confirm the expected behavior?',
  'The first page renders quickly.',
  'Scrolling feels natural with this setup.',
  'I fixed the typo in the label.',
  'That case should return an empty list.',
  'The backend is ready for local testing.',
  'I will add validation before wrapping up.',
  'The timestamp order looks consistent.',
  'No database needed for this one.',
  'The generator is deterministic by design.',
  'I am keeping the payload small.',
  'This is perfect for virtualization tests.',
  'Can you try page two as well?',
  'The limit parameter is working now.',
  'I added CORS for the React app.',
  'The server restarted successfully.',
  'That message should appear near the bottom.',
  'The empty state looks correct.',
  'I checked it with a larger limit.',
  'The data shape matches the frontend contract.',
  'We can wire this into the list component.',
  'The sender alternation is predictable.',
  'Odd messages come from me.',
  'Even messages come from the bot.',
  'This should be easy to mock in tests.',
  'The latest request finished without errors.',
  'I am watching the console for warnings.',
  'The route is intentionally small.',
  'This keeps memory usage low.',
  'The generated text feels chat-like.',
  'Can we ship this version?',
  'I made the defaults match the requirements.',
  'The total count stays fixed.',
  'The last page is handled correctly.',
  'The page number needs to be positive.',
  'The limit needs to be a positive integer.',
  'Large requests are capped for safety.',
  'This endpoint is stateless.',
  'Refresh should return the same messages.',
  'I checked the timestamp calculation.',
  'The message ID controls the template.',
  'The same ID will always produce the same text.',
  'This is useful for repeatable UI tests.',
  'Try changing the page size in the client.',
  'The list should not jump while scrolling.',
  'The virtualized rows should stay stable.',
  'The backend is only generating one page.',
  'No million-message array is created.',
  'The browser can request chunks on demand.',
  'That should make the test app feel realistic.',
  'The payload includes hasMore.',
  'The final page should set hasMore to false.',
  'Past the final page, messages is empty.',
  'I kept the route easy to read.',
  'The templates add a bit of variety.',
  'The hash keeps selection deterministic.',
  'Let me know what the frontend expects next.',
  'The API contract is stable now.',
  'This should pair nicely with infinite loading.',
  'I will run a quick smoke test.',
  'The server accepts simple GET requests.',
  'The page math is based on message IDs.',
  'The first ID on page one is one.',
  'The next page starts exactly after the limit.',
  'The generated timestamps move forward steadily.',
  'I added a small offset for natural spacing.',
  'The response format is ready for React Query.',
  'This can also work with SWR.',
  'The endpoint does not need authentication.',
  'I left the root route as a health hint.',
  'The 404 response is JSON as well.',
  'The package scripts are minimal.',
  'Use npm run dev during development.',
  'Use npm start for a plain server run.',
  'The route can be extended later if needed.',
  'The generator lives close to the route.',
  'This makes the example easy to follow.',
  'The code is JavaScript only.',
  'There is no TypeScript configuration.',
  'The dependency list is intentionally short.',
  'Express handles the routing.',
  'CORS keeps local frontend calls simple.',
  'The default port is 3000.',
  'You can override the port with PORT.',
  'The result should be deterministic across restarts.',
  'I avoided Math.random on purpose.',
  'The template choice is based on a numeric hash.',
  'The timestamp choice is based on the message ID.',
  'The text includes the message number for debugging.',
  'That makes rows easy to identify.',
  'This should not stress the machine.',
  'Only the requested slice is generated.',
  'The array size equals the requested page size.',
  'The total remains one million every time.',
  'This is enough data for long-scroll testing.',
  'The frontend can stop when hasMore is false.',
  'Invalid query strings return a clear error.',
  'The API is ready for manual curl checks.',
  'The generated sender is consistent.',
  'The createdAt value uses ISO format.',
  'Everything should be reproducible.',
  'The next request should match the previous one.',
  'I kept the implementation dependency-free apart from Express and CORS.',
  'This should be comfortable to run locally.',
  'The test dataset is virtual, not stored.',
  'The messages are generated just in time.',
  'The route avoids shared mutable state.',
  'The response can be consumed directly by a chat window.',
  'The message order is ascending by ID.',
  'The final ID never goes above one million.',
  'This keeps pagination boundaries clean.',
  'The dummy chat has enough variety for visual scans.',
  'You can increase the template pool later.',
  'This is ready for infinite scroll experiments.'
];

function parsePositiveInteger(value, fallback, fieldName) {
  if (value === undefined) {
    return { value: fallback };
  }

  if (!/^\d+$/.test(value)) {
    return { error: `${fieldName} must be a positive integer.` };
  }

  const parsed = Number(value);

  if (!Number.isSafeInteger(parsed) || parsed < 1) {
    return { error: `${fieldName} must be a positive integer.` };
  }

  return { value: parsed };
}

function parseCursor(value) {
  if (value === undefined) {
    return { value: TOTAL_MESSAGES + 1 };
  }

  const parsedBefore = parsePositiveInteger(value, undefined, 'before');

  if (parsedBefore.error) {
    return parsedBefore;
  }

  if (parsedBefore.value > TOTAL_MESSAGES) {
    return { error: `before must be less than or equal to ${TOTAL_MESSAGES}.` };
  }

  return parsedBefore;
}

function deterministicStringHash(value) {
  const text = String(value);
  let hash = 0;

  for (let index = 0; index < text.length; index += 1) {
    hash = (hash * 31 + text.charCodeAt(index)) >>> 0;
  }

  return deterministicHash(hash);
}

function deterministicHash(id) {
  let hash = id;
  hash = ((hash >>> 16) ^ hash) * 0x45d9f3b;
  hash = ((hash >>> 16) ^ hash) * 0x45d9f3b;
  hash = (hash >>> 16) ^ hash;
  return hash >>> 0;
}

function buildMessageText(id) {
  const templateIndex = deterministicHash(id) % messageTemplates.length;
  return `${messageTemplates[templateIndex]} (#${id})`;
}

function buildTimestamp(id) {
  const secondsOffset = (id - 1) * 42 + (deterministicHash(id) % 19);
  return new Date(BASE_TIMESTAMP + secondsOffset * 1000).toISOString();
}

function buildMessage(id) {
  const sender = id % 2 === 1 ? 'me' : 'bot';

  return {
    id,
    sender,
    text: buildMessageText(id),
    timestamp: buildTimestamp(id),
    avatar: sender === 'me' ? '/avatars/me.png' : '/avatars/bot.png',
    status: statuses[(id - 1) % statuses.length],
    type: 'text'
  };
}

function getDeterministicDelay(before) {
  const range = MAX_DELAY_MS - MIN_DELAY_MS + 1;
  return MIN_DELAY_MS + (deterministicStringHash(before) % range);
}

function sendWithDelay(res, before, payload) {
  setTimeout(() => {
    res.json(payload);
  }, getDeterministicDelay(before));
}

router.get('/', (req, res) => {
  const parsedBefore = parseCursor(req.query.before);
  const parsedLimit = parsePositiveInteger(req.query.limit, DEFAULT_LIMIT, 'limit');

  if (parsedBefore.error || parsedLimit.error) {
    res.status(400);

    return sendWithDelay(res, req.query.before || 'latest', {
      error: parsedBefore.error || parsedLimit.error
    });
  }

  const before = parsedBefore.value;
  const limit = parsedLimit.value;

  if (limit > MAX_LIMIT) {
    res.status(400);

    return sendWithDelay(res, before, {
      error: `limit must be less than or equal to ${MAX_LIMIT}.`
    });
  }

  const endId = Math.min(before - 1, TOTAL_MESSAGES);

  if (endId < 1) {
    return sendWithDelay(res, before, {
      total: TOTAL_MESSAGES,
      limit,
      hasMore: false,
      nextCursor: null,
      messages: []
    });
  }

  const startId = Math.max(endId - limit + 1, 1);
  const messages = [];

  for (let id = startId; id <= endId; id += 1) {
    messages.push(buildMessage(id));
  }

  sendWithDelay(res, before, {
    total: TOTAL_MESSAGES,
    limit,
    hasMore: startId > 1,
    nextCursor: startId > 1 ? startId : null,
    messages
  });
});

module.exports = router;
