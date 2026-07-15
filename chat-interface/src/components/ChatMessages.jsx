import { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import { useQueryClient } from '@tanstack/react-query';
import { useVirtualizer } from '@tanstack/react-virtual';
import { useMessages } from '../hooks/useMessages';
import { useBrowserNotifications } from '../hooks/useBrowserNotifications';
import { useWebSocket } from '../hooks/useWebSocket';

const MESSAGES_QUERY_KEY = ['messages'];

function formatTime(timestamp) {
  return new Intl.DateTimeFormat('en', {
    hour: '2-digit',
    minute: '2-digit'
  }).format(new Date(timestamp));
}

export function ChatMessages() {
  const scrollRef = useRef(null);
  const pendingFetchRef = useRef(false);
  const restoreScrollRef = useRef(null);
  const didInitialScrollRef = useRef(false);
  const shouldScrollToNewestRef = useRef(false);
  const queryClient = useQueryClient();
  const [draftMessage, setDraftMessage] = useState('');
  const { showNotification } = useBrowserNotifications();

  const appendMessageToCache = useCallback((message) => {
    shouldScrollToNewestRef.current = true;

    queryClient.setQueryData(MESSAGES_QUERY_KEY, (currentData) => {
      if (!currentData?.pages?.length) {
        return currentData;
      }

      const [latestPage, ...olderPages] = currentData.pages;

      return {
        ...currentData,
        pages: [
          {
            ...latestPage,
            total: latestPage.total + 1,
            messages: [...latestPage.messages, message]
          },
          ...olderPages
        ]
      };
    });
  }, [queryClient]);

  const createChatMessage = useCallback((message) => {
    const sender = message.sender === 'me' ? 'me' : 'bot';

    return {
      id: message.id ?? `${sender}-${Date.now()}-${Math.random().toString(36).slice(2)}`,
      sender,
      text: message.text,
      timestamp: message.timestamp ?? new Date().toISOString(),
      avatar: sender === 'me' ? '/avatars/me.png' : '/avatars/bot.png',
      status: sender === 'me' ? 'sent' : 'delivered',
      type: 'text'
    };
  }, []);

  const handleSocketMessage = useCallback((message) => {
    console.log('Received WebSocket message:', message);

    if (!message?.text) {
      return;
    }

    const chatMessage = createChatMessage(message);
    appendMessageToCache(chatMessage);

    if (chatMessage.sender === 'bot') {
      showNotification(chatMessage);
    }
  }, [appendMessageToCache, createChatMessage, showNotification]);

  const { sendMessage } = useWebSocket(handleSocketMessage);

  const {
    data,
    fetchNextPage,
    hasNextPage,
    isFetchingNextPage,
    isLoading,
    isError,
    error
  } = useMessages();

  const messages = useMemo(
    () => data?.pages.slice().reverse().flatMap((page) => page.messages) ?? [],
    [data]
  );
  const pagesLoaded = data?.pages.length ?? 0;

  const rowVirtualizer = useVirtualizer({
    count: messages.length,
    getScrollElement: () => scrollRef.current,
    estimateSize: () => 86,
    overscan: 8
  });

  const virtualItems = rowVirtualizer.getVirtualItems();
  const renderedRows = virtualItems.length;

  const loadOlderMessages = useCallback(() => {
    const scrollElement = scrollRef.current;

    if (!scrollElement || !hasNextPage || isFetchingNextPage || pendingFetchRef.current) {
      return;
    }

    pendingFetchRef.current = true;
    restoreScrollRef.current = {
      scrollHeight: scrollElement.scrollHeight,
      scrollTop: scrollElement.scrollTop
    };

    fetchNextPage().catch(() => {
      pendingFetchRef.current = false;
      restoreScrollRef.current = null;
    });
  }, [fetchNextPage, hasNextPage, isFetchingNextPage]);

  const sendDraftMessage = useCallback((event) => {
    event.preventDefault();

    const text = draftMessage.trim();

    if (!text) {
      return;
    }

    appendMessageToCache(createChatMessage({
      sender: 'me',
      text,
      timestamp: new Date().toISOString()
    }));

    sendMessage({ text });
    setDraftMessage('');
  }, [appendMessageToCache, createChatMessage, draftMessage, sendMessage]);

  useEffect(() => {
    const scrollElement = scrollRef.current;

    if (!scrollElement) {
      return undefined;
    }

    function handleScroll() {
      if (scrollElement.scrollTop <= 100) {
        loadOlderMessages();
      }
    }

    scrollElement.addEventListener('scroll', handleScroll);

    return () => {
      scrollElement.removeEventListener('scroll', handleScroll);
    };
  }, [loadOlderMessages]);

  useLayoutEffect(() => {
    const scrollElement = scrollRef.current;

    if (!scrollElement || messages.length === 0 || didInitialScrollRef.current) {
      return;
    }

    didInitialScrollRef.current = true;
    rowVirtualizer.scrollToIndex(messages.length - 1, { align: 'end' });
  }, [messages.length, rowVirtualizer]);

  useLayoutEffect(() => {
    const scrollElement = scrollRef.current;
    const previousScroll = restoreScrollRef.current;

    if (!scrollElement || !previousScroll) {
      return;
    }

    // Older pages are prepended, so keep the same visible content anchored.
    const restorePosition = () => {
      const heightDelta = scrollElement.scrollHeight - previousScroll.scrollHeight;
      scrollElement.scrollTop = previousScroll.scrollTop + heightDelta;
      pendingFetchRef.current = false;
      restoreScrollRef.current = null;
    };

    restorePosition();
    requestAnimationFrame(restorePosition);
  }, [messages.length]);

  useLayoutEffect(() => {
    if (!shouldScrollToNewestRef.current || messages.length === 0) {
      return;
    }

    shouldScrollToNewestRef.current = false;
    rowVirtualizer.scrollToIndex(messages.length - 1, { align: 'end' });
  }, [messages.length, rowVirtualizer]);

  if (isLoading) {
    return <p className="state-message">Loading latest messages...</p>;
  }

  if (isError) {
    return (
      <div className="state-message">
        <p>Could not load messages.</p>
        <p className="error-text">{error.message}</p>
      </div>
    );
  }

  return (
    <>
      <div className="query-controls">
        <div className="query-debug" aria-label="Query cache details">
          <p>Cached Pages: {pagesLoaded}</p>
          <p>Cached Messages: {messages.length}</p>
          <p>Rendered DOM Rows: {renderedRows}</p>
          <p>Virtual Rows: {renderedRows}</p>
          <p>Fetching: {isFetchingNextPage ? 'Yes' : 'No'}</p>
          <p>Has More: {hasNextPage ? 'Yes' : 'No'}</p>
        </div>
      </div>

      <section className="chat-panel" aria-label="Latest chat messages">
        <div className="chat-header">
          <div>
            <h1>Chat Messages</h1>
            <p>{messages.length} cached messages, {renderedRows} rendered rows</p>
          </div>
        </div>

        <div className="message-scroll" ref={scrollRef}>
          <div
            className="message-list"
            style={{
              height: `${rowVirtualizer.getTotalSize()}px`
            }}
          >
            {virtualItems.map((virtualItem) => {
              const message = messages[virtualItem.index];

              return (
                <article
                  className="virtual-row"
                  data-index={virtualItem.index}
                  key={message.id}
                  ref={rowVirtualizer.measureElement}
                  style={{
                    transform: `translateY(${virtualItem.start}px)`
                  }}
                >
                  <div
                    className={`message-row ${message.sender === 'me' ? 'message-me' : 'message-bot'}`}
                  >
                    <img
                      className="avatar"
                      src={message.avatar}
                      alt={`${message.sender} avatar`}
                      onError={(event) => {
                        event.currentTarget.style.display = 'none';
                      }}
                    />
                    <div className="message-bubble">
                      <div className="message-meta">
                        <span>{message.sender}</span>
                        <span>{formatTime(message.timestamp)}</span>
                      </div>
                      <p>{message.text}</p>
                    </div>
                  </div>
                </article>
              );
            })}

            {isFetchingNextPage && (
              <div className="loading-older" aria-live="polite">
                Loading older messages...
              </div>
            )}

            {!hasNextPage && messages.length > 0 && (
              <div className="oldest-message-note">
                No older messages
              </div>
            )}
          </div>
        </div>

        <form className="chat-input-form" onSubmit={sendDraftMessage}>
          <input
            aria-label="Message"
            type="text"
            value={draftMessage}
            onChange={(event) => setDraftMessage(event.target.value)}
            placeholder="Type a message..."
          />
          <button type="submit" disabled={!draftMessage.trim()}>
            Send
          </button>
        </form>
      </section>
    </>
  );
}
