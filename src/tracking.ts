import { POLL_INTERVAL_MS } from './constants';
import { DonatelloApi } from './donatello-api';
import { notifyConnectionStatus } from './status-notify';
import { DonatelloSocketClient } from './socket-client';
import { pushDonation } from './dashboard-feed';
import { mergeDonatelloParams } from './params';

let starting = false;
let socketClient: DonatelloSocketClient | null = null;
let pollTimer: ReturnType<typeof setInterval> | null = null;

const processNewDonations = async () => {
  try {
    const params = await api.config.getParams<{ last_donation_id?: string }>();
    const lastId = params.last_donation_id ?? '';
    const donates = await DonatelloApi.fetchDonates();

    if (!donates.length) return;

    const lastIdx = lastId ? donates.findIndex(d => d.id === lastId) : -1;

    if (lastIdx === -1) {
      if (lastId) return;
      const sorted = [...donates].reverse();
      for (const donate of sorted) {
        void pushDonation(donate);
      }
      await mergeDonatelloParams({ last_donation_id: donates[0].id });
    } else {
      const newDonates = donates.slice(0, lastIdx);
      if (!newDonates.length) return;
      const sorted = [...newDonates].reverse();
      for (const donate of sorted) {
        void pushDonation(donate);
      }
      await mergeDonatelloParams({ last_donation_id: donates[0].id });
    }
  } catch {
    // ignore poll errors
  }
};

const startPolling = () => {
  stopPolling();
  void processNewDonations();
  pollTimer = setInterval(() => {
    void processNewDonations();
  }, POLL_INTERVAL_MS);
};

const stopPolling = () => {
  if (pollTimer) {
    clearInterval(pollTimer);
    pollTimer = null;
  }
};

export const startDonatelloTracking = async () => {
  if (starting) return;

  const params = await api.config.getParams<{ api_key?: string }>();
  const apiKey = params.api_key?.trim();
  if (!apiKey) return;

  starting = true;
  stopDonatelloTracking();
  status.Update({ current: 'connecting' });

  try {
    DonatelloApi.setApiKey(apiKey);

    const userId = await DonatelloApi.parseUserId();
    if (!userId) {
      console.error('[Donatello] Failed to parse userId from API key');
      status.Update({ current: 'error' });
      notifyConnectionStatus('error');
      starting = false;
      return;
    }

    console.log(`[Donatello] userId: ${userId}`);

    socketClient = new DonatelloSocketClient();
    socketClient.setOnDonateSignal(() => {
      void processNewDonations();
    });
    await socketClient.start();

    startPolling();

    status.Update({
      current: 'online',
      message: { en: 'Donatello' },
    });
    notifyConnectionStatus('online');

    console.log('[Donatello] Tracking started');
  } catch (error) {
    console.error('[Donatello] Tracking failed to start:', error);
    status.Update({ current: 'error' });
    notifyConnectionStatus('error');
    stopDonatelloTracking();
  } finally {
    starting = false;
  }
};

export const stopDonatelloTracking = (options?: { notify?: boolean }) => {
  socketClient?.stop();
  socketClient = null;
  stopPolling();
  status.Update({ current: 'offline' });
  if (options?.notify !== false) {
    notifyConnectionStatus('offline');
  }
};
