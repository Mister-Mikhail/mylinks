/* dp.mylinks.bar — прототип редактора v4.
   Холст + инспектор, мобильная шторка, аватар колесом/щипком, шрифты и выравнивание,
   автоподгрузка иконок и превью крупных ссылок, автосохранение, пружины. */

const MANIFEST = window.ICON_MANIFEST || []

const svg = (d, extra = '') =>
  `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" ${extra}>${d}</svg>`

/* настоящий знак mylinks: пять линий и шеврон */
const BRAND = (cls = 'brand__mark') =>
  `<svg class="${cls}" viewBox="0 0 58 42" aria-hidden="true"><path d="M2 7H29M2 14H29M2 21H29M2 28H29M2 35H29"/><path d="M39 4L54 21L39 38"/></svg>`

const ICON = {
  link: svg('<path d="M10 13a5 5 0 0 0 7 0l2-2a5 5 0 0 0-7-7l-1 1"/><path d="M14 11a5 5 0 0 0-7 0l-2 2a5 5 0 0 0 7 7l1-1"/>'),
  chev: svg('<path d="M9 6l6 6-6 6"/>'),
  grip: '<svg viewBox="0 0 24 24" fill="currentColor"><circle cx="9" cy="7" r="1.4"/><circle cx="15" cy="7" r="1.4"/><circle cx="9" cy="12" r="1.4"/><circle cx="15" cy="12" r="1.4"/><circle cx="9" cy="17" r="1.4"/><circle cx="15" cy="17" r="1.4"/></svg>',
  trash: svg('<path d="M4 7h16M9 7V5h6v2M6 7l1 13h10l1-13"/>'),
  plus: svg('<path d="M12 5v14M5 12h14"/>'),
  info: svg('<circle cx="12" cy="12" r="9"/><path d="M12 11v5M12 8h.01"/>'),
  image: svg('<rect x="3" y="4" width="18" height="16" rx="2"/><circle cx="9" cy="10" r="2"/><path d="M4 18l5-4 4 3 3-2 4 3"/>'),
  phone: svg('<rect x="7" y="2" width="10" height="20" rx="2.5"/><path d="M11 19h2"/>'),
  monitor: svg('<rect x="2" y="4" width="20" height="13" rx="2"/><path d="M8 21h8M12 17v4"/>'),
  grid: svg('<rect x="3" y="3" width="8" height="8" rx="2"/><rect x="13" y="3" width="8" height="8" rx="2"/><rect x="3" y="13" width="8" height="8" rx="2"/><rect x="13" y="13" width="8" height="8" rx="2"/>'),
  text: svg('<path d="M4 6h16M4 12h10M4 18h13"/>'),
  share: svg('<path d="M4 12v7a1 1 0 0 0 1 1h14a1 1 0 0 0 1-1v-7"/><path d="M12 16V3M8 7l4-4 4 4"/>')
}

const LINE_ICONS = {
  youtube: '<rect x="2.5" y="6" width="19" height="12" rx="3.5"/><path d="M10.5 9.8l4.6 2.2-4.6 2.2z"/>',
  telegram: '<path d="M21 4.2L3 11l5.2 1.9L10.2 19l3-4.3 4.2 2.9z"/><path d="M8.2 12.9L21 4.2"/>',
  instagram: '<rect x="3.4" y="3.4" width="17.2" height="17.2" rx="5"/><circle cx="12" cy="12" r="4"/><path d="M17 7.1h.01"/>',
  tiktok: '<path d="M14.6 4v9.6a3.5 3.5 0 1 1-3.3-3.5"/><path d="M14.6 4c.3 2.3 1.8 3.8 4.3 4"/>',
  vk: '<path d="M4.6 8.2l3.7 7.9 3.5-7.9"/><path d="M14.6 8.2v7.9"/><path d="M14.6 12.2l3.9-4"/><path d="M14.6 12.2l4 3.9"/>',
  onlyfans: '<circle cx="12" cy="12" r="8.2"/><path d="M9.6 15.6V8.4h4.6"/><path d="M9.6 12h3.6"/>',
  boosty: '<path d="M7.2 17.5V6.5h4.4a3.4 3.4 0 0 1 0 6.8H7.2"/>',
  dzen: '<path d="M12 3.6c0 4.6 4 8.4 8.4 8.4-4.4 0-8.4 3.8-8.4 8.4 0-4.6-4-8.4-8.4-8.4 4.4 0 8.4-3.8 8.4-8.4z"/>',
  ozon: '<circle cx="12" cy="12" r="8.2"/><circle cx="12" cy="12" r="3.2"/>'
}

const lineIcon = (name, size = 17) => {
  if (name === 'link' || !name) return `<span style="display:grid;place-items:center;width:${size}px;height:${size}px">${ICON.link}</span>`
  const d = LINE_ICONS[name]
  if (!d) return `<span style="display:grid;place-items:center;width:${size}px;height:${size}px">${ICON.link}</span>`
  return `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" style="width:${size}px;height:${size}px">${d}</svg>`
}

const faviconUrl = new Map()
let faviconTimer = null

function tryLoad (url) {
  return new Promise(resolve => {
    const img = new Image()
    img.onload = () => resolve(img.naturalWidth >= 16 ? url : null)
    img.onerror = () => resolve(null)
    img.src = url
  })
}

function probeFavicon (host) {
  if (!host || host.length < 5 || !host.includes('.') || faviconUrl.has(host) || faviconTimer) return
  clearTimeout(faviconTimer)
  faviconTimer = setTimeout(async () => {
    faviconTimer = null
    const own = 'https://' + host + '/favicon.ico'
    let found = await tryLoad(own)
    if (!found) found = await tryLoad('https://icons.duckduckgo.com/ip3/' + host + '.ico')
    faviconUrl.set(host, found)
    if (found) paintPage()
  }, 700)
}

function linkIcon (link, size = 17) {
  if (!link) return lineIcon('link', size)
  if (LINE_ICONS[link.icon]) return lineIcon(link.icon, size)
  const host = hostOf(link.url)
  const found = host ? faviconUrl.get(host) : null
  if (found) return `<img class="favicon" src="${found}" width="${size}" height="${size}" alt="" loading="lazy">`
  probeFavicon(host)
  return lineIcon('link', size)
}

const FONTS = {
  manrope: { label: 'Manrope', family: "'ManropeLocal', Arial, sans-serif" },
  lora: { label: 'Lora', family: "'LoraLocal', Georgia, serif" },
  oswald: { label: 'Oswald', family: "'OswaldLocal', Arial, sans-serif" },
  caveat: { label: 'Caveat', family: "'CaveatLocal', cursive" }
}

/* ── состояние ───────────────────────────────────────────── */

let uid = 0
const nextId = () => `l${++uid}`

const state = {
  profile: {
    name: 'Михаил Сергеевич',
    handle: 'mister',
    bio: 'Creator. Собираю ссылки, которые не стыдно показать. Здесь всё, что у меня есть в сети.',
    avatar: { radius: 42, size: 96, panX: 50, panY: 50 }
  },
  groups: { radius: 18, font: 'manrope', align: 'center', color: '#eef4fb', accent: '#8ab4f8', tileCols: 2 },
  contacts: [
    { id: 'c1', label: 'Рабочий', value: '+7 800 300-86-68', visible: true },
    { id: 'c2', label: 'Почта', value: 'hi@mylinks.bar', visible: true }
  ],
  links: [
    { id: nextId(), type: 'featured', icon: 'youtube', label: 'Новый выпуск: как собрать страницу за 10 минут', url: 'https://www.youtube.com/watch?v=dQw4w9WgXcQ', preview: null },
    { id: nextId(), type: 'accent', icon: 'telegram', label: 'Telegram', url: 'https://t.me/mister' },
    { id: nextId(), type: 'accent', icon: 'instagram', label: 'Instagram', url: 'https://instagram.com/mister' },
    { id: nextId(), type: 'accent', icon: 'onlyfans', label: 'OnlyFans', url: 'https://onlyfans.com/mister' },
    { id: nextId(), type: 'tile', icon: 'vk', label: 'VK', url: 'https://vk.com/mister' },
    { id: nextId(), type: 'tile', icon: 'tiktok', label: 'TikTok', url: 'https://tiktok.com/@mister' },
    { id: nextId(), type: 'tile', icon: 'boosty', label: 'Boosty', url: 'https://boosty.to/mister' },
    { id: nextId(), type: 'list', icon: 'dzen', label: 'Дзен', url: 'https://dzen.ru/mister' },
    { id: nextId(), type: 'list', icon: 'link', label: 'Сайт проекта', url: 'https://mylinks.bar' }
  ],
  ui: { selection: { type: 'profile' }, sheet: false, view: 'phone', save: 'saved' }
}

const PHOTO = 'data:image/svg+xml;utf8,' + encodeURIComponent(
  `<svg xmlns="http://www.w3.org/2000/svg" width="400" height="400">
    <defs>
      <linearGradient id="bg" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0" stop-color="#42607f"/><stop offset="1" stop-color="#131b25"/>
      </linearGradient>
      <radialGradient id="glow" cx="50%" cy="35%" r="60%">
        <stop offset="0" stop-color="#cfe0f2" stop-opacity=".55"/>
        <stop offset="1" stop-color="#cfe0f2" stop-opacity="0"/>
      </radialGradient>
      <filter id="soft"><feGaussianBlur stdDeviation="6"/></filter>
    </defs>
    <rect width="400" height="400" fill="url(#bg)"/>
    <circle cx="200" cy="150" r="92" fill="#cfe0f2" opacity=".5" filter="url(#soft)"/>
    <ellipse cx="200" cy="352" rx="150" ry="110" fill="#cfe0f2" opacity=".38" filter="url(#soft)"/>
    <rect width="400" height="400" fill="url(#glow)"/>
  </svg>`)

function hostOf (url) {
  try {
    const raw = /^[a-z][a-z\d+.-]*:/i.test(url) ? url : `https://${url}`
    return new URL(raw).hostname.toLowerCase().replace(/^www\./, '')
  } catch { return '' }
}

function iconForUrl (url) {
  const host = hostOf(url)
  if (!host) return 'link'
  const hit = MANIFEST.find(e => e.domains.some(d => host === d || host.endsWith('.' + d)))
  return hit ? hit.name : 'link'
}

const esc = s => String(s ?? '').replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]))
const $ = s => document.querySelector(s)
const byId = id => state.links.find(l => l.id === id)
const slot = t => state.links.filter(l => l.type === t)
const isMobile = () => window.matchMedia('(max-width: 1080px)').matches

/* ── превью крупных ссылок ───────────────────────────────── */

const previewCache = new Map()

function youtubeId (url) {
  const m = /(?:youtube\.com\/(?:watch\?v=|shorts\/|embed\/)|youtu\.be\/)([\w-]{6,})/i.exec(url)
  return m ? m[1] : null
}

async function resolvePreview (url) {
  if (!url) return null
  if (previewCache.has(url)) return previewCache.get(url)
  let image = null
  const yt = youtubeId(url)
  if (yt) image = `https://img.youtube.com/vi/${yt}/hqdefault.jpg`
  if (!image) {
    try {
      const api = `https://api.microlink.io/?url=${encodeURIComponent(url)}&data.image.url`
      const res = await fetch(api, { signal: AbortSignal.timeout(3500) })
      const json = await res.json()
      image = json?.data?.image?.url || null
    } catch { image = null }
  }
  previewCache.set(url, image)
  return image
}

async function hydratePreviews () {
  const links = state.links.filter(l => l.type === 'featured' && !l.preview)
  for (const link of links) {
    const image = await resolvePreview(link.url)
    if (image) { link.preview = image; paintPage() }
  }
}

/* ── автосохранение ──────────────────────────────────────── */

let saveTimer = null
function touch () {
  state.ui.save = 'saving'
  paintSave()
  clearTimeout(saveTimer)
  saveTimer = setTimeout(() => { state.ui.save = 'saved'; paintSave() }, 800)
}
function paintSave () {
  const el = $('.save-state')
  if (!el) return
  el.dataset.state = state.ui.save
  el.textContent = state.ui.save === 'saving' ? 'Сохраняем…' : 'Сохранено'
}

let toastTimer
function toast (text) {
  const el = $('#toast'); if (!el) return
  el.textContent = text
  el.dataset.show = 'true'
  clearTimeout(toastTimer)
  toastTimer = setTimeout(() => { el.dataset.show = 'false' }, 2000)
}

/* ── FLIP ────────────────────────────────────────────────── */

function withFlip (mutate) {
  const first = new Map()
  document.querySelectorAll('[data-flip]').forEach(el => first.set(el.dataset.flip, el.getBoundingClientRect()))
  mutate()
  requestAnimationFrame(() => {
    document.querySelectorAll('[data-flip]').forEach(el => {
      const before = first.get(el.dataset.flip); if (!before) return
      const after = el.getBoundingClientRect()
      const dx = before.left - after.left, dy = before.top - after.top
      if (Math.abs(dx) < 1 && Math.abs(dy) < 1) return
      el.animate([{ transform: `translate(${dx}px, ${dy}px)` }, { transform: 'none' }], { duration: 320, easing: 'cubic-bezier(0.34, 1.4, 0.5, 1)' })
    })
  })
}

/* ── страница ────────────────────────────────────────────── */

function featuredHTML (l) {
  const g = state.groups
  const img = l.preview
  return `<button class="featured-card ${img ? '' : 'featured-card--noimg'}" data-link="${l.id}" data-flip="${l.id}" style="--card-radius:${g.radius}px">
    ${img ? `<img class="featured-card__img" src="${img}" alt="" decoding="async" onerror="this.parentElement.classList.add('featured-card--noimg');this.remove()">` : ''}
    <span class="featured-card__body">
      <span class="featured-card__title">${esc(l.label)}</span>
      <span class="featured-card__meta">${esc(hostOf(l.url) || l.url)}</span>
    </span>
  </button>`
}

function pageHTML () {
  const p = state.profile
  const g = state.groups
  const featured = slot('featured')
  const accents = slot('accent')
  const tiles = slot('tile')
  const list = slot('list')
  const contacts = state.contacts.filter(c => c.visible)
  const sel = state.ui.selection
  const font = FONTS[g.font] || FONTS.manrope

  const zone = (type, label) =>
    `class="zone" data-zone="${type}" data-label="${label}" data-selected="${sel.type === type || (sel.type === 'link' && type === 'link-' + sel.id)}"`

  return `<div class="page" id="page" style="--profile-font:${font.family};--align:${g.align};--card-radius:${g.radius}px">
    <div class="page__inner">

      <div ${zone('avatar', 'Аватар')} style="margin-inline:${-Math.max(0, Math.round((p.avatar.size - innerWidth()) / 2))}px">
        <div class="avatar-wrap" data-avatar>
          <div class="avatar" style="--avatar-size:${p.avatar.size}px;--avatar-radius:${p.avatar.radius}%;--photo:url('${PHOTO}');--pan-x:${p.avatar.panX}%;--pan-y:${p.avatar.panY}%">
            <span class="avatar__photo"></span>
            <span class="avatar__letter">${esc((p.name || 'M').charAt(0))}</span>
          </div>
        </div>
      </div>

      <div ${zone('profile', 'Имя и текст')} style="width:100%">
        <div class="identity">
          <h1>${esc(p.name || 'Ваше имя')}</h1>
          <span class="identity__handle">${ICON.link}<span>mylinks.bar/${esc(p.handle)}</span></span>
          ${p.bio ? `<p class="identity__bio">${esc(p.bio)}</p>` : ''}
        </div>
      </div>

      ${contacts.length ? `<div ${zone('contacts', 'Контакты')}>
        <div class="contacts">${contacts.map(c => `<span class="contact-item"><b>${esc(c.label)}</b>${esc(c.value)}</span>`).join('')}</div>
      </div>` : ''}

      ${accents.length ? `<div ${zone('accents', 'Акценты')} style="width:100%">
        <div class="accents">${accents.map(l => `<button class="accent" data-link="${l.id}" data-flip="${l.id}" aria-label="${esc(l.label)}">${linkIcon(l, 21)}</button>`).join('')}</div>
      </div>` : ''}

      ${featured.length ? `<div style="width:100%;display:grid;gap:12px">
        ${featured.map(l => `<div ${zone('link-' + l.id, 'Крупная ссылка')}>${featuredHTML(l)}</div>`).join('')}
      </div>` : ''}

      ${tiles.length ? `<div ${zone('tiles', 'Плитки')} style="width:100%">
        <div class="tiles" style="--tile-cols:${g.tileCols}">
          ${tiles.map(l => `<button class="tile" data-link="${l.id}" data-flip="${l.id}">
            <span class="tile__icon">${linkIcon(l, 16)}</span>
            <span class="tile__label">${esc(l.label)}</span>
          </button>`).join('')}
        </div>
      </div>` : ''}

      ${list.length ? `<div ${zone('list', 'Строки')} style="width:100%">
        <div class="list">
          ${list.map(l => `<button class="row" data-link="${l.id}" data-flip="${l.id}">
            <span class="row__icon">${linkIcon(l, 17)}</span>
            <span class="row__label">${esc(l.label)}</span>
            <span class="row__chev">${ICON.chev}</span>
          </button>`).join('')}
        </div>
      </div>` : ''}

      <div class="page__footer"><span class="page__mark">${BRAND()}<span>mylinks.bar</span></span></div>
    </div>
  </div>`
}

/* ── оболочка ────────────────────────────────────────────── */

function shellHTML () {
  const t = titleFor()
  return `
  <header class="topbar">
    <span class="brand">${BRAND()}<span class="brand__word">mylinks<span>.bar</span></span></span>
    <span class="topbar__path">/ ${esc(state.profile.handle)}</span>
    <span class="topbar__spacer"></span>
    <span class="save-state" data-state="${state.ui.save}">Сохранено</span>
    <div class="viewswitch" role="group" aria-label="Размер превью">
      <button data-view="phone" aria-pressed="${state.ui.view === 'phone'}">${ICON.phone} Телефон</button>
      <button data-view="desktop" aria-pressed="${state.ui.view === 'desktop'}">${ICON.monitor} Десктоп</button>
    </div>
    <button class="btn btn--ghost" data-act="share">${ICON.share} Поделиться</button>
  </header>

  <nav class="rail" aria-label="Разделы">
    <button aria-current="true" title="Редактор">${ICON.link}</button>
    <button data-act="select" data-zone="links" title="Ссылки">${ICON.grid}</button>
    <button data-act="select" data-zone="text" title="Текст и цвет">${ICON.text}</button>
  </nav>

  <main class="canvas">
    <div class="stage"><div class="sheet-mount" data-view="${state.ui.view}">${pageHTML()}</div></div>
  </main>

  <aside class="inspector" aria-label="Настройки">
    <div class="inspector__head">
      <div class="inspector__title">${t.title}</div>
      <div class="inspector__sub">${t.sub}</div>
    </div>
    <div class="inspector__body" id="panel">${panelHTML()}</div>
  </aside>

  <div class="tabbar">
    <button aria-current="true" data-act="focus">${ICON.phone}<span>Холст</span></button>
    <button data-act="open-sheet">${ICON.grid}<span>Настройки</span></button>
    <button data-act="share">${ICON.share}<span>Поделиться</span></button>
  </div>

  <div class="sheet" id="sheet" data-open="${state.ui.sheet}" role="dialog" aria-modal="true">
    <div class="sheet__grip"></div>
    <div class="sheet__head">
      <div class="sheet__mini">${miniPreview()}</div>
      <div style="flex:1;min-width:0">
        <div class="inspector__title">${t.title}</div>
        <div class="inspector__sub">${t.sub}</div>
      </div>
      <button class="btn btn--sm btn--ghost" data-act="close-sheet">Готово</button>
    </div>
    <div class="sheet__body" id="sheet-panel">${panelHTML(true)}</div>
  </div>

  <div class="toast" id="toast" role="status" aria-live="polite"></div>`
}

function miniPreview () {
  const s = state.ui.selection
  if (s.type === 'avatar') {
    return `<div class="avatar" style="--avatar-size:24px;--avatar-radius:${state.profile.avatar.radius}%">${''}</div>`
  }
  if (s.type === 'link' && s.id) {
    const l = byId(s.id)
    return `<span style="display:grid;place-items:center;color:var(--ink-2)">${linkIcon(l, 16)}</span>`
  }
  return `<span style="display:grid;place-items:center;color:var(--ink-2)">${ICON.grid}</span>`
}

/* ── панели ──────────────────────────────────────────────── */

function titleFor () {
  const s = state.ui.selection
  if (s.type === 'avatar') return { title: 'Аватар', sub: 'Форма, размер и кадр' }
  if (s.type === 'links') return { title: 'Ссылки', sub: 'Порядок, тип и состав' }
  if (s.type === 'link' && s.id) return { title: byId(s.id)?.label || 'Ссылка', sub: 'Подпись, адрес и тип' }
  if (s.type === 'text') return { title: 'Текст и цвет', sub: 'Общий стиль страницы' }
  return { title: 'Профиль', sub: 'Имя, адрес и описание' }
}

function panelHTML (mobile = false) {
  const s = state.ui.selection
  if (s.type === 'avatar') return avatarPanel()
  if (s.type === 'links') return linksPanel(mobile)
  if (s.type === 'link') return linkPanel(s.id, mobile)
  if (s.type === 'text') return textPanel()
  return profilePanel(mobile)
}

function profilePanel (mobile = false) {
  const p = state.profile
  return `
    <div class="field"><label>Имя</label><input class="input" data-bind="name" value="${esc(p.name)}" maxlength="30"></div>
    <div class="field"><label>Адрес</label><input class="input" data-bind="handle" value="${esc(p.handle)}" maxlength="30" spellcheck="false"></div>
    <div class="field"><label>О себе</label><textarea class="textarea" data-bind="bio" maxlength="160" rows="2">${esc(p.bio)}</textarea></div>
    ${mobile ? '' : `<button class="btn" data-act="select" data-zone="text">Текст и цвет</button>`}
  `
}

function avatarPanel () {
  const a = state.profile.avatar
  const max = maxAvatar()
  return `
    <div class="field">
      <label>Форма</label>
      <div class="slider">
        <input type="range" min="0" max="50" step="1" value="${a.radius}" data-bind="avatar.radius">
        <div class="slider__row"><span>прямые</span><span>${a.radius === 50 ? 'круг' : a.radius + '%'}</span><span>круг</span></div>
      </div>
    </div>
    <div class="field">
      <label>Размер</label>
      <div class="slider">
        <input type="range" min="64" max="${max}" step="1" value="${a.size}" data-bind="avatar.size">
        <div class="slider__row"><span>64</span><span>${a.size} px</span><span>${max}</span></div>
      </div>
    </div>
    <div class="hint">${ICON.info}<span>На холсте: колесо мыши или щипок — размер, перетаскивание — кадр внутри.</span></div>
  `
}

function innerWidth () {
  const inner = document.querySelector('.page__inner')
  return inner ? inner.clientWidth : 344
}

function maxAvatar () {
  const page = document.querySelector('.page')
  return Math.max(120, Math.min(480, Math.round(page ? page.clientWidth : 400)))
}

function linksPanel (mobile) {
  return `
    <div class="item-list">
      ${state.links.map(l => `<div class="item" data-flip="${l.id}" data-row="${l.id}">
        <span class="item__handle" data-drag="${l.id}">${ICON.grip}</span>
        <span class="item__icon">${linkIcon(l, 16)}</span>
        <button class="item__text" data-select="${l.id}" style="border:0;background:none;padding:0;color:inherit;text-align:left">
          <span class="item__label">${esc(l.label)}</span>
          <span class="item__sub">${typeLabel(l.type)}</span>
        </button>
      </div>`).join('')}
    </div>
    ${mobile ? '' : `<button class="btn" data-act="add">${ICON.plus} Добавить ссылку</button>`}
  `
}

function linkPanel (id, mobile) {
  const l = byId(id)
  if (!l) return profilePanel()
  const isFeatured = l.type === 'featured'
  return `
    <div class="field"><label>Подпись</label><input class="input" data-bind="link.label.${id}" value="${esc(l.label)}"></div>
    <div class="field"><label>Адрес</label><input class="input" data-bind="link.url.${id}" value="${esc(l.url)}" spellcheck="false"></div>
    <div class="field"><label>Тип</label>
      <div class="segmented">
        ${[['featured', 'Крупная'], ['tile', 'Плитка'], ['list', 'Строка'], ['accent', 'Акцент']].map(([t, n]) =>
          `<button data-act="type" data-id="${id}" data-type="${t}" aria-pressed="${l.type === t}">${n}</button>`).join('')}
      </div>
    </div>
    ${isFeatured ? `<div class="field"><label>Превью</label>
      <div class="preview-thumb">${l.preview ? `<img src="${l.preview}" alt="">` : 'нет картинки'}</div>
      <button class="btn" data-act="refresh-preview" data-id="${id}">Найти превью</button>
    </div>` : ''}
    ${mobile ? '' : `<div class="hint">${ICON.info}<span>Иконка подбирается по домену автоматически.</span></div>`}
    <button class="btn btn--danger" data-act="delete" data-id="${id}">${ICON.trash} Удалить</button>
  `
}

function textPanel () {
  const g = state.groups
  return `
    <div class="field"><label>Шрифт</label>
      <div class="segmented segmented--grid">
        ${Object.entries(FONTS).map(([k, f]) => `<button data-act="font" data-font="${k}" aria-pressed="${g.font === k}" style="font-family:${f.family}">${f.label}</button>`).join('')}
      </div>
    </div>
    <div class="field"><label>Выравнивание текста</label>
      <div class="segmented">
        <button data-act="align" data-align="center" aria-pressed="${g.align === 'center'}">По центру</button>
        <button data-act="align" data-align="left" aria-pressed="${g.align === 'left'}">По левому краю</button>
      </div>
    </div>
    <div class="field"><label>Скругление карточек</label>
      <div class="slider">
        <input type="range" min="2" max="30" step="1" value="${g.radius}" data-bind="groups.radius">
        <div class="slider__row"><span>2</span><span>${g.radius} px</span><span>30</span></div>
      </div>
    </div>
    <div class="hint">${ICON.info}<span>Стили применяются ко всем карточкам сразу.</span></div>
  `
}

const typeLabel = t => t === 'featured' ? 'крупная ссылка' : t === 'accent' ? 'акцент' : t === 'tile' ? 'плитка' : 'строка'

/* ── рендер ──────────────────────────────────────────────── */

function render () {
  const page = $('#page')
  const scroll = page ? page.scrollTop : 0
  document.querySelector('#app').innerHTML = shellHTML()
  paintSave()
  const next = $('#page')
  if (next) next.scrollTop = scroll
  if (isMobile() && state.ui.sheet) { const sh = $('#sheet'); if (sh) sh.dataset.open = 'true' }
  hydratePreviews()
}

function paintPage () {
  const host = $('#page'); if (!host) return
  const scroll = host.scrollTop
  host.outerHTML = pageHTML()
  const next = $('#page'); if (next) next.scrollTop = scroll
  hydratePreviews()
}

function paintPanel () {
  const p1 = $('#panel'); if (p1) p1.innerHTML = panelHTML()
  const p2 = $('#sheet-panel'); if (p2) p2.innerHTML = panelHTML(true)
  const mini = $('.sheet__mini'); if (mini) mini.innerHTML = miniPreview()
}

function applyBind (path, value) {
  if (path === 'name' || path === 'handle' || path === 'bio') state.profile[path] = value
  else if (path === 'avatar.radius') state.profile.avatar.radius = Number(value)
  else if (path === 'avatar.size') state.profile.avatar.size = Number(value)
  else if (path === 'groups.radius') state.groups.radius = Number(value)
  else if (path.startsWith('link.label.')) { const l = byId(path.slice(11)); if (l) l.label = value }
  else if (path.startsWith('link.url.')) {
    const l = byId(path.slice(9))
    if (l) { l.url = value; l.icon = iconForUrl(value); l.preview = null }
  }
}

function select (type, id) {
  state.ui.selection = { type, id }
  if (isMobile()) state.ui.sheet = true
  render()
  if (isMobile()) requestAnimationFrame(() => { keepVisible(); const sh = $('#sheet'); if (sh) sh.dataset.open = 'true' })
}

function keepVisible () {
  const zone = document.querySelector('.zone[data-selected="true"]')
  const page = $('#page')
  if (!zone || !page) return
  const limit = window.innerHeight * (1 - 0.42) - 20
  const rect = zone.getBoundingClientRect()
  if (rect.bottom > limit) page.scrollBy({ top: rect.bottom - limit, behavior: 'smooth' })
  else if (rect.top < 70) page.scrollBy({ top: rect.top - 70, behavior: 'smooth' })
}

/* ── события ─────────────────────────────────────────────── */

/* Панель не перерисовывается на каждый символ: иначе поле теряет фокус.
   Холст обновляется сразу, элементы списка — точечно, превью — с задержкой. */
let previewTimer = null

document.addEventListener('input', e => {
  const el = e.target
  if (el.tagName === 'TEXTAREA') { el.style.height = 'auto'; el.style.height = el.scrollHeight + 'px' }
  if (!el.dataset.bind) return
  applyBind(el.dataset.bind, el.value)
  touch()

  const m = /^link\.(label|url)\.(.+)$/.exec(el.dataset.bind)
  if (m) {
    const [, field, id] = m
    paintPage()
    const row = document.querySelector(`[data-row="${id}"]`)
    if (row) {
      if (field === 'label') {
        const label = row.querySelector('.item__label')
        if (label) label.textContent = el.value || 'Без подписи'
      } else {
        const icon = row.querySelector('.item__icon')
        const link = byId(id)
        if (icon && link) icon.innerHTML = linkIcon(link, 16)
        const current = byId(id)
        if (current && current.type === 'featured') {
          clearTimeout(previewTimer)
          previewTimer = setTimeout(async () => {
            const image = await resolvePreview(current.url)
            if (image) current.preview = image
            const thumb = document.querySelector('.preview-thumb')
            if (thumb) thumb.innerHTML = image ? `<img src="${image}" alt="">` : 'нет картинки'
            paintPage()
          }, 900)
        }
      }
    }
  } else {
    paintPage()
  }

  if (el.type === 'range') {
    const pct = ((el.value - el.min) / (el.max - el.min)) * 100
    el.style.setProperty('--fill', pct + '%')
  }
})

document.addEventListener('click', e => {
  const actEl = e.target.closest('[data-act]')
  const zone = e.target.closest('[data-zone]')
  const linkEl = e.target.closest('[data-link]')
  const selEl = e.target.closest('[data-select]')
  const act = actEl?.dataset.act

  if (act === 'share') { navigator.clipboard?.writeText(`https://mylinks.bar/${state.profile.handle}`); toast('Ссылка скопирована'); return }
  if (act === 'open-sheet') { state.ui.sheet = true; const sh = $('#sheet'); if (sh) sh.dataset.open = 'true'; keepVisible(); return }
  if (act === 'close-sheet') { state.ui.sheet = false; const sh = $('#sheet'); if (sh) sh.dataset.open = 'false'; return }
  if (act === 'focus') { window.scrollTo({ top: 0, behavior: 'smooth' }); return }
  if (act === 'select') { select(actEl.dataset.zone); return }
  if (act === 'font') { state.groups.font = actEl.dataset.font; touch(); render(); return }
  if (act === 'align') { state.groups.align = actEl.dataset.align; touch(); render(); return }
  if (act === 'type') {
    const l = byId(actEl.dataset.id)
    if (l) withFlip(() => { l.type = actEl.dataset.type; if (l.type !== 'featured') l.preview = null; touch(); render() })
    return
  }
  if (act === 'refresh-preview') {
    const l = byId(actEl.dataset.id)
    if (l) { l.preview = null; resolvePreview(l.url).then(img => { if (img) { l.preview = img; paintPage(); paintPanel() } else toast('Превью не нашлось') }) }
    return
  }
  if (act === 'delete') { state.links = state.links.filter(l => l.id !== actEl.dataset.id); state.ui.selection = { type: 'links' }; touch(); render(); toast('Ссылка удалена'); return }
  if (act === 'add') { state.links.push({ id: nextId(), type: 'tile', icon: 'link', label: 'Новая ссылка', url: 'https://example.com' }); touch(); render(); toast('Ссылка добавлена'); return }

  if (selEl) { select('link', selEl.dataset.select); return }
  if (linkEl) { select('link', linkEl.dataset.link); return }
  if (zone) {
    const z = zone.dataset.zone
    if (z.startsWith('link-')) return select('link', z.slice(5))
    if (z === 'tiles' || z === 'list' || z === 'accents') return select('links')
    return select(z)
  }
})

/* аватар: колесо, щипок, кадр */
const av = { pointers: new Map(), startSize: 0, startDist: 0, pan: null }

document.addEventListener('wheel', e => {
  const wrap = e.target.closest('[data-avatar]'); if (!wrap) return
  e.preventDefault()
  const a = state.profile.avatar
  const max = maxAvatar()
  const next = Math.max(64, Math.min(max, a.size - e.deltaY * 0.15))
  if (Math.round(next) === Math.round(a.size)) return
  a.size = Math.round(next)
  touch()
  const el = wrap.querySelector('.avatar'); if (el) el.style.setProperty('--avatar-size', a.size + 'px')
  const slider = document.querySelector('[data-bind="avatar.size"]')
  if (slider) { slider.value = a.size; slider.dispatchEvent(new Event('input', { bubbles: true })) }
}, { passive: false })

document.addEventListener('pointerdown', e => {
  const wrap = e.target.closest('[data-avatar]'); if (!wrap) return
  wrap.setPointerCapture?.(e.pointerId)
  av.pointers.set(e.pointerId, { x: e.clientX, y: e.clientY })
  if (av.pointers.size === 2) {
    const [a, b] = [...av.pointers.values()]
    av.startDist = Math.hypot(a.x - b.x, a.y - b.y)
    av.startSize = state.profile.avatar.size
  } else if (av.pointers.size === 1) {
    av.pan = { x: e.clientX, y: e.clientY, panX: state.profile.avatar.panX, panY: state.profile.avatar.panY }
  }
})

document.addEventListener('pointermove', e => {
  if (!av.pointers.has(e.pointerId)) return
  av.pointers.set(e.pointerId, { x: e.clientX, y: e.clientY })
  const a = state.profile.avatar
  if (av.pointers.size === 2 && av.startDist) {
    const [p1, p2] = [...av.pointers.values()]
    const dist = Math.hypot(p1.x - p2.x, p1.y - p2.y)
    a.size = Math.round(Math.max(64, Math.min(maxAvatar(), av.startSize * (dist / av.startDist))))
  } else if (av.pan) {
    a.panX = Math.max(0, Math.min(100, av.pan.panX - (e.clientX - av.pan.x) * 0.25))
    a.panY = Math.max(0, Math.min(100, av.pan.panY - (e.clientY - av.pan.y) * 0.25))
  } else return
  touch()
  const el = document.querySelector('[data-avatar] .avatar')
  if (el) {
    el.style.setProperty('--avatar-size', a.size + 'px')
    el.style.setProperty('--pan-x', a.panX + '%')
    el.style.setProperty('--pan-y', a.panY + '%')
  }
})

document.addEventListener('pointerup', e => {
  av.pointers.delete(e.pointerId)
  if (!av.pointers.size) { av.pan = null; av.startDist = 0 }
})

/* перетаскивание в списке */
let dragId = null
document.addEventListener('pointerdown', e => {
  const h = e.target.closest('[data-drag]'); if (!h) return
  dragId = h.dataset.drag
  h.setPointerCapture?.(e.pointerId)
  e.preventDefault()
})
document.addEventListener('pointermove', e => {
  if (!dragId) return
  const rows = [...document.querySelectorAll('[data-row]')]
  const over = rows.find(r => { const b = r.getBoundingClientRect(); return e.clientY >= b.top && e.clientY <= b.bottom })
  if (!over || over.dataset.row === dragId) return
  withFlip(() => {
    const from = state.links.findIndex(l => l.id === dragId)
    const to = state.links.findIndex(l => l.id === over.dataset.row)
    if (from < 0 || to < 0) return
    const [item] = state.links.splice(from, 1)
    state.links.splice(to, 0, item)
    touch(); paintPage(); paintPanel()
  })
})
document.addEventListener('pointerup', () => { dragId = null })

/* запуск */
document.querySelector('#app').innerHTML = shellHTML()
paintSave()
hydratePreviews()
