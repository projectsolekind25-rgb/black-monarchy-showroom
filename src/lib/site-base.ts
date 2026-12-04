/** Asset and navigation prefix: GitHub project sites live below /repository/. */
export const normalizeSiteBase = (value?: string) => {
  const path = (value ?? "").replace(/^\/+|\/+$/g, "");
  return path ? `/${path}/` : "/";
};

export const SITE_BASE = normalizeSiteBase(import.meta.env["VITE_SITE_BASE_PATH"]);