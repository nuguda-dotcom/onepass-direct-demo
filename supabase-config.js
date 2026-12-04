// The browser uses only the project's public publishable key.
const smartfitConfig = {
  url: 'https://nnqjcgudvbmibqhcwmjh.supabase.co',
  publishableKey: 'sb_publishable_Us2GSopYF-ePUvHzZijWyw_zP1cyPMT'
};

function connectSmartfit(persistSession) {
  if (!smartfitConfig.url || !smartfitConfig.publishableKey || !window.supabase) return null;
  return window.supabase.createClient(smartfitConfig.url, smartfitConfig.publishableKey, {
    auth: { persistSession, autoRefreshToken: persistSession, detectSessionInUrl: false }
  });
}
