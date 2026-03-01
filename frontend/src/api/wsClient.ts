import { Client, type IMessage, type StompSubscription } from "@stomp/stompjs";
import { tokenStorage } from "../auth/tokenStorage";

const API_BASE_URL =
  import.meta.env.VITE_API_BASE_URL || "http://localhost:8080";

export type WsOptions = {
  /**
   * Nếu backend bật withSockJS() thì set true để dùng SockJS.
   * Mặc định false => dùng native WebSocket (không cần sockjs-client).
   */
  useSockJS?: boolean;
};

export class WsChatClient {
  private client: Client | null = null;
  private subscription: StompSubscription | null = null;

  async connect(opts?: WsOptions): Promise<void> {
    const token = tokenStorage.getAccessToken();
    const useSockJS = opts?.useSockJS ?? false;

    const wsHttpEndpoint = `${API_BASE_URL}/ws`;
    const brokerURL = this.toWsUrl(wsHttpEndpoint);

    // ✅ Chỉ tạo SockJS khi cần để tránh crash "global is not defined"
    let webSocketFactory: (() => WebSocket) | undefined = undefined;

    if (useSockJS) {
      const mod = await import("sockjs-client");
      const SockJS = mod.default;
      webSocketFactory = () =>
        new SockJS(wsHttpEndpoint) as unknown as WebSocket;
    }

    this.client = new Client({
      brokerURL: useSockJS ? undefined : brokerURL,
      webSocketFactory,
      connectHeaders: token ? { Authorization: `Bearer ${token}` } : {},
      reconnectDelay: 3000,
      heartbeatIncoming: 10000,
      heartbeatOutgoing: 10000,
      debug: () => {
        // bật nếu cần debug
        // console.log(str);
      },
    });

    return new Promise((resolve, reject) => {
      if (!this.client) return reject(new Error("STOMP client not created"));

      this.client.onConnect = () => resolve();
      this.client.onStompError = (frame) =>
        reject(new Error(frame.headers["message"] || "STOMP error"));
      this.client.onWebSocketError = () => reject(new Error("WebSocket error"));

      this.client.activate();
    });
  }

  async disconnect(): Promise<void> {
    if (!this.client) return;
    this.unsubscribe();
    await this.client.deactivate();
    this.client = null;
  }

  subscribe(topic: string, onMessage: (msg: IMessage) => void) {
    if (!this.client || !this.client.connected) {
      throw new Error("WS not connected");
    }
    this.unsubscribe();
    this.subscription = this.client.subscribe(topic, onMessage);
  }

  unsubscribe() {
    if (this.subscription) {
      this.subscription.unsubscribe();
      this.subscription = null;
    }
  }

  publish(destination: string, body: unknown) {
    if (!this.client || !this.client.connected) {
      throw new Error("WS not connected");
    }
    this.client.publish({
      destination,
      body: JSON.stringify(body),
    });
  }

  private toWsUrl(httpUrl: string) {
    if (httpUrl.startsWith("https://"))
      return httpUrl.replace("https://", "wss://");
    if (httpUrl.startsWith("http://"))
      return httpUrl.replace("http://", "ws://");
    return httpUrl;
  }
}
