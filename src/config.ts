import { API_KEY_URL } from './constants';
import { DonatelloApi } from './donatello-api';
import { STATUS_REASONS } from './status-reason';
import { startDonatelloTracking, stopDonatelloTracking } from './tracking';

export const RegenerateConfig = () => {
  api.config.getParams().then(async params => {
    const api_key = (params.api_key as string)?.trim() || '';
    const userId = (params.user_id as string) || '';
    const isConnected = !!(api_key && userId);

    if (api_key) {
      DonatelloApi.setApiKey(api_key);
      if (isConnected) {
        void startDonatelloTracking();
      } else {
        status.Update({
          current: 'offline',
          message: STATUS_REASONS.notConnected,
        });
      }
    } else {
      stopDonatelloTracking({ keepStatus: true });
      status.Update({
        current: 'offline',
        message: STATUS_REASONS.notConfigured,
      });
    }

    const fields: Parameters<typeof GenerateConfig>[0] = [];

    fields.push(
      {
        key: 'api_key',
        type: 'text',
        default: '',
        editor: {
          label: {
            en: 'API Key',
            ru: 'API ключ',
            uk: 'API ключ',
          },
          description: {
            en: 'Enter your Donatello API key',
            ru: 'Введите ваш API ключ Donatello',
            uk: 'Введіть ваш API ключ Donatello',
          },
          placeholder: {
            en: 'd505fbda28f4ba3096330985d2daccb3',
            ru: 'd505fbda28f4ba3096330985d2daccb3',
            uk: 'd505fbda28f4ba3096330985d2daccb3',
          },
        },
      },
      {
        key: 'user_id',
        type: 'hidden',
        default: '',
      },
      {
        key: 'last_donation_id',
        type: 'hidden',
        default: '',
      },
      {
        type: 'button',
        key: 'get_api_key',
        event: 'donatelloOpenApiKeyUrl',
        editor: {
          label: {
            en: 'Get API key',
            ru: 'Получить API ключ',
            uk: 'Отримати API ключ',
          },
        },
      }
    );

    fields.push({
      type: 'button',
      key: 'connect',
      event: 'donatelloConnect',
      editor: {
        label: isConnected
          ? { en: 'Reconnect', ru: 'Переподключиться', uk: 'Перепідключитися' }
          : { en: 'Connect', ru: 'Подключиться', uk: 'Підключитися' },
      },
    });

    if (isConnected) {
      fields.push({
        type: 'info',
        key: 'status_connected',
        editor: {
          description: {
            en: 'Connected. User ID: ' + userId,
            ru: 'Подключено. User ID: ' + userId,
            uk: "Під'єднано. User ID: " + userId,
          },
        },
      });
    }

    GenerateConfig(fields);
  });
};

events.On('donatelloOpenApiKeyUrl', () => {
  api.openUrl(API_KEY_URL);
});

events.On('donatelloConnect', () => {
  stopDonatelloTracking();
  api.config.getParams().then(async params => {
    const api_key = (params.api_key as string)?.trim();
    if (!api_key) {
      status.Update({
        current: 'offline',
        message: STATUS_REASONS.notConfigured,
      });
      notify.Send({
        id: 'donatello_no_key',
        type: 'info',
        title: { en: 'Donatello', ru: 'Donatello', uk: 'Donatello' },
        message: {
          en: 'Enter an API key first',
          ru: 'Сначала введите API ключ',
          uk: 'Спочатку введіть API ключ',
        },
        temp: true,
      });
      return;
    }
    DonatelloApi.setApiKey(api_key);
    const userId = await DonatelloApi.parseUserId();
    if (!userId) {
      status.Update({ current: 'error', message: STATUS_REASONS.keyInvalid });
      notify.Send({
        id: 'donatello_invalid_key',
        type: 'error',
        title: { en: 'Donatello', ru: 'Donatello', uk: 'Donatello' },
        message: {
          en: 'Invalid API key or could not connect to Donatello',
          ru: 'Неверный API ключ или не удалось подключиться к Donatello',
          uk: 'Невірний API ключ або не вдалося підключитися до Donatello',
        },
        temp: true,
      });
      return;
    }
    await api.config.updateParams({
      api_key: api_key,
      user_id: userId,
    });
    RegenerateConfig();
    void startDonatelloTracking();
  });
});

RegenerateConfig();
