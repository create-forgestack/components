export const SITE_URL = (
  process.env.NEXT_PUBLIC_SITE_URL ??
  (process.env.VERCEL_PROJECT_PRODUCTION_URL ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}` : "http://localhost:3000")
).replace(/\/$/, "");

export const links = {
  home: "https://forgestack-website.vercel.app",
  docs: "https://forgestack-docs.vercel.app",
  github: "https://github.com/create-forgestack/components",
  cli: "https://github.com/tmonga2208/create-forgestack",
};

export const itemUrl = (name: string) => `${SITE_URL}/r/${name}.json`;
