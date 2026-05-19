import { Client } from '@stomp/stompjs';
import SockJS from 'sockjs-client';

let stompClient = null;

export const connectWebSocket = (userEmail, onNotification) => {
  stompClient = new Client({
    webSocketFactory: () => new SockJS('/ws'),
    onConnect: () => {
      stompClient.subscribe(`/user/${userEmail}/queue/notifications`, (message) => {
        const notification = JSON.parse(message.body);
        onNotification(notification);
      });
    },
    reconnectDelay: 5000,
  });
  stompClient.activate();
};

export const disconnectWebSocket = () => {
  if (stompClient) stompClient.deactivate();
};
