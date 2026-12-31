const env = import.meta.env;

export const config = {
  // The live site has always set VITE_SERVER_URL while the code read
  // VITE_SERVER, which left the shop with no products. Both names work now.
  server: String(env.VITE_SERVER_URL || env.VITE_SERVER || "").replace(/\/+$/, ""),
  stripeKey: String(env.VITE_STRIPE_KEY || ""),
  firebase: {
    apiKey: env.VITE_FIREBASE_KEY,
    authDomain: env.VITE_AUTH_DOMAIN,
    projectId: env.VITE_PROJECT_ID,
    storageBucket: env.VITE_STORAGE_BUCKET,
    messagingSenderId: env.VITE_MESSAGING_SENDER_ID,
    appId: env.VITE_APP_ID,
  },
};
