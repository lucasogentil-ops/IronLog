// EAS builds can inject EXPO_PUBLIC_API_BASE_URL.
// For phone testing, create Ironlog-app/.env and use your computer's Wi-Fi IP.
export const API_BASE_URL =
  process.env.EXPO_PUBLIC_API_BASE_URL || 'http://localhost:5000/api';
