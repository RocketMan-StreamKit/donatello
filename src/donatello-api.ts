import { DONATELLO_BASE, DONATES_PAGE_SIZE } from './constants';
import type { DonatelloDonation } from './dashboard-feed';

type FetchRecentDonatesResponse = {
  token: string;
  content: DonatelloRawDonate[];
  page: number;
  size: number;
  pages: number;
  first: boolean;
  last: boolean;
  total: number;
};

type DonatelloRawDonate = {
  id: string;
  clientName: string;
  message: string;
  amount: string;
  currency: string;
  createdAt: string;
};

const parseBody = <T>(response: string): T | null => {
  if (!response?.trim()) return null;
  try {
    return JSON.parse(response) as T;
  } catch {
    return null;
  }
};

export const DonatelloApi = new (class {
  apiKey: string = '';
  userId: string = '';

  setApiKey(key: string) {
    this.apiKey = key;
  }

  async parseUserId(): Promise<string | null> {
    if (!this.apiKey) return null;

    try {
      const response = await network.request.get(
        `${DONATELLO_BASE}/tools/recent-donates/${this.apiKey}`
      );
      if (!response) return null;

      const match = response.match(/const userId\s*=\s*['"]([a-f0-9]+)['"]/);
      if (!match || !match[1]) return null;

      this.userId = match[1];
      return this.userId;
    } catch {
      return null;
    }
  }

  async fetchDonates(): Promise<DonatelloDonation[]> {
    if (!this.apiKey) return [];

    try {
      const response = await network.request.get(
        `${DONATELLO_BASE}/tools/recent-donates/${this.apiKey}/donates?page=0&size=${DONATES_PAGE_SIZE}`
      );
      const data = parseBody<FetchRecentDonatesResponse>(response);
      if (!data?.content) return [];

      return data.content.map((raw) => ({
        id: raw.id,
        clientName: raw.clientName ?? '',
        message: raw.message ?? '',
        amount: raw.amount ?? '0',
        currency: raw.currency ?? 'USD',
        createdAt: raw.createdAt ?? '',
      }));
    } catch {
      return [];
    }
  }
})();
