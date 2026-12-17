import { DonatelloApi } from './donatello-api';
import { SOCKET_URL, RECONNECT_DELAY_MS, HANDSHAKE_TIMEOUT_MS } from './constants';

import { STATUS_REASONS, type StatusReason } from './status-reason';

type WsConnection = Awaited<ReturnType<(typeof network.websocket)['connect']>>;

const removePrefix = (raw: string, prefix: string) =>
  raw.startsWith(prefix) ? raw.slice(prefix.length) : null;

export class DonatelloSocketClient {
  private connection: WsConnection | null = null;
  private destroyed = false;
  private reconnectTimer: ReturnType<typeof setTimeout> | null = null;
  private onDonateSignal: (() => void) | null = null;
  /** `true` after the Socket.IO handshake completed and until the connection drops. */
  connected = false;

  setOnDonateSignal(handler: () => void) {
    this.onDonateSignal = handler;
  }

  async start() {
    this.destroyed = false;
    await this.connect();
  }

  stop() {
    this.destroyed = true;
    if (this.reconnectTimer) {
      clearTimeout(this.reconnectTimer);
      this.reconnectTimer = null;
    }
    this.destroyConnection(this.connection);
    this.connection = null;
  }

  private async connect() {
    if (this.destroyed) return;

    try {
      const userId = DonatelloApi.userId;
      if (!userId) {
        this.scheduleReconnect();
        return;
      }

      const url = `${SOCKET_URL}/?userId=${userId}&EIO=4&transport=websocket`;
      const ws = await network.websocket.connect(url, {});

      if (this.destroyed) {
        ws.Destroy();
        return;
      }

      this.destroyConnection(this.connection);
      this.connection = ws;

      await new Promise<void>((resolve, reject) => {
        const timeout = setTimeout(() => {
          reject(new Error('Socket.IO handshake timeout'));
        }, HANDSHAKE_TIMEOUT_MS);

        ws.On('message', (raw: string) => {
          if (this.destroyed || this.connection !== ws) return;

          try {
            const openPayload = removePrefix(raw, '0');
            if (openPayload !== null) {
              ws.Send('2probe');
              return;
            }

            if (raw === '3probe') {
              ws.Send('5');
              return;
            }

            if (raw.startsWith('40')) {
              clearTimeout(timeout);
              resolve();
              return;
            }
          } catch {
            // ignore
          }
        });
      });

      this.connected = true;
      status.Update({ current: 'online', message: undefined });

      ws.On('message', (raw: string) => {
        if (this.destroyed || this.connection !== ws) return;

        try {
          if (raw === '2') {
            ws.Send('3');
            return;
          }

          const payload = removePrefix(raw, '42');
          if (payload === null) return;

          let parsed: unknown[];
          try {
            parsed = JSON.parse(payload) as unknown[];
          } catch {
            return;
          }

          if (!Array.isArray(parsed) || parsed.length < 2) return;

          const eventUserId = parsed[0];
          const eventData = parsed[1] as Record<string, unknown> | undefined;

          if (typeof eventUserId === 'string' && eventUserId === DonatelloApi.userId && eventData) {
            this.onDonateSignal?.();
          }
        } catch {
          // ignore parse errors
        }
      });

      ws.On('close', () => {
        if (!this.destroyed && this.connection === ws) {
          this.scheduleReconnect(STATUS_REASONS.closed);
        }
      });

      ws.On('error', () => {
        // will trigger close
      });
    } catch {
      this.scheduleReconnect(STATUS_REASONS.connectFailed);
    }
  }

  /**
   * Schedules a reconnect and shows the reason in the status bar hover.
   * @param reason Localized reason without secrets.
   * @example this.scheduleReconnect(STATUS_REASONS.closed);
   */
  private scheduleReconnect(reason?: StatusReason) {
    if (this.destroyed || this.reconnectTimer) return;

    this.connected = false;
    if (reason) {
      status.Update({ current: 'error', message: reason });
    }

    this.destroyConnection(this.connection);
    this.connection = null;

    this.reconnectTimer = setTimeout(() => {
      this.reconnectTimer = null;
      void this.connect();
    }, RECONNECT_DELAY_MS);
  }

  private destroyConnection(connection: WsConnection | null) {
    if (!connection) return;
    try {
      connection.Destroy();
    } catch {
      // ignore
    }
  }
}
