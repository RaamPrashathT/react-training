import { useCallback, useEffect, useRef } from "react";

const CHAT_SOCKET_URL = "ws://localhost:3000/chat";

export function useWebSocket(onMessage) {
    const socketRef = useRef(null);
    const onMessageRef = useRef(onMessage);

    useEffect(() => {
        onMessageRef.current = onMessage;
    }, [onMessage]);

    useEffect(() => {
        const socket = new WebSocket(CHAT_SOCKET_URL);
        socketRef.current = socket;

        socket.addEventListener("open", () => {
            console.log("Connected");
        });

        socket.addEventListener("close", () => {
            console.log("Disconnected");
        });

        socket.addEventListener("error", (error) => {
            console.error("WebSocket error:", error);
        });

        socket.addEventListener("message", (event) => {
            try {
                const parsedMessage = JSON.parse(event.data);
                onMessageRef.current?.(parsedMessage);
            } catch (error) {
                console.error("Invalid WebSocket message:", error);
            }
        });

        return () => {
            socket.close();
            socketRef.current = null;
        };
    }, []);

    const sendMessage = useCallback((data) => {
        const socket = socketRef.current;

        if (socket?.readyState !== WebSocket.OPEN) {
            console.warn("WebSocket is not connected.");
            return;
        }

        socket.send(JSON.stringify(data));
    }, []);

    return { sendMessage };
}
