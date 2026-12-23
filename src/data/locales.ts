import { hebrewHubSuspended } from './hebrew-hub-status.mjs';

export const localeRegistry = [
  { code:'tr', label:'Türkçe', locale:'tr-TR', direction:'ltr', prefix:'/', ogLocale:'tr_TR', active:true, order:1 },
  { code:'en', label:'English', locale:'en-GB', direction:'ltr', prefix:'/en/', ogLocale:'en_GB', active:true, order:2 },
  { code:'de', label:'Deutsch', locale:'de-DE', direction:'ltr', prefix:'/de/', ogLocale:'de_DE', active:true, order:3 },
  { code:'it', label:'Italiano', locale:'it-IT', direction:'ltr', prefix:'/it/', ogLocale:'it_IT', active:true, order:4 },
  { code:'fa', label:'فارسی', locale:'fa-IR', direction:'rtl', prefix:'/fa/', ogLocale:'fa_IR', active:true, order:5 },
  { code:'ru', label:'Русский', locale:'ru-RU', direction:'ltr', prefix:'/ru/', ogLocale:'ru_RU', active:true, order:6 },
  { code:'zh', label:'中文', locale:'zh-CN', direction:'ltr', prefix:'/zh/', ogLocale:'zh_CN', active:true, order:7 },
  { code:'vi', label:'Tiếng Việt', locale:'vi-VN', direction:'ltr', prefix:'/vi/', ogLocale:'vi_VN', active:true, order:8 },
  { code:'uk', label:'Українська', locale:'uk-UA', direction:'ltr', prefix:'/uk/', ogLocale:'uk_UA', active:true, order:9 },
  { code:'ro', label:'Română', locale:'ro-RO', direction:'ltr', prefix:'/ro/', ogLocale:'ro_RO', active:true, order:10 },
  { code:'bg', label:'Български', locale:'bg-BG', direction:'ltr', prefix:'/bg/', ogLocale:'bg_BG', active:true, order:11 },
  { code:'he', label:'עברית', locale:'he-IL', direction:'rtl', prefix:'/he/', ogLocale:'he_IL', active:!hebrewHubSuspended, order:12 },
  { code:'ar', label:'العربية', locale:'ar-SA', direction:'rtl', prefix:'/ar/', ogLocale:'ar_SA', active:true, order:13 }
] as const;

export type ActiveLocale = (typeof localeRegistry)[number]['code'];
export type SiteLocale = string;
export type LocaleDirection = (typeof localeRegistry)[number]['direction'];

export const activeLocaleRegistry = localeRegistry.filter((entry) => entry.active).sort((a,b) => a.order-b.order);
export const activeLocales = activeLocaleRegistry.map((entry) => entry.code) as ActiveLocale[];
export const siteLocales = activeLocales.filter((code) => code !== 'he') as ActiveLocale[];
export const SUPPORTED_LOCALES = siteLocales;
export const INDEXABLE_LOCALES = siteLocales;
export const localeByCode = Object.fromEntries(localeRegistry.map((entry) => [entry.code,entry])) as Record<ActiveLocale,(typeof localeRegistry)[number]>;

export const localeLabel = (code: string) => localeByCode[code as ActiveLocale]?.label ?? 'English';
export const localeDirection = (code: string) => localeByCode[code as ActiveLocale]?.direction ?? 'ltr';
export const localeOg = (code: string) => localeByCode[code as ActiveLocale]?.ogLocale ?? 'en_GB';

export const schemaLanguage = (code: string) => code === 'zh' ? 'zh-CN' : code === 'vi' ? 'vi-VN' : code === 'ro' ? 'ro-RO' : code === 'bg' ? 'bg-BG' : code === 'he' ? 'he-IL' : code === 'ar' ? 'ar-SA' : code === 'sr' ? 'sr-Latn-RS' : code === 'uk' ? 'uk-UA' : code;
