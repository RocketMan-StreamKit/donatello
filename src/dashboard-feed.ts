import { PLATFORM } from './constants';

const userId = (name: string) => `donatello:${name.trim().toLowerCase()}`;

export type DonatelloDonation = {
  id: string;
  clientName: string;
  message: string;
  amount: string;
  currency: string;
  createdAt: string;
};

export const pushDonation = async (payload: DonatelloDonation) => {
  const donorName = payload.clientName?.trim() || 'Anonymous';
  const currency = payload.currency?.trim() || 'USD';
  const amount = parseFloat(payload.amount) || 0;

  const profile = {
    id: userId(donorName),
    name: donorName,
    avatar: '',
    platform: PLATFORM,
  };

  return dashboard.addRecord(
    {
      id: `donatello:donation:${payload.id}`,
      type: 'donation' as const,
      platform: PLATFORM,
      from: profile.id,
      amount: [amount, currency],
      message: payload.message?.trim() || undefined,
    },
    profile,
    { trigger: { type: 'donation', key: currency, value: amount } }
  );
};
