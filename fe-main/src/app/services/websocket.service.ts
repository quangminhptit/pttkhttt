import { Injectable } from '@angular/core';
import { Client, IMessage } from '@stomp/stompjs';
import { BehaviorSubject } from 'rxjs';

export interface AssignNotification {
  orderId: number;
  orderCode: string;
  address: string;
  total: number;
  createdAt: string;
}

export interface SuccessAssignDeliverMessage {
  employeeId?: number;
  employeeUsername?: string;
}

@Injectable({
  providedIn: 'root'
})
export class WebSocketService {
  private stompClient: Client | null = null;
  private connectionStatus = new BehaviorSubject<boolean>(false);
  
  public connectionStatus$ = this.connectionStatus.asObservable();

  constructor() {}

  connect(wsUrl: string = 'ws://localhost:8081/ws'): Promise<void> {
    return new Promise((resolve, reject) => {
      try {
        this.stompClient = new Client({
          brokerURL: wsUrl,
          debug: (str) => {
            console.log('STOMP Debug:', str);
          },
          reconnectDelay: 5000,
          heartbeatIncoming: 4000,
          heartbeatOutgoing: 4000,
          onConnect: () => {
            console.log('STOMP WebSocket Connected');
            this.connectionStatus.next(true);
            resolve();
          },
          onStompError: (frame) => {
            console.error('STOMP Error:', frame);
            this.connectionStatus.next(false);
            reject(frame);
          },
          onWebSocketClose: () => {
            console.log('WebSocket Closed');
            this.connectionStatus.next(false);
          },
          onWebSocketError: (error) => {
            console.error('WebSocket Error:', error);
            this.connectionStatus.next(false);
          }
        });

        this.stompClient.activate();
      } catch (error) {
        console.error('Error connecting to WebSocket:', error);
        reject(error);
      }
    });
  }

  disconnect(): void {
    if (this.stompClient) {
      this.stompClient.deactivate();
      this.stompClient = null;
      this.connectionStatus.next(false);
      console.log('WebSocket Disconnected');
    }
  }

  sendAssignNotification(notification: AssignNotification): void {
    if (this.stompClient && this.stompClient.connected) {
      this.stompClient.publish({
        destination: '/app/send-assign-noti',
        body: JSON.stringify(notification)
      });
      console.log('Notification sent to /app/send-assign-noti:', notification);
    } else {
      console.error('WebSocket is not connected');
    }
  }

  sendSuccessAssignDeliver(employeeId: number): void {
    if (this.stompClient && this.stompClient.connected) {
      const message: SuccessAssignDeliverMessage = {
        employeeId: employeeId
      };
      
      this.stompClient.publish({
        destination: '/app/success-assign-deliver',
        body: JSON.stringify(message)
      });
      console.log('Success notification sent to /app/success-assign-deliver:', message);
    } else {
      console.error('WebSocket is not connected');
    }
  }

  /**
   * Send message to a specific destination
   * @param destination The destination to send message to (e.g., '/app/send-assign-noti')
   * @param message The message object to send
   */
  sendMessage(destination: string, message: any): void {
    if (this.stompClient && this.stompClient.connected) {
      this.stompClient.publish({
        destination: destination,
        body: JSON.stringify(message)
      });
      console.log(`Message sent to ${destination}:`, message);
    } else {
      console.error('WebSocket is not connected');
    }
  }

  subscribe(topic: string, callback: (message: IMessage) => void) {
    if (this.stompClient && this.stompClient.connected) {
      return this.stompClient.subscribe(topic, callback);
    }
    return null;
  }

  /**
   * Subscribe to user-specific topic
   * Example: subscribeToUser('queue/orders') will subscribe to /user/orders
   */
  subscribeToUser(topic: string, callback: (message: IMessage) => void) {
    const destination = `/user/${topic}`;
    console.log('Subscribing to user topic:', destination);
    return this.subscribe(destination, callback);
  }

  /**
   * Subscribe to user-specific notification topic using username
   * Example: subscribeToUserByUsername('deliver', 'assign-noti') will subscribe to /user/deliver/assign-noti
   */
  subscribeToUserByUsername(username: string, topic: string, callback: (message: IMessage) => void) {
    const destination = `/user/${username}/${topic}`;
    console.log('Subscribing to user notification topic:', destination);
    return this.subscribe(destination, callback);
  }

  isConnected(): boolean {
    return this.stompClient?.connected || false;
  }
}

