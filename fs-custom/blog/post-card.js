import { attrs, dateTime, heading, href, html, resolveState, safeUrl, view } from '../shared/kit.js';

const url = (post, ctx) => href(`/blog/${encodeURIComponent(post.slug)}`, ctx);
/** First letters of the first two names, without the Arabic article; Arabic letters would join without the space. */
const initials = (name) => name.trim().split(/\s+/).slice(0, 2).map((w) => [...w.replace(/^ال(?=..)/, '')][0]).join(/[\u0600-\u06ff]/.test(name) ? ' ' : '');
const published = (post, ctx) => html`<time datetime="${post.publishedAt}">${dateTime(post.publishedAt, ctx, { dateStyle: 'long' })}</time>`;
const minutes = (post, ctx) => ctx.t('page.blog.minutes', { count: post.minutes });

/** Who wrote it and when. A post without a name shows the date alone. */
export const byline = (post, ctx, block = 'fs-card') => html`<p class="${block}__by">${post.author ? html`<span class="${block}__avatar" aria-hidden="true">${initials(post.author)}</span><b><bdi>${post.author}</bdi></b>` : ''}${published(post, ctx)}</p>`;

/** postCard({ post:{slug,title,summary,cover:{url,width,height}|null,author,minutes,publishedAt}, eager?, level? }) — one article. Without a picture the cover carries the store's name. */
export function postCard(props = {}, ctx) {
  const { post, eager = false, level = 3 } = props;
  return view({
    block: 'fs-card', tag: 'article', mods: ['post', 'linked'], state: resolveState(props, !post), props, ctx, skeleton: { count: 3 },
    ready: () => html`<div class="fs-card__cover" aria-hidden="true">${post.cover
      ? html`<img${attrs({ class: 'fs-card__picture', src: safeUrl(post.cover.url), alt: '', width: post.cover.width || 800, height: post.cover.height || 500, loading: eager ? 'eager' : 'lazy', fetchpriority: eager === true ? 'high' : null, decoding: 'async' })}>`
      : html`<span class="fs-card__sheet"><b>${ctx.store?.name}</b><i></i><i></i><i></i></span>`}</div>
<p class="fs-card__meta"><span>${minutes(post, ctx)}</span></p>
${heading(level, 'fs-card__title', html`<a class="fs-card__link" data-fs-cover href="${url(post, ctx)}">${post.title}</a>`)}
${post.summary ? html`<p class="fs-card__text">${post.summary}</p>` : ''}${byline(post, ctx)}`,
  });
}

/** postList({ posts, title, level?, all? (link to every article), eager? }) — heading row and cards. `level` is the heading's; cards come one below. */
export function postList({ posts, title, level = 2, all = false, eager = 0, children = '' }, ctx) {
  return html`<section class="fs-section fs-section--blog" data-fs-state="ready"><div class="fs-section__inner">
<div class="fs-section__blog-head">${heading(level, 'fs-section__blog-title', title)}${all ? html`<a class="fs-section__blog-all" href="${href('/blog', ctx)}">${ctx.t('page.blog.all')}<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12h14M13 6l6 6-6 6"/></svg></a>` : ''}</div>
${posts.length ? html`<ul class="fs-section__posts" role="list">${posts.map((post, i) => html`<li>${postCard({ post, level: level + 1, eager: i < eager && (i === 0 || 'soon') }, ctx)}</li>`)}</ul>` : ''}${children}</div></section>`;
}

/** postClose({ title, label, to }) — the library's closing-band: one line and one button on the store's main colour. */
export function postClose({ title, label, to }, ctx) {
  return html`<section class="fs-section fs-section--blog-close" data-fs-state="ready"><div class="fs-section__close">${heading(2, 'fs-section__close-title', title)}<a class="fs-section__close-go" href="${href(to, ctx)}">${label}</a></div></section>`;
}

/** postArticle({ post, body (SafeHtml) }) — the article itself, on one readable column. */
export function postArticle({ post, body }, ctx) {
  return html`<article class="fs-section__article">
<header class="fs-section__article-head"><p class="fs-card__meta"><span>${minutes(post, ctx)}</span></p>
<h1 class="fs-section__article-title">${post.title}</h1>${post.summary ? html`<p class="fs-section__article-lead">${post.summary}</p>` : ''}${byline(post, ctx)}</header>
${post.cover ? html`<img${attrs({ class: 'fs-section__article-cover', src: safeUrl(post.cover.url), alt: '', width: post.cover.width || 800, height: post.cover.height || 500, fetchpriority: 'high', decoding: 'async' })}>` : ''}
<div class="fs-section__article-body">${body}</div></article>`;
}
