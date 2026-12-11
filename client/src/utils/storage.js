const TOKEN_KEY = 'koscontrol_token';
const UI_PREFS_KEY = 'koscontrol_ui_prefs';

export const getStoredToken = () => {
  try {
    return localStorage.getItem(TOKEN_KEY) || '';
  } catch {
    return '';
  }
};

export const setStoredToken = (token) => {
  try {
    if (token) {
      localStorage.setItem(TOKEN_KEY, token);
    } else {
      localStorage.removeItem(TOKEN_KEY);
    }
  } catch {
    // Ignore storage quota errors
  }
};

export const getUiPreferences = () => {
  try {
    const raw = localStorage.getItem(UI_PREFS_KEY);
    return raw ? JSON.parse(raw) : { sidebarCollapsed: false, roomViewMode: 'table' };
  } catch {
    return { sidebarCollapsed: false, roomViewMode: 'table' };
  }
};

export const saveUiPreference = (key, value) => {
  try {
    const current = getUiPreferences();
    localStorage.setItem(UI_PREFS_KEY, JSON.stringify({ ...current, [key]: value }));
  } catch {
    // Ignore storage errors
  }
};
