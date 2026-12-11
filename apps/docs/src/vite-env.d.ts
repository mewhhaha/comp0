/// <reference types="vite/client" />

declare module "cloudflare:workers" {
  export const env: { ASSETS: { fetch: (url: URL) => Promise<Response> } };
}
