/**
 * Построение ссылок News → ExSun с сохранением рекламных меток.
 *
 * Правила:
 * - на ExSun переносятся только реально пришедшие на News рекламные метки
 *   (utm_source, utm_medium, utm_campaign, utm_content, utm_term, yclid);
 * - метки первого рекламного входа сохраняются на время навигации по News;
 * - всегда добавляется маркер размещения `from_news`, по которому на ExSun
 *   определяется переход через News.
 */

/** Параметр-маркер «переход выполнен с News», значение — место размещения ссылки */
export const NEWS_MARKER_PARAM = 'from_news';

export type NewsPlacement =
  | 'top_strip'
  | 'hero'
  | 'bottom_cta'
  | 'article_cta'
  | 'article_source';

/** Рекламные метки, которые переносятся на ExSun */
const AD_PARAMS = [
  'utm_source',
  'utm_medium',
  'utm_campaign',
  'utm_content',
  'utm_term',
  'yclid',
] as const;

const AD_PARAMS_STORAGE_KEY = 'exsun-news-ad-params';

function pickAdParams(search: string): URLSearchParams {
  const incoming = new URLSearchParams(search);
  const picked = new URLSearchParams();
  for (const key of AD_PARAMS) {
    const value = incoming.get(key);
    if (value) picked.set(key, value);
  }
  return picked;
}

/**
 * Рекламные метки текущего визита: из URL страницы, а если их там нет —
 * сохранённые при входе на News. Вызывать только в браузере.
 */
export function resolveAdParams(pageSearch: string): string {
  const current = pickAdParams(pageSearch).toString();
  try {
    if (current) {
      sessionStorage.setItem(AD_PARAMS_STORAGE_KEY, current);
      return current;
    }
    return sessionStorage.getItem(AD_PARAMS_STORAGE_KEY) ?? '';
  } catch {
    return current;
  }
}

export function buildExsunUrl(
  targetUrl: string,
  adParams: string,
  placement: NewsPlacement
): string {
  const url = new URL(targetUrl);
  pickAdParams(adParams).forEach((value, key) => url.searchParams.set(key, value));
  url.searchParams.set(NEWS_MARKER_PARAM, placement);
  return url.toString();
}
