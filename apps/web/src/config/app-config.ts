/**
 * App config used by root layout (metadata) and elsewhere.
 * Must never throw at module load: root layout is loaded for GET "/" and any throw = 500.
 */
function copyrightNotice(): string {
  return ` © ${new Date().getFullYear()}, Nisc Cloud®`;
}

const FALLBACK_CONFIG = {
  name: "Nisc Cloud - npanel",
  version: "1.0.0",
  get copyright() {
    return copyrightNotice();
  },
  meta: { title: "Nisc Cloud", description: "Nisc Cloud" },
};

function buildAppConfig(): typeof FALLBACK_CONFIG {
  try {
    const version =
      typeof process.env.VITE_PUBLIC_APP_VERSION === "string" && process.env.VITE_PUBLIC_APP_VERSION
        ? process.env.VITE_PUBLIC_APP_VERSION
        : "1.0.0";
    return {
      name: "Nisc Cloud - npanel",
      version,
      get copyright() {
        return copyrightNotice();
      },
      meta: { title: "Nisc Cloud", description: "Nisc Cloud" },
    };
  } catch {
    return FALLBACK_CONFIG;
  }
}

export const APP_CONFIG = buildAppConfig();
