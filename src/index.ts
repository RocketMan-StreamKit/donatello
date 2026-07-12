import './config';
import { PLATFORM } from './constants';
import { registerDonatelloOverlayTriggers } from './triggers';

void dashboard.registerPlatform({
  id: PLATFORM,
  name: {
    en: 'Donatello',
    ru: 'Donatello',
    uk: 'Donatello',
  },
});

void registerDonatelloOverlayTriggers();

status.OnClick(() => {
  api.restart();
});
