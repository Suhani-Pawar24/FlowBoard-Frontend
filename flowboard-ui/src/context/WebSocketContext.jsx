import React, { createContext, useContext, useEffect, useRef, useState, useCallback } from 'react';
import { Client } from '@stomp/stompjs';
import SockJS from 'sockjs-client';
import { useAuth } from './AuthContext';

const WebSocketContext = createContext(null);

export const useWebSocket = () => useContext(WebSocketContext);

export const WebSocketProvider = ({ children }) => {
    const { user, authenticated } = useAuth();
    const [clients, setClients] = useState({
        board: null,
        card: null,
        comment: null,
        notification: null
    });

    useEffect(() => {
        if (!authenticated || !user) return;

        const GATEWAY_URL = 'http://localhost:8080';

        const createClient = (endpoint) => {
            const client = new Client({
                webSocketFactory: () => new SockJS(`${GATEWAY_URL}${endpoint}`),
                reconnectDelay: 5000,
                heartbeatIncoming: 4000,
                heartbeatOutgoing: 4000,
                onStompError: (frame) => {
                    console.warn(`[STOMP ${endpoint}] error:`, frame);
                }
            });
            client.activate();
            return client;
        };

        const boardClient       = createClient('/boards/ws');
        const cardClient        = createClient('/cards/ws');
        const commentClient     = createClient('/comments/ws');
        const notificationClient = createClient('/notifications/ws');

        setClients({
            board: boardClient,
            card: cardClient,
            comment: commentClient,
            notification: notificationClient
        });

        return () => {
            boardClient.deactivate();
            cardClient.deactivate();
            commentClient.deactivate();
            notificationClient.deactivate();
        };
    }, [authenticated, user]);

    return (
        <WebSocketContext.Provider value={clients}>
            {children}
        </WebSocketContext.Provider>
    );
};
