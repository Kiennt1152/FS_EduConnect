import { Client } from '@stomp/stompjs';
import SockJS from 'sockjs-client';

let stompClient = null;

export const connectWebSocket = (userEmail, onMessage) => {
  if (stompClient?.active) return;
  stompClient = new Client({
    webSocketFactory: () => new SockJS('/ws'),
    onConnect: () => {
      stompClient.subscribe(`/user/${userEmail}/queue/notifications`, (msg) => {
        onMessage(JSON.parse(msg.body));
      });
      stompClient.subscribe(`/user/${userEmail}/queue/messages`, (msg) => {
        onMessage(JSON.parse(msg.body));
      });
    },
    reconnectDelay: 5000,
    onStompError: (frame) => console.error('STOMP error', frame),
  });
  stompClient.activate();
};

export const disconnectWebSocket = () => {
  stompClient?.deactivate();
  stompClient = null;
};
