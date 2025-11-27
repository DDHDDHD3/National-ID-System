export const APP_NAME = "SecureID Manager";
export const ID_CARD_WIDTH = 1012;
export const ID_CARD_HEIGHT = 638;

// LocalStorage Keys
export const STORAGE_KEYS = {
  AUTH_TOKEN: 'secureid_auth_token',
  ID_CARDS: 'secureid_cards',
  SCAN_HISTORY: 'secureid_scans',
  ADMIN_USER: 'secureid_admin'
};

export const MOCK_ADMIN_CREDENTIALS = {
  username: 'admin',
  password: 'password123' // In a real app, this would be hashed
};
