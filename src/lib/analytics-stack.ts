/** Disabled browser analytics. Traffic and SEO reporting are server-side only. */
export type Params = Record<string, unknown>;
type Consent = { analytics: boolean; marketing?: boolean; recording?: boolean };
type Config = { hostname?: string; site: string; ga?: string; gtm?: string; clarity?: string; advanced?: boolean; clarityCookieless?: boolean; cansu?: boolean; cansuSite?: string };
export function createAnalytics(_config: Config) {
  return { setConsent(_next: Consent) {}, track(_name: string, _params: Params = {}) { return false; }, page() {}, destroy() {} };
}
