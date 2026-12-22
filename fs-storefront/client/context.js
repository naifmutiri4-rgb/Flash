// The render context shared by server and browser, so a component renders the same markup in both.
import { formatDate, formatMoney } from '../../fs-core/shared/money.js';
import { createI18n } from '../../fs-core/shared/i18n.js';
import { createUrl } from './urls.js';

export const DICTIONARIES = (locale) => ['fs-core/shared/i18n', 'fs-custom/i18n', 'fs-storefront/i18n'].map((d) => `${d}/${locale}.json`);

export function createContext({ locale, currency, store, theme, dictionaries, fallback = [], customer = null, csrf = '', preview = false, previewToken, components = {}, slots = {}, onError }) {
  const { t, has, dir } = createI18n({ locale, dictionaries, fallback });
  return {
    t, has, locale, dir, currency, store, theme, customer, csrf, preview, components, slots, onError,
    formatMoney: (money) => formatMoney(money, locale),
    formatDate: (iso, options) => formatDate(iso, locale, options),
    url: createUrl({ locale, store, previewToken }),
  };
}
