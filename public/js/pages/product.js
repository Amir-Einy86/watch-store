// Product detail page: image, name, price, stock, quantity, add to cart, wishlist, related products.
// Only facts that exist in the data are shown (no invented warranty, water resistance, etc.).
import { qs, el } from '../components/dom.js';
import { icon } from '../components/icons.js';
import { productMedia, productCard } from '../components/productCard.js';
import { toast } from '../components/toast.js';
import { errorState } from '../components/states.js';
import { getProductBySlug, getRelated } from '../services/productService.js';
import { STRAP_LABELS } from '../data/products.js';
import { formatToman, formatNumber } from '../services/format.js';
import * as cart from '../services/cartService.js';
import * as wishlist from '../services/wishlistService.js';

function stockInfo(p) {
  if (p.stock <= 0) return { text: 'Out of stock', cls: 'is-out' };
  if (p.stock <= 3) return { text: `Only ${formatNumber(p.stock)} left`, cls: 'is-low' };
  return { text: 'In stock', cls: 'is-in' };
}

function specRows(p) {
  const rows = [['Collection', window.SITE.categories[p.category]?.titleEn]];
  if (p.brand) rows.unshift(['Brand', p.brand]);
  if (p.strapType) rows.push(['Strap type', STRAP_LABELS[p.strapType]]);
  return rows.filter(([, v]) => v);
}

function buildQuantity(max) {
  let qty = 1;
  const value = el('output', { class: 'qty__value', 'aria-live': 'polite', text: formatNumber(qty) });
  const minus = el('button', { type: 'button', class: 'qty__btn', 'aria-label': 'Decrease quantity', html: icon('minus') });
  const plus = el('button', { type: 'button', class: 'qty__btn', 'aria-label': 'Increase quantity', html: icon('plus') });
  const sync = () => {
    value.textContent = formatNumber(qty);
    minus.disabled = qty <= 1;
    plus.disabled = qty >= max;
  };
  minus.addEventListener('click', () => {
    qty = Math.max(1, qty - 1);
    sync();
  });
  plus.addEventListener('click', () => {
    qty = Math.min(max, qty + 1);
    sync();
  });
  sync();
  return { node: el('div', { class: 'qty', role: 'group', 'aria-label': 'Quantity' }, [minus, value, plus]), get: () => qty };
}

function renderProduct(p) {
  const stock = stockInfo(p);
  const out = p.stock <= 0;
  const max = Math.min(cart.MAX_QTY, p.stock);
  const quantity = buildQuantity(Math.max(1, max));

  const heart = el('button', {
    type: 'button',
    class: `heart-btn${wishlist.has(p.id) ? ' is-on' : ''}`,
    'aria-pressed': String(wishlist.has(p.id)),
    'aria-label': 'Wishlist',
    html: icon('heart'),
  });
  heart.addEventListener('click', () => {
    const on = wishlist.toggle(p.id);
    heart.classList.toggle('is-on', on);
    heart.setAttribute('aria-pressed', String(on));
    toast(on ? 'Added to wishlist' : 'Removed from wishlist', on ? 'success' : 'info');
  });

  const add = el('button', { type: 'button', class: 'btn btn--dark btn--wide', disabled: out, text: out ? 'Out of stock' : 'Add to cart' });
  add.addEventListener('click', () => {
    const res = cart.add(p.id, quantity.get());
    if (res.ok) toast('Added to cart', 'success');
    else if (res.reason === 'limit') toast(`Cart limit for this watch is ${formatNumber(res.qty)}.`, 'info');
    else toast('This watch is out of stock.', 'error');
  });

  return el('div', { class: 'product-detail' }, [
    el('div', { class: 'product-detail__media' }, productMedia(p, { width: 420, height: 520 })),
    el('div', { class: 'product-detail__info' }, [
      p.brand ? el('p', { class: 'eyebrow', dir: 'auto', text: p.brand }) : null,
      el('h1', { class: 'product-detail__name', dir: 'auto', text: p.name }),
      el('p', { class: 'product-detail__price', text: formatToman(p.price) }),
      el('p', { class: `stock ${stock.cls}`, text: stock.text }),
      el('p', { class: 'product-detail__desc', dir: 'auto', text: p.description || 'Product description coming soon.' }),
      el(
        'dl',
        { class: 'specs' },
        specRows(p).flatMap(([k, v]) => [el('dt', { text: k }), el('dd', { text: v })])
      ),
      el('div', { class: 'product-detail__buy' }, [out ? null : quantity.node, add, heart]),
      el('p', { class: 'demo-note demo-note--inline' }, [
        el('span', { html: icon('info') }),
        el('span', { text: 'Demo mode. Price and stock are sample values.' }),
      ]),
    ]),
  ]);
}

export async function init() {
  const root = qs('[data-product-root]');
  const view = qs('[data-product-view]');
  const crumb = qs('[data-breadcrumb]');
  const slug = document.body.dataset.slug;

  try {
    const p = await getProductBySlug(slug);
    if (!p) {
      document.title = `Watch not found | ${window.SITE.brand.name}`;
      view.replaceChildren(
        el('div', { class: 'state__box' }, [
          el('h1', { class: 'state__title', text: 'Watch not found' }),
          el('p', { class: 'state__text', text: 'This watch may have been removed from the catalogue.' }),
          el('a', { class: 'btn btn--dark', href: '/', text: 'Back to home' }),
        ])
      );
      return;
    }
    const cat = window.SITE.categories[p.category];
    document.title = `${p.name} | ${window.SITE.brand.name}`;
    document.body.dataset.theme = p.category;
    crumb.replaceChildren(
      el('a', { href: '/', text: 'Home' }),
      el('span', { 'aria-hidden': 'true', text: '/' }),
      el('a', { href: `/watches/${p.category}`, text: cat.titleEn }),
      el('span', { 'aria-hidden': 'true', text: '/' }),
      el('span', { 'aria-current': 'page', dir: 'auto', text: p.name })
    );
    view.replaceChildren(renderProduct(p));

    const related = await getRelated(p, 4);
    if (related.length) {
      qs('[data-related-grid]').replaceChildren(...related.map(productCard));
      qs('[data-related]').hidden = false;
    }
  } catch (err) {
    console.error(err);
    view.replaceChildren(errorState({ onRetry: () => location.reload() }));
  } finally {
    root.setAttribute('aria-busy', 'false');
  }
}
