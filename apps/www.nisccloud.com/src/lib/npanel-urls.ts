function resolvePublicUrl(configured: unknown, fallback: string) {
  return typeof configured === "string" && configured.trim() ? configured.trim().replace(/\/$/, "") : fallback;
}

export const NPANEL_URL = resolvePublicUrl(import.meta.env.VITE_NPANEL_APP_URL, "https://npanel.nisccloud.com");
export const NPANEL_SIGNUP_URL = resolvePublicUrl(import.meta.env.VITE_NPANEL_SIGNUP_URL, `${NPANEL_URL}/auth/register`);
