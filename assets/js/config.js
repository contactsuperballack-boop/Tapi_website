/* Site settings. Edit this file, not the other scripts. */
window.TAPI_CONFIG = {
  // Where the Tapi web app lives. Sign in and Get started send people here.
  appUrl: 'https://app.tapitravels.com/',
  // Set true only if the Tapi API is on the same origin as this site (for example tapitravels.com/v1/...).
  // Then sign-in and sign-up run on this site and redirect to appUrl after success.
  inlineAuth: false,
  appLive: false,            // set true when the app is live so Get started opens the app
  waitlistApi: '/api/waitlist',
  // API base for inline auth. '' means same origin.
  apiBase: '',
  // WhatsApp number, digits only with country code, for example '2348012345678'. Empty hides the WhatsApp buttons.
  whatsapp: '',
  // Translate strings that the locale files miss, through /api/translate (needs GOOGLE_TRANSLATE_API_KEY on Vercel).
  liveTranslate: true,
  translateApi: '/api/translate'
};
