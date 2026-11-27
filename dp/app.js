/* dp.mylinks.bar — прототип редактора ссылок.
   Никаких фреймворков и сборки: состояние → рендер → события.
   Превью — это холст: всё, что видно, выбирается и правится на месте. */

const MANIFEST = window.ICON_MANIFEST || []

/* ── иконки интерфейса ───────────────────────────────────── */

const svg = (d, extra = '') =>
  `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" ${extra}>${d}</svg>`

const ICON = {
  logo: `<svg viewBox="0 0 24 24" fill="currentColor"><rect x="2" y="4" width="20" height="2.6" rx="1.3"/><rect x="2" y="9" width="14" height="2.6" rx="1.3"/><rect x="2" y="14" width="18" height="2.6" rx="1.3"/><rect x="2" y="19" width="10" height="2.6" rx="1.3"/></svg>`,
  link: svg('<path d="M10 13a5 5 0 0 0 7 0l2-2a5 5 0 0 0-7-7l-1 1"/><path d="M14 11a5 5 0 0 0-7 0l-2 2a5 5 0 0 0 7 7l1-1"/>'),
  contact: svg('<path d="M16 21v-2a4 4 0 0 0-4-4H7a4 4 0 0 0-4 4v2"/><circle cx="9.5" cy="7" r="4"/><path d="M19 8v6M22 11h-6"/>'),
  palette: svg('<circle cx="12" cy="12" r="9"/><circle cx="9" cy="10" r="1.2" fill="currentColor"/><circle cx="15" cy="10" r="1.2" fill="currentColor"/><circle cx="12" cy="15" r="1.2" fill="currentColor"/>'),
  sparkle: svg('<path d="M12 3l1.9 5.1L19 10l-5.1 1.9L12 17l-1.9-5.1L5 10l5.1-1.9z"/><path d="M19 16l.9 2.1L22 19l-2.1.9L19 22l-.9-2.1L16 19l2.1-.9z"/>'),
  eye: svg('<path d="M2 12s3.6-7 10-7 10 7 10 7-3.6 7-10 7-10-7-10-7Z"/><circle cx="12" cy="12" r="3"/>'),
  phone: svg('<rect x="7" y="2" width="10" height="20" rx="2.5"/><path d="M11 19h2"/>'),
  monitor: svg('<rect x="2" y="4" width="20" height="13" rx="2"/><path d="M8 21h8M12 17v4"/>'),
  share: svg('<path d="M4 12v7a1 1 0 0 0 1 1h14a1 1 0 0 0 1-1v-7"/><path d="M12 16V3M8 7l4-4 4 4"/>'),
  plus: svg('<path d="M12 5v14M5 12h14"/>'),
  chev: svg('<path d="M9 6l6 6-6 6"/>'),
  grip: `<svg viewBox="0 0 24 24" fill="currentColor"><circle cx="9" cy="7" r="1.4"/><circle cx="15" cy="7" r="1.4"/><circle cx="9" cy="12" r="1.4"/><circle cx="15" cy="12" r="1.4"/><circle cx="9" cy="17" r="1.4"/><circle cx="15" cy="17" r="1.4"/></svg>`,
  trash: svg('<path d="M4 7h16M9 7V5h6v2M6 7l1 13h10l1-13"/>'),
  search: svg('<circle cx="11" cy="11" r="7"/><path d="M20 20l-3.5-3.5"/>'),
  x: svg('<path d="M6 6l12 12M18 6L6 18"/>'),
  check: svg('<path d="M4 12l5 5L20 6"/>'),
  info: svg('<circle cx="12" cy="12" r="9"/><path d="M12 11v5M12 8h.01"/>'),
  alert: svg('<path d="M12 4l9 16H3z"/><path d="M12 10v4M12 17h.01"/>'),
  image: svg('<rect x="3" y="4" width="18" height="16" rx="2"/><circle cx="9" cy="10" r="2"/><path d="M4 18l5-4 4 3 3-2 4 3"/>'),
  user: svg('<circle cx="12" cy="8" r="4"/><path d="M4 21v-1a6 6 0 0 1 6-6h4a6 6 0 0 1 6 6v1"/>'),
  wand: svg('<path d="M4 20l9-9M14 4l1 3 3 1-3 1-1 3-1-3-3-1 3-1z"/><path d="M19 12l.7 2.1L22 15l-2.3.9L19 18l-.7-2.1L16 15l2.3-.9z"/>')
}

/* ── данные демо-профиля ─────────────────────────────────── */

const BACKGROUNDS = {
  night:    { label: 'Ночь',     bg: '#0b0e14', glow: 'rgba(76,158,240,.16)' },
  graphite: { label: 'Графит',   bg: '#101216', glow: 'rgba(255,255,255,.06)' },
  warm:     { label: 'Тепло',    bg: '#12100d', glow: 'rgba(226,168,104,.16)' },
  mint:     { label: 'Мята',     bg: '#08120f', glow: 'rgba(96,214,168,.14)' }
}

let uid = 0
const nextId = () => `l${++uid}`

const state = {
  profile: {
    name: 'Михаил Сергеевич',
    handle: 'mister',
    bio: 'Creator. Собираю ссылки, которые не стыдно показать.',
    avatar: { shape: 'squircle', size: 96 },
    background: 'night',
    published: true
  },
  contacts: [
    { id: 'c1', kind: 'phone', label: 'Рабочий', value: '+7 800 300-86-68', visible: true },
    { id: 'c2', kind: 'phone', label: 'Личный', value: '+7 800 300-86-68', visible: true },
    { id: 'c3', kind: 'pin', label: 'Адрес офиса', value: 'Москва, Большая Очаковская, 47А', visible: true }
  ],
  links: [
    { id: nextId(), slot: 'accent', icon: 'youtube',   label: 'YouTube',   url: 'https://youtube.com/@mister' },
    { id: nextId(), slot: 'accent', icon: 'telegram',  label: 'Telegram',  url: 'https://t.me/Mister' },
    { id: nextId(), slot: 'accent', icon: 'instagram', label: 'Instagram', url: 'https://instagram.com/mister' },
    { id: nextId(), slot: 'accent', icon: 'onlyfans',  label: 'OnlyFans',  url: 'https://onlyfans.com/mister' },
    { id: nextId(), slot: 'tile',   icon: 'vk',        label: 'VK',        url: 'https://vk.com/mister' },
    { id: nextId(), slot: 'tile',   icon: 'tiktok',    label: 'TikTok',    url: 'https://tiktok.com/@mister' },
    { id: nextId(), slot: 'tile',   icon: 'boosty',    label: 'Boosty',    url: 'https://boosty.to/mister' },
    { id: nextId(), slot: 'tile',   icon: 'dzen',      label: 'Дзен',      url: 'https://dzen.ru/mister' },
    { id: nextId(), slot: 'list',   icon: 'none',      label: 'Сайт проекта', url: 'https://mylinks.bar' },
    { id: nextId(), slot: 'list',   icon: 'ozon',      label: 'Ozon',      url: 'https://ozon.ru' }
  ],
  ui: {
    view: 'phone',
    selection: { type: 'profile' },
    tilesCols: 2,
    published: true,
    dirty: false,
    sheet: false,
    modal: null,
    wizard: null
  }
}

/* ── иконки платформ ─────────────────────────────────────── */

function hostOf (url) {
  try {
    const raw = /^[a-z][a-z\d+.-]*:/i.test(url) ? url : `https://${url}`
    return new URL(raw).hostname.toLowerCase().replace(/^www\./, '')
  } catch { return '' }
}

function findBrand (url) {
  const host = hostOf(url)
  if (!host) return null
  return MANIFEST.find(entry => entry.domains.some(d => host === d || host.endsWith('.' + d))) || null
}

function brandByName (name) {
  return MANIFEST.find(entry => entry.name === name) || null
}

function hashColor (text) {
  let h = 0
  for (const ch of text) h = (h * 31 + ch.charCodeAt(0)) % 360
  return `hsl(${h} 62% 42%)`
}

function brandColor (entry, fallbackText) {
  if (entry && entry.color) return entry.color
  return hashColor(entry ? entry.name : fallbackText)
}

/* Контурные иконки площадок: рисуем сами, чтобы ряд под аватаром был
   монолитным по весу и не превращался в цветные плашки. */
const LINE_ICONS = {
  youtube: '<rect x="2.5" y="6" width="19" height="12" rx="3.5"/><path d="M10.5 9.8l4.6 2.2-4.6 2.2z"/>',
  telegram: '<path d="M21 4.2L3 11l5.2 1.9L10.2 19l3-4.3 4.2 2.9z"/><path d="M8.2 12.9L21 4.2"/>',
  instagram: '<rect x="3.4" y="3.4" width="17.2" height="17.2" rx="5"/><circle cx="12" cy="12" r="4"/><path d="M17 7.1h.01"/>',
  tiktok: '<path d="M14.6 4v9.6a3.5 3.5 0 1 1-3.3-3.5"/><path d="M14.6 4c.3 2.3 1.8 3.8 4.3 4"/>',
  vk: '<path d="M4.6 8.2l3.7 7.9 3.5-7.9"/><path d="M14.6 8.2v7.9"/><path d="M14.6 12.2l3.9-4"/><path d="M14.6 12.2l4 3.9"/>',
  whatsapp: '<path d="M20.2 11.9a8.2 8.2 0 0 1-12.1 7.2L4 20.2l1.2-4a8.2 8.2 0 1 1 15-4.3z"/><path d="M9.2 9.4c.5 2 2 3.5 4 4"/>',
  facebook: '<path d="M15 4h-2.2A3.8 3.8 0 0 0 9 7.8V10H6.8v3H9v7h3v-7h2.4l.6-3H12V8.2c0-.7.3-1.2 1-1.2h2z"/>',
  x: '<path d="M5 5l14 14"/><path d="M19 5L5 19"/>',
  email: '<circle cx="12" cy="12" r="3.6"/><path d="M15.6 12v1.4a2.6 2.6 0 0 0 5.2 0V12a8.8 8.8 0 1 0-3.4 7"/>',
  link: '<path d="M10.5 13.5a4.4 4.4 0 0 0 6.2 0l1.8-1.8a4.4 4.4 0 0 0-6.2-6.2l-1 1"/><path d="M13.5 10.5a4.4 4.4 0 0 0-6.2 0l-1.8 1.8a4.4 4.4 0 0 0 6.2 6.2l1-1"/>',
  onlyfans: '<circle cx="12" cy="12" r="8.2"/><path d="M9.6 15.6V8.4h4.6"/><path d="M9.6 12h3.6"/>',
  boosty: '<path d="M7.2 17.5V6.5h4.4a3.4 3.4 0 0 1 0 6.8H7.2"/><path d="M11.6 13.3a4.2 4.2 0 0 1 0 4.2"/>',
  dzen: '<path d="M12 3.6c0 4.6 4 8.4 8.4 8.4-4.4 0-8.4 3.8-8.4 8.4 0-4.6-4-8.4-8.4-8.4 4.4 0 8.4-3.8 8.4-8.4z"/>',
  ozon: '<circle cx="12" cy="12" r="8.2"/><circle cx="12" cy="12" r="3.2"/>'
}

function iconMarkup (link, size = 20) {
  const line = LINE_ICONS[link.icon]
  if (line) {
    return `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" style="width:${size}px;height:${size}px" aria-hidden="true">${line}</svg>`
  }
  const letter = (link.label || hostOf(link.url) || '?').trim().charAt(0).toUpperCase()
  return `<span class="monobadge" aria-hidden="true" style="width:${size + 4}px;height:${size + 4}px;font-size:${Math.round(size * 0.5)}px">${letter}</span>`
}

/* ── мелкие помощники ────────────────────────────────────── */

const esc = s => String(s ?? '').replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]))
const $ = sel => document.querySelector(sel)
const byId = id => state.links.find(l => l.id === id)
const slotLinks = slot => state.links.filter(l => l.slot === slot)
const accentLimit = 5

let toastTimer
function toast (text) {
  const el = $('#toast')
  el.textContent = text
  el.dataset.show = 'true'
  clearTimeout(toastTimer)
  toastTimer = setTimeout(() => { el.dataset.show = 'false' }, 2400)
}

function withFlip (mutate) {
  const first = new Map()
  document.querySelectorAll('[data-flip]').forEach(el => first.set(el.dataset.flip, el.getBoundingClientRect()))
  mutate()
  requestAnimationFrame(() => {
    document.querySelectorAll('[data-flip]').forEach(el => {
      const before = first.get(el.dataset.flip)
      if (!before) return
      const after = el.getBoundingClientRect()
      const dx = before.left - after.left
      const dy = before.top - after.top
      if (Math.abs(dx) > 1 || Math.abs(dy) > 1) {
        el.animate(
          [{ transform: `translate(${dx}px, ${dy}px)` }, { transform: 'none' }],
          { duration: 220, easing: 'cubic-bezier(.2,.8,.2,1)' }
        )
      }
    })
  })
}

/* ── страница (превью) ───────────────────────────────────── */

function avatarRadius (shape) {
  return shape === 'circle' ? '50%' : shape === 'squircle' ? '28%' : '8%'
}

function pageHTML ({ mini = false } = {}) {
  const p = state.profile
  const bg = BACKGROUNDS[p.background] || BACKGROUNDS.night
  const accents = slotLinks('accent').slice(0, accentLimit)
  const tiles = slotLinks('tile')
  const list = slotLinks('list')
  const contacts = state.contacts.filter(c => c.visible)
  const edit = !mini

  const zoneAttrs = (type, label) => edit
    ? `class="zone" data-zone="${type}" data-label="${label}" data-selected="${state.ui.selection.type === type}"`
    : `class="zone" data-selected="false" style="outline:none"`

  const avatarLetter = (p.name || 'M').trim().charAt(0).toUpperCase()

  const accentsHTML = accents.length
    ? `<div ${zoneAttrs('accents', 'Акцентные')} style="width:100%">
         <div class="accents">
           ${accents.map(link => `
             <button class="accent" data-link="${link.id}" data-flip="${link.id}" title="${esc(link.label)}" aria-label="${esc(link.label)}">
               ${iconMarkup(link, 21)}
             </button>`).join('')}
         </div>
       </div>`
    : ''

  const tilesHTML = tiles.length
    ? `<div ${zoneAttrs('tiles', 'Плитки')} style="width:100%">
         <div class="tiles" style="--tile-cols:${state.ui.tilesCols}">
           ${tiles.map(link => `
             <button class="tile" data-link="${link.id}" data-flip="${link.id}">
               <span class="tile__icon">${iconMarkup(link, 16)}</span>
               <span class="tile__text">
                 <span class="tile__label">${esc(link.label)}</span>
               </span>
             </button>`).join('')}
         </div>
       </div>`
    : ''

  const listHTML = list.length
    ? `<div ${zoneAttrs('list', 'Ссылки')} style="width:100%">
         <div class="list">
           ${list.map(link => `
             <button class="row" data-link="${link.id}" data-flip="${link.id}">
               <span class="row__icon">${iconMarkup(link, 20)}</span>
               <span class="row__label">${esc(link.label)}</span>
               <span class="row__chev">${ICON.chev}</span>
             </button>`).join('')}
         </div>
       </div>`
    : ''

  const contactsHTML = contacts.length
    ? `<div ${zoneAttrs('contacts', 'Контакты')}>
         <div class="contacts">
           ${contacts.map(c => `<span class="contact-item"><b>${esc(c.label)}</b>${esc(c.value)}</span>`).join('')}
         </div>
       </div>`
    : ''

  return `
    <div class="page" style="--page-bg:${bg.bg};--page-glow:${bg.glow}">
      <div class="page__inner">
        <div ${zoneAttrs('avatar', 'Аватар')} data-flip="avatar">
          <div class="avatar" style="--avatar-size:${p.avatar.size}px;--avatar-radius:${avatarRadius(p.avatar.shape)}">
            <span class="avatar__letter">${avatarLetter}</span>
          </div>
        </div>

        <div ${zoneAttrs('profile', 'Профиль')} style="width:100%">
          <div class="identity">
            <h1>${esc(p.name || 'Ваше имя')}</h1>
            <span class="identity__handle">${ICON.link}<span>mylinks.bar/${esc(p.handle || 'username')}</span></span>
            ${p.bio ? `<p class="identity__bio">${esc(p.bio)}</p>` : ''}
          </div>
        </div>

        ${contactsHTML}
        ${accentsHTML}
        ${tilesHTML}
        ${listHTML}

        <div class="page__footer">
          <span class="page__mark">${ICON.logo} mylinks.bar</span>
        </div>
      </div>
    </div>`
}

/* ── оболочка ────────────────────────────────────────────── */

function shellHTML () {
  const p = state.profile
  const sel = state.ui.selection
  const tab = sel.type === 'profile' || sel.type === 'avatar' ? 'editor' : 'editor'

  return `
    <header class="topbar">
      <span class="brand">${ICON.logo} mylinks.bar</span>
      <span class="topbar__path">/ ${esc(p.handle)} / редактор</span>
      <span class="topbar__spacer"></span>
      <span class="status" data-dirty="${state.ui.dirty}">${state.ui.dirty ? 'Не сохранено' : 'Все изменения сохранены'}</span>
      <div class="viewswitch" role="group" aria-label="Размер превью">
        <button data-view="phone" aria-pressed="${state.ui.view === 'phone'}">${ICON.phone} Телефон</button>
        <button data-view="desktop" aria-pressed="${state.ui.view === 'desktop'}">${ICON.monitor} Десктоп</button>
      </div>
      <button class="btn btn--ghost" data-act="share">${ICON.share} Ссылка</button>
      <button class="btn ${state.ui.published ? 'btn--primary' : ''}" data-act="publish">${state.ui.published ? 'Опубликовано' : 'Опубликовать'}</button>
    </header>

    <nav class="rail" aria-label="Разделы">
      <button data-tab="editor" aria-current="${tab === 'editor'}" title="Редактор">${ICON.link}</button>
      <button data-act="wizard" title="Мастер создания">${ICON.wand}</button>
      <button data-act="icons" title="Библиотека иконок">${ICON.image}</button>
      <span class="rail__spacer"></span>
      <span class="rail__user" title="mister">МС</span>
    </nav>

    <main class="canvas">
      <div class="stage">
        <div class="device" data-view="${state.ui.view}">
          <div class="device__notch"></div>
          <div class="device__screen" id="page-host">${pageHTML()}</div>
        </div>
      </div>
    </main>

    <aside class="inspector" aria-label="Настройки">
      <div class="inspector__head">
        <div>
          <div class="inspector__title">${inspectorTitle()}</div>
          <div class="inspector__sub">${inspectorSubtitle()}</div>
        </div>
      </div>
      <div class="inspector__body" id="inspector-body">${inspectorHTML()}</div>
    </aside>

    <div class="tabbar">
      <button aria-current="true" data-act="focus-canvas">${ICON.eye}<span>Превью</span></button>
      <button data-act="open-sheet">${ICON.palette}<span>Настройки</span></button>
      <button data-act="publish">${ICON.share}<span>${state.ui.published ? 'Опубликовано' : 'Опубликовать'}</span></button>
    </div>

    <div class="sheet" id="sheet" data-open="${state.ui.sheet}" role="dialog" aria-modal="true" aria-label="Настройки">
      <div class="sheet__grip"></div>
      <div class="sheet__head">
        <div class="inspector__title">${inspectorTitle()}</div>
        <button class="btn btn--sm btn--ghost" data-act="close-sheet">Готово</button>
      </div>
      <div class="inspector__body" id="sheet-body">${inspectorHTML()}</div>
    </div>

    ${state.ui.modal === 'icons' ? iconsModalHTML() : ''}
    ${state.ui.wizard !== null ? wizardHTML() : ''}
  `
}

/* ── инспектор ───────────────────────────────────────────── */

function inspectorTitle () {
  const s = state.ui.selection
  if (s.type === 'link') {
    const link = byId(s.id)
    return link ? link.label : 'Ссылка'
  }
  return {
    profile: 'Профиль',
    avatar: 'Аватар',
    contacts: 'Контакты',
    accents: 'Акцентные кнопки',
    tiles: 'Плитки',
    list: 'Список ссылок',
    add: 'Новая ссылка'
  }[s.type] || 'Профиль'
}

function inspectorSubtitle () {
  const s = state.ui.selection
  return {
    profile: 'Имя, адрес страницы и описание',
    avatar: 'Форма и размер',
    contacts: 'Телефоны, адреса, почта',
    accents: `До ${accentLimit} штук — самые важные`,
    tiles: 'Сетка для остальных ссылок',
    list: 'Обычные строки',
    add: 'Вставьте адрес — иконка подтянется сама',
    link: 'Что и как показывать'
  }[s.type] || ''
}

function inspectorHTML () {
  const s = state.ui.selection
  if (s.type === 'avatar') return avatarPanel()
  if (s.type === 'contacts') return contactsPanel()
  if (s.type === 'accents') return slotPanel('accent')
  if (s.type === 'tiles') return tilesPanel()
  if (s.type === 'list') return slotPanel('list')
  if (s.type === 'link') return linkPanel(s.id)
  if (s.type === 'add') return addPanel()
  return profilePanel()
}

function profilePanel () {
  const p = state.profile
  return `
    <div class="field">
      <label for="f-name">Отображаемое имя</label>
      <input class="input" id="f-name" data-bind="profile.name" value="${esc(p.name)}" maxlength="30">
    </div>
    <div class="field">
      <label for="f-handle">Адрес страницы</label>
      <input class="input" id="f-handle" data-bind="profile.handle" value="${esc(p.handle)}" maxlength="30" spellcheck="false">
      <div class="hint">${ICON.check}<span>mylinks.bar/${esc(p.handle)} свободен</span></div>
    </div>
    <div class="field">
      <label for="f-bio">О себе</label>
      <textarea class="textarea" id="f-bio" data-bind="profile.bio" maxlength="160">${esc(p.bio)}</textarea>
    </div>
    <div class="field">
      <label>Фон страницы</label>
      <div class="swatches">
        ${Object.entries(BACKGROUNDS).map(([key, v]) => `
          <button class="swatch" data-act="bg" data-key="${key}" aria-pressed="${p.background === key}"
            style="background:${v.bg}" title="${v.label}"></button>`).join('')}
      </div>
    </div>
    <div class="section-title">Быстрый доступ <span>${state.contacts.length} контакта · ${state.links.length} ссылок</span></div>
    <div class="item-list">
      ${quickItem('avatar', 'Аватар', `${p.avatar.size}px · ${shapeLabel(p.avatar.shape)}`)}
      ${quickItem('accents', 'Акцентные', `${slotLinks('accent').length} из ${accentLimit}`)}
      ${quickItem('tiles', 'Плитки', `${slotLinks('tile').length} шт · ${state.ui.tilesCols} в ряд`)}
      ${quickItem('list', 'Список', `${slotLinks('list').length} шт`)}
      ${quickItem('contacts', 'Контакты', `${state.contacts.filter(c => c.visible).length} видимых`)}
    </div>
    <button class="btn" data-act="add" style="width:100%;justify-content:center">${ICON.plus} Добавить ссылку</button>
  `
}

function quickItem (type, label, sub) {
  return `<button class="item" data-zone="${type}" style="width:100%">
    <span class="item__text"><span class="item__label">${label}</span><span class="item__sub">${sub}</span></span>
    <span class="row__chev">${ICON.chev}</span>
  </button>`
}

function shapeLabel (shape) {
  return { circle: 'круг', squircle: 'скругление', square: 'квадрат' }[shape]
}

function avatarPanel () {
  const a = state.profile.avatar
  return `
    <div class="field">
      <label>Форма</label>
      <div class="shapes">
        ${[['circle', 'Круг'], ['squircle', 'Скругление'], ['square', 'Квадрат']].map(([key, label]) => `
          <button class="shape shape--${key}" data-act="shape" data-key="${key}" aria-pressed="${a.shape === key}" title="${label}"><i></i></button>`).join('')}
      </div>
    </div>
    <div class="field">
      <label for="f-size">Размер</label>
      <div class="slider">
        <input id="f-size" type="range" min="64" max="128" step="2" value="${a.size}" data-bind="profile.avatar.size">
        <div class="slider__row"><span>64</span><span>${a.size} px</span><span>128</span></div>
      </div>
    </div>
    <div class="hint">${ICON.info}<span>Аватар обрезается по форме автоматически — отдельный диалог не нужен.</span></div>
    <button class="btn" style="width:100%;justify-content:center" data-act="upload-avatar">${ICON.image} Загрузить фото</button>
  `
}

function contactsPanel () {
  return `
    <div class="item-list">
      ${state.contacts.map(c => `
        <div class="item" data-contact="${c.id}">
          <span class="item__icon">${ICON.contact}</span>
          <span class="item__text">
            <span class="item__label">${esc(c.label)}</span>
            <span class="item__sub">${esc(c.value)}</span>
          </span>
          <label class="switch" title="Показывать">
            <input type="checkbox" data-act="contact-visible" data-id="${c.id}" ${c.visible ? 'checked' : ''}>
            <span class="switch__track"></span>
          </label>
        </div>`).join('')}
    </div>
    <button class="btn" style="width:100%;justify-content:center" data-act="add-contact">${ICON.plus} Добавить контакт</button>
    <div class="hint">${ICON.info}<span>Контакты показываются как пилюли под именем. Шрифт и цвет — в «Оформлении», чтобы не настраивать каждый контакт руками.</span></div>
  `
}

function slotPanel (slot) {
  const links = slotLinks(slot)
  const accentFull = slot === 'accent' && links.length >= accentLimit
  return `
    <div class="item-list">
      ${links.map(link => `
        <div class="item" data-flip="${link.id}" data-link-row="${link.id}" data-active="${state.ui.selection.type === 'link' && state.ui.selection.id === link.id}">
          <span class="item__handle" data-drag="${link.id}" title="Перетащить">${ICON.grip}</span>
          <span class="item__icon">${iconMarkup(link, 18)}</span>
          <button class="item__text" style="border:0;background:none;text-align:left;padding:0;color:inherit" data-select-link="${link.id}">
            <span class="item__label">${esc(link.label)}</span>
            <span class="item__sub">${esc(hostOf(link.url) || link.url)}</span>
          </button>
          <button class="icon-btn" data-act="to-slot" data-id="${link.id}" data-slot="${slot === 'accent' ? 'tile' : 'accent'}" title="${slot === 'accent' ? 'В плитки' : 'В акцентные'}">⇄</button>
        </div>`).join('') || '<div class="hint">Пока пусто</div>'}
    </div>
    ${slot === 'accent' ? `<div class="hint" data-tone="${accentFull ? 'warn' : ''}">${ICON.info}<span>${accentFull ? 'Лимит 5 акцентных кнопок — остальные уйдут в плитки.' : `Можно добавить ещё ${accentLimit - links.length}.`}</span></div>` : ''}
    <button class="btn" style="width:100%;justify-content:center" data-act="add">${ICON.plus} Добавить ссылку</button>
  `
}

function tilesPanel () {
  return `
    <div class="field">
      <label>Колонок</label>
      <div class="segmented">
        ${[2, 3].map(n => `<button data-act="cols" data-key="${n}" aria-pressed="${state.ui.tilesCols === n}">${n}</button>`).join('')}
      </div>
    </div>
    ${slotPanel('tile')}
  `
}

function linkPanel (id) {
  const link = byId(id)
  if (!link) return profilePanel()
  const entry = link.icon === 'none' ? null : brandByName(link.icon)
  return `
    <div class="field">
      <label for="f-label">Подпись</label>
      <input class="input" id="f-label" data-bind="link.${id}.label" value="${esc(link.label)}">
    </div>
    <div class="field">
      <label for="f-url">Адрес</label>
      <input class="input" id="f-url" data-bind="link.${id}.url" value="${esc(link.url)}" spellcheck="false">
    </div>
    <div class="field">
      <label>Иконка</label>
      <div class="icon-preview">
        <div class="icon-preview__box">${iconMarkup(link, 26)}</div>
        <div style="flex:1;min-width:0">
          <div style="font-size:12.5px;font-weight:700">${entry ? entry.file : 'Буква'}</div>
          <div style="font-size:11px;color:var(--muted-2)">${entry ? 'из локальной библиотеки' : 'фолбэк по названию'}</div>
        </div>
        <button class="btn btn--sm" data-act="icons">Заменить</button>
      </div>
      <div class="hint" data-tone="ok">${ICON.check}<span>Локальная иконка работает, даже если сайт недоступен из России.</span></div>
    </div>
    <div class="field">
      <label>Где показывать</label>
      <div class="segmented">
        ${[['accent', 'Акцент'], ['tile', 'Плитка'], ['list', 'Строка']].map(([key, label]) => `
          <button data-act="to-slot" data-id="${id}" data-slot="${key}" aria-pressed="${link.slot === key}">${label}</button>`).join('')}
      </div>
    </div>
    <button class="btn btn--danger" style="width:100%;justify-content:center" data-act="delete-link" data-id="${id}">${ICON.trash} Удалить ссылку</button>
  `
}

let draft = { url: '', resolved: null, slot: 'tile' }

function addPanel () {
  const host = hostOf(draft.url)
  const entry = draft.url ? findBrand(draft.url) : null
  const previewLink = {
    label: entry ? entry.name : (host || 'ссылка'),
    url: draft.url || '',
    icon: entry ? entry.name : 'none'
  }
  return `
    <div class="field">
      <label for="f-url-new">Адрес ссылки</label>
      <input class="input" id="f-url-new" data-draft="url" value="${esc(draft.url)}" placeholder="youtube.com/@mister" spellcheck="false" autocomplete="off">
    </div>
    ${draft.url ? `
      <div class="icon-preview">
        <div class="icon-preview__box">${iconMarkup(previewLink, 26)}</div>
        <div style="flex:1;min-width:0">
          <div style="font-size:12.5px;font-weight:700">${entry ? 'Иконка найдена' : 'Иконки нет в библиотеке'}</div>
          <div style="font-size:11px;color:var(--muted-2)">${esc(host)}</div>
        </div>
      </div>
      ${entry
        ? `<div class="hint" data-tone="ok">${ICON.check}<span>${esc(entry.name)} — из локальной библиотеки, сеть не нужна.</span></div>`
        : `<div class="hint" data-tone="warn">${ICON.alert}<span>Сайт не в библиотеке. Покажем букву, а иконку можно выбрать руками.</span></div>
           <button class="btn btn--sm" data-act="icons">Выбрать иконку</button>`}
      <div class="field">
        <label>Куда положить</label>
        <div class="segmented">
          ${[['accent', 'Акцент'], ['tile', 'Плитка'], ['list', 'Строка']].map(([key, label]) => `
            <button data-act="draft-slot" data-slot="${key}" aria-pressed="${draft.slot === key}">${label}</button>`).join('')}
        </div>
      </div>
      <button class="btn btn--primary" style="width:100%;justify-content:center" data-act="draft-save" ${draft.slot === 'accent' && slotLinks('accent').length >= accentLimit ? 'disabled' : ''}>Добавить ссылку</button>
    ` : `<div class="hint">${ICON.info}<span>Вставьте адрес — название и иконка подтянутся автоматически. Можно править руками.</span></div>`}
  `
}

/* ── модалка библиотеки иконок ───────────────────────────── */

function iconsModalHTML () {
  const link = state.ui.selection.type === 'link' ? byId(state.ui.selection.id) : null
  return `
    <div class="modal" data-act="close-modal" role="dialog" aria-modal="true" aria-label="Библиотека иконок">
      <div class="modal__card" data-stop="1">
        <div class="modal__head">
          <div class="modal__title">Библиотека иконок · ${MANIFEST.length}</div>
          <input class="input" id="icon-search" placeholder="Найти платформу" autocomplete="off">
        </div>
        <div class="modal__grid" id="icon-grid">
          ${MANIFEST.map(entry => `
            <button class="icon-cell" data-act="pick-icon" data-name="${entry.name}" title="${entry.name}">
              <img src="icons/${entry.file}" alt="" width="24" height="24" loading="lazy">
            </button>`).join('')}
        </div>
      </div>
    </div>`
}

/* ── мастер ──────────────────────────────────────────────── */

const STEPS = [
  { title: 'Как вас зовут?', text: 'Имя и адрес страницы. Адрес можно поправить — он станет ссылкой mylinks.bar/…' },
  { title: 'Покажите лицо', text: 'Фото или первая буква — оба варианта работают. Форму выберете позже.' },
  { title: 'Первая ссылка', text: 'Вставьте адрес — иконка подтянется сама. После этого страница сразу живая.' }
]

function wizardHTML () {
  const step = state.ui.wizard
  return `
    <div class="wizard" role="dialog" aria-modal="true" aria-label="Мастер создания страницы">
      <div class="wizard__card">
        <div class="wizard__left">
          <div class="wizard__steps">${STEPS.map((_, i) => `<i data-on="${i <= step}"></i>`).join('')}</div>
          <div class="wizard__eyebrow">Шаг ${step + 1} из ${STEPS.length}</div>
          <h2 class="wizard__title">${STEPS[step].title}</h2>
          <p class="wizard__text">${STEPS[step].text}</p>
          <div style="display:grid;gap:12px">
            ${step === 0 ? `
              <div class="field"><label for="w-name">Имя</label>
                <input class="input" id="w-name" data-bind="profile.name" value="${esc(state.profile.name)}" autofocus></div>
              <div class="field"><label for="w-handle">Адрес</label>
                <input class="input" id="w-handle" data-bind="profile.handle" value="${esc(state.profile.handle)}" spellcheck="false"></div>` : ''}
            ${step === 1 ? `
              <div class="shapes">${[['circle', ''], ['squircle', ''], ['square', '']].map(([key]) => `
                <button class="shape shape--${key}" data-act="shape" data-key="${key}" aria-pressed="${state.profile.avatar.shape === key}"><i></i></button>`).join('')}</div>
              <button class="btn" data-act="upload-avatar">${ICON.image} Загрузить фото</button>` : ''}
            ${step === 2 ? `
              <div class="field"><label for="w-url">Адрес</label>
                <input class="input" id="w-url" data-draft="url" value="${esc(draft.url)}" placeholder="youtube.com/@mister" autofocus></div>
              ${draft.url ? `<div class="hint" data-tone="${findBrand(draft.url) ? 'ok' : 'warn'}">
                ${findBrand(draft.url) ? ICON.check : ICON.alert}
                <span>${findBrand(draft.url) ? 'Иконка найдена в библиотеке' : 'Иконки нет — будет буква, заменить можно потом'}</span></div>` : ''}` : ''}
          </div>
          <div class="wizard__actions">
            <button class="btn btn--ghost" data-act="wizard-close">Пропустить</button>
            <span style="flex:1"></span>
            ${step > 0 ? '<button class="btn" data-act="wizard-prev">Назад</button>' : ''}
            <button class="btn btn--primary" data-act="wizard-next">${step === STEPS.length - 1 ? 'Опубликовать' : 'Далее'}</button>
          </div>
        </div>
        <div class="wizard__right">
          <div class="wizard__preview">${pageHTML({ mini: true })}</div>
        </div>
      </div>
    </div>`
}

/* ── рендер и события ────────────────────────────────────── */

function render () {
  const app = $('#app')
  app.innerHTML = shellHTML()
}

function paintPage () {
  const host = $('#page-host')
  if (host) host.innerHTML = pageHTML()
  const preview = document.querySelector('.wizard__preview')
  if (preview) preview.innerHTML = pageHTML({ mini: true })
}

function paintInspector () {
  const html = inspectorHTML()
  const body = $('#inspector-body')
  const sheetBody = $('#sheet-body')
  if (body) body.innerHTML = html
  if (sheetBody) sheetBody.innerHTML = html
}

function select (type, id) {
  state.ui.selection = { type, id }
  render()
  if (window.matchMedia('(max-width: 1080px)').matches) {
    state.ui.sheet = true
    const sheet = $('#sheet')
    if (sheet) sheet.dataset.open = 'true'
  }
}

function setDirty () {
  state.ui.dirty = true
  const status = document.querySelector('.status')
  if (status) { status.dataset.dirty = 'true'; status.textContent = 'Не сохранено' }
  clearTimeout(setDirty._t)
  setDirty._t = setTimeout(() => {
    state.ui.dirty = false
    const s = document.querySelector('.status')
    if (s) { s.dataset.dirty = 'false'; s.textContent = 'Все изменения сохранены' }
  }, 1400)
}

function applyBind (path, value) {
  if (path.startsWith('profile.avatar.')) {
    state.profile.avatar[path.split('.').pop()] = Number(value) || value
    return
  }
  if (path.startsWith('profile.')) {
    state.profile[path.slice('profile.'.length)] = value
    return
  }
  const m = path.match(/^link\.([^.]+)\.(.+)$/)
  if (m) {
    const link = byId(m[1])
    if (link) link[m[2]] = value
  }
}

document.addEventListener('input', event => {
  const el = event.target
  if (el.dataset.bind) {
    applyBind(el.dataset.bind, el.value)
    setDirty()
    paintPage()
  }
  if (el.dataset.draft === 'url') {
    draft.url = el.value.trim()
    paintInspector()
    paintPage()
  }
  if (el.id === 'icon-search') {
    const q = el.value.trim().toLowerCase()
    document.querySelectorAll('#icon-grid .icon-cell').forEach(cell => {
      cell.style.display = cell.dataset.name.includes(q) ? '' : 'none'
    })
  }
  if (el.type === 'range') {
    const pct = ((el.value - el.min) / (el.max - el.min)) * 100
    el.style.setProperty('--fill', pct + '%')
  }
})

document.addEventListener('change', event => {
  const el = event.target
  if (el.dataset.act === 'contact-visible') {
    const c = state.contacts.find(x => x.id === el.dataset.id)
    if (c) { c.visible = el.checked; setDirty(); paintPage() }
  }
})

document.addEventListener('click', event => {
  const stop = event.target.closest('[data-stop]')
  const actEl = event.target.closest('[data-act]')
  const zone = event.target.closest('[data-zone]')
  const linkEl = event.target.closest('[data-link]')
  const selectLink = event.target.closest('[data-select-link]')

  if (stop && !actEl) return

  const act = actEl?.dataset.act

  if (act === 'close-modal') { state.ui.modal = null; render(); return }
  if (act === 'share') { navigator.clipboard?.writeText(`https://mylinks.bar/${state.profile.handle}`); toast('Ссылка скопирована'); return }
  if (act === 'publish') {
    state.ui.published = !state.ui.published
    render()
    toast(state.ui.published ? 'Опубликовано · mylinks.bar/' + state.profile.handle : 'Снято с публикации')
    return
  }
  if (act === 'wizard') { state.ui.wizard = 0; render(); return }
  if (act === 'wizard-close') { state.ui.wizard = null; render(); return }
  if (act === 'wizard-next') {
    if (state.ui.wizard < STEPS.length - 1) { state.ui.wizard += 1; render() }
    else {
      state.ui.wizard = null
      state.ui.published = true
      render()
      toast('Страница опубликована · mylinks.bar/' + state.profile.handle)
    }
    return
  }
  if (act === 'wizard-prev') { state.ui.wizard = Math.max(0, state.ui.wizard - 1); render(); return }
  if (act === 'bg') { state.profile.background = actEl.dataset.key; setDirty(); paintPage(); paintInspector(); return }
  if (act === 'shape') { state.profile.avatar.shape = actEl.dataset.key; setDirty(); paintPage(); paintInspector(); return }
  if (act === 'cols') { state.ui.tilesCols = Number(actEl.dataset.key); setDirty(); paintPage(); paintInspector(); return }
  if (act === 'add') { state.ui.selection = { type: 'add' }; draft = { url: '', resolved: null, slot: 'tile' }; render(); return }
  if (act === 'add-contact') {
    state.contacts.push({ id: 'c' + Date.now(), kind: 'phone', label: 'Новый контакт', value: '+7', visible: true })
    setDirty(); paintPage(); paintInspector(); return
  }
  if (act === 'upload-avatar') { toast('Загрузка фото — в прототипе отключена'); return }
  if (act === 'draft-slot') { draft.slot = actEl.dataset.slot; paintInspector(); return }
  if (act === 'draft-save') {
    if (!draft.url) return
    const entry = findBrand(draft.url)
    const host = hostOf(draft.url)
    state.links.push({
      id: nextId(),
      slot: draft.slot,
      icon: entry ? entry.name : 'none',
      label: entry ? entry.name.charAt(0).toUpperCase() + entry.name.slice(1) : (host || 'Ссылка'),
      url: draft.url
    })
    const created = state.links[state.links.length - 1]
    state.ui.selection = { type: 'link', id: created.id }
    draft = { url: '', resolved: null, slot: 'tile' }
    setDirty(); render(); toast('Ссылка добавлена')
    return
  }
  if (act === 'delete-link') {
    const id = actEl.dataset.id
    state.links = state.links.filter(l => l.id !== id)
    state.ui.selection = { type: 'profile' }
    setDirty(); render(); toast('Ссылка удалена')
    return
  }
  if (act === 'to-slot') {
    const link = byId(actEl.dataset.id)
    if (link) {
      const target = actEl.dataset.slot
      if (target === 'accent' && slotLinks('accent').length >= accentLimit && link.slot !== 'accent') {
        toast('В акцентных максимум 5 — освободите место')
        return
      }
      withFlip(() => {
        link.slot = target
        state.ui.selection = { type: 'link', id: link.id }
        setDirty(); render()
      })
    }
    return
  }
  if (act === 'icons') { state.ui.modal = 'icons'; render(); return }
  if (act === 'pick-icon') {
    const name = actEl.dataset.name
    if (state.ui.selection.type === 'link') {
      const link = byId(state.ui.selection.id)
      if (link) { link.icon = name; setDirty() }
    } else if (state.ui.selection.type === 'add') {
      draft = { ...draft, icon: name }
    }
    state.ui.modal = null
    render()
    return
  }
  if (act === 'close-sheet') { state.ui.sheet = false; const s = $('#sheet'); if (s) s.dataset.open = 'false'; return }
  if (act === 'open-sheet') { state.ui.sheet = true; const s = $('#sheet'); if (s) s.dataset.open = 'true'; return }
  if (act === 'focus-canvas') { window.scrollTo({ top: 0, behavior: 'smooth' }); return }
  if (actEl?.dataset.view) { state.ui.view = actEl.dataset.view; render(); return }

  if (selectLink) { select('link', selectLink.dataset.selectLink); return }

  if (linkEl) {
    const id = linkEl.dataset.link
    if (state.ui.published) { select('link', id); return }
    return
  }
  if (zone) {
    const type = zone.dataset.zone
    if (type === 'accents') return select('accents')
    if (type === 'tiles') return select('tiles')
    if (type === 'list') return select('list')
    return select(type)
  }
  if (actEl?.dataset.zone) { return select(actEl.dataset.zone) }

  if (state.ui.sheet && !event.target.closest('.sheet') && !event.target.closest('[data-act="open-sheet"]')) {
    state.ui.sheet = false
    const s = $('#sheet')
    if (s) s.dataset.open = 'false'
  }
})

/* drag в списках инспектора */
let dragState = null

document.addEventListener('pointerdown', event => {
  const handle = event.target.closest('[data-drag]')
  if (!handle) return
  event.preventDefault()
  dragState = { id: handle.dataset.drag, startY: event.clientY }
  handle.setPointerCapture?.(event.pointerId)
})

document.addEventListener('pointermove', event => {
  if (!dragState) return
  const rows = [...document.querySelectorAll('[data-link-row]')]
  const over = rows.find(row => {
    const r = row.getBoundingClientRect()
    return event.clientY >= r.top && event.clientY <= r.bottom
  })
  if (!over) return
  const targetId = over.dataset.linkRow
  if (targetId === dragState.id) return
  withFlip(() => {
    const from = state.links.findIndex(l => l.id === dragState.id)
    const to = state.links.findIndex(l => l.id === targetId)
    if (from < 0 || to < 0) return
    const [item] = state.links.splice(from, 1)
    state.links.splice(to, 0, item)
    setDirty()
    paintPage()
    paintInspector()
  })
})

document.addEventListener('pointerup', () => { dragState = null })

/* первый рендер */
render()

