import { useEffect } from "react";

export default function useSSE(onEmail) {
  useEffect(() => {
    // Server-Sent Events keep one HTTP connection open and stream text updates.
    const eventSource = new EventSource("http://localhost:4000/events");

    eventSource.onopen = () => {
      console.log("Connected to email SSE stream");
    };

    const handleEmailEvent = (event) => {
      try {
        const email = JSON.parse(event.data);
        console.log("New email received:", email);
        onEmail(email);
      } catch (error) {
        console.error("Could not parse SSE email:", error);
      }
    };

    // The backend sends named events with "event: email".
    eventSource.addEventListener("email", handleEmailEvent);

    // This fallback also supports plain SSE messages that omit an event name.
    eventSource.onmessage = handleEmailEvent;

    eventSource.onerror = (error) => {
      console.error("SSE connection error:", error);
    };

    return () => {
      console.log("Closing email SSE stream");
      eventSource.close();
    };
  }, [onEmail]);
}
