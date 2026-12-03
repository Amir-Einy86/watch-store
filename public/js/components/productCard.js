// Product card: image, name, price, wishlist heart (top start) and quick add (top end).
import { el } from './dom.js';
import { icon } from './icons.js';
import { formatNumber } from '../services/format.js';
import { toast } from './toast.js';
import * as cart from '../services/cartService.js';
import * as wishlist from '../services/wishlistService.js';

let listening = false;

function syncHearts() {
  document.querySelectorAll('[data-heart]').forEach((btn) => {
    const on = wishlist.has(btn.dataset.heart);
    btn.setAttribute('aria-pressed', String(on));
    btn.classList.toggle('is-on', on);
  });
}

function listenOnce() {
  if (listening) return;
  listening = true;
  window.addEventListener('wishlist:change', syncHearts);
}

export function productMedia(p, { width = 240, height = 280 } = {}) {
  if (p.image) {
    return el('img', { src: p.image, alt: p.name, loading: 'lazy', decoding: 'async', width, height });
  }
  // No photo yet (smart watches): show an image icon instead.
  return el('span', { class: 'media-placeholder', role: 'img', 'aria-label': `Image unavailable for ${p.name}`, html: icon('image', 'icon--xl') });
}

/** Small label in the top corner, only from real (sample) data: low or no stock. */
function stockBadge(stock) {
  if (stock <= 0) return { text: 'Out of stock', cls: 'product-card__badge--muted' };
  if (stock <= 3) return { text: 'Low stock', cls: '' };
  return null;
}

export function productCard(p) {
  listenOnce();
  const out = p.stock <= 0;
  const wished = wishlist.has(p.id);
  const badge = stockBadge(p.stock);
  const categoryTitle = window.SITE?.categories?.[p.category]?.titleEn || '';

  const heart = el('button', {
    type: 'button',
    class: `card-btn card-btn--heart${wished ? ' is-on' : ''}`,
    'data-heart': p.id,
    'aria-pressed': String(wished),
    'aria-label': `Save ${p.name} to wishlist`,
    html: icon('heart'),
    onclick: () => {
      const on = wishlist.toggle(p.id);
      toast(on ? 'Added to wishlist' : 'Removed from wishlist', on ? 'success' : 'info');
    },
  });

  const addToCart = el('button', {
    type: 'button',
    class: 'product-card__cart',
    'aria-label': out ? `${p.name} is out of stock` : `Add ${p.name} to cart`,
    disabled: out,
    onclick: () => {
      const res = cart.add(p.id, 1);
      if (res.ok) toast('Added to cart', 'success');
      else if (res.reason === 'limit') toast(`Cart limit for this watch is ${formatNumber(res.qty)}.`, 'info');
      else toast('This watch is out of stock.', 'error');
    },
  }, [el('span', { html: icon('bag') }), el('span', { text: out ? 'Out of stock' : 'Add to cart' })]);

  const view = el('a', {
    class: 'product-card__view',
    href: `/product/${p.slug}`,
    'aria-label': `View ${p.name}`,
    html: icon('eye'),
  });

  const link = el('a', { class: 'product-card__link', href: `/product/${p.slug}` }, [
    el('span', { class: 'product-card__media' }, productMedia(p)),
    el('h3', { class: 'product-card__name', dir: 'auto', text: p.name }),
    el('p', { class: 'product-card__sub', text: categoryTitle }),
    el('p', { class: `product-card__price${out ? ' is-out' : ''}` }, out
      ? [el('span', { class: 'product-card__num', text: 'Out of stock' })]
      : [el('span', { class: 'product-card__num', text: formatNumber(p.price) }), el('span', { class: 'product-card__unit', text: window.SITE?.currency || 'toman' })]),
  ]);

  return el('article', { class: 'product-card', 'data-id': p.id }, [
    badge ? el('span', { class: `product-card__badge ${badge.cls}`, text: badge.text }) : null,
    heart,
    link,
    el('div', { class: 'product-card__actions' }, [addToCart, view]),
  ]);
}
