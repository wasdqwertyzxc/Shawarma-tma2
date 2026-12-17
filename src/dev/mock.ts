import { devMock } from '../telegram';

// Мок Telegram — только для разработки (подключается динамическим import() под import.meta.env.DEV).
// ?mock=client — клиент (ID 111111), ?mock=admin — оператор (ID 999999), ?mock=off — выключить.
// &theme=dark — тёмная тема.

const USERS = {
  client: { id: 111111, first_name: 'Клиент' },
  admin: { id: 999999, first_name: 'Оператор' },
};

const DARK: Record<string, string> = {
  '--tg-theme-bg-color': '#17212b',
  '--tg-theme-text-color': '#f5f5f5',
  '--tg-theme-hint-color': '#708499',
  '--tg-theme-link-color': '#6ab3f3',
  '--tg-theme-button-color': '#5288c1',
  '--tg-theme-button-text-color': '#ffffff',
  '--tg-theme-secondary-bg-color': '#232e3c',
};

export function setupMock() {
  const params = new URLSearchParams(location.search);

  const mock = params.get('mock');
  if (mock === 'off') sessionStorage.removeItem('mock');
  else if (mock === 'client' || mock === 'admin') sessionStorage.setItem('mock', mock);

  const theme = params.get('theme');
  if (theme === 'light') sessionStorage.removeItem('mockTheme');
  else if (theme === 'dark') sessionStorage.setItem('mockTheme', 'dark');

  const role = sessionStorage.getItem('mock');
  if (role === 'client' || role === 'admin') {
    devMock.user = USERS[role];
    console.info(`[mock] включён: ${role}`, devMock.user);
  } else {
    console.info('[mock] выключен. Включить: ?mock=client или ?mock=admin');
  }

  if (sessionStorage.getItem('mockTheme') === 'dark') {
    for (const [k, v] of Object.entries(DARK)) document.documentElement.style.setProperty(k, v);
  }
}
