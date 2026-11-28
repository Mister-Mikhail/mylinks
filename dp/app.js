/* dp.mylinks.bar — прототип редактора, версия 3.
   Холст + инспектор, мобильная шторка с автодокруткой, аватар колесом и щипком,
   групповые стили, автосохранение, пружинные анимации. Без сборки и зависимостей. */

const MANIFEST = window.ICON_MANIFEST || []

const svg = (d, extra = '') =>
  `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" ${extra}>${d}</svg>`

const ICON = {
  logo: '<svg viewBox="0 0 24 24" fill="currentColor"><rect x="2" y="4" width="20" height="2.6" rx="1.3"/><rect x="2" y="9" width="14" height="2.6" rx="1.3"/><rect x="2" y="14" width="18" height="2.6" rx="1.3"/><rect x="2" y="19" width="10" height="2.6" rx="1.3"/></svg>',
  link: svg('<path d="M10 13a5 5 0 0 0 7 0l2-2a5 5 0 0 0-7-7l-1 1"/><path d="M14 11a5 5 0 0 0-7 0l-2 2a5 5 0 0 0 7 7l1-1"/>'),
  chev: svg('<path d="M9 6l6 6-6 6"/>'),
  grip: '<svg viewBox="0 0 24 24" fill="currentColor"><circle cx="9" cy="7" r="1.4"/><circle cx="15" cy="7" r="1.4"/><circle cx="9" cy="12" r="1.4"/><circle cx="15" cy="12" r="1.4"/><circle cx="9" cy="17" r="1.4"/><circle cx="15" cy="17" r="1.4"/></svg>',
  trash: svg('<path d="M4 7h16M9 7V5h6v2M6 7l1 13h10l1-13"/>'),
  plus: svg('<path d="M12 5v14M5 12h14"/>'),
  check: svg('<path d="M4 12l5 5L20 6"/>'),
  info: svg('<circle cx="12" cy="12" r="9"/><path d="M12 11v5M12 8h.01"/>'),
  image: svg('<rect x="3" y="4" width="18" height="16" rx="2"/><circle cx="9" cy="10" r="2"/><path d="M4 18l5-4 4 3 3-2 4 3"/>'),
  phone: svg('<rect x="7" y="2" width="10" height="20" rx="2.5"/><path d="M11 19h2"/>'),
  monitor: svg('<rect x="2" y="4" width="20" height="13" rx="2"/><path d="M8 21h8M12 17v4"/>'),
  user: svg('<circle cx="12" cy="8" r="4"/><path d="M4 21v-1a6 6 0 0 1 6-6h4a6 6 0 0 1 6 6v1"/>'),
  grid: svg('<rect x="3" y="3" width="8" height="8" rx="2"/><rect x="13" y="3" width="8" height="8" rx="2"/><rect x="3" y="13" width="8" height="8" rx="2"/><rect x="13" y="13" width="8" height="8" rx="2"/>'),
  text: svg('<path d="M4 6h16M4 12h10M4 18h13"/>')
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
  ozon: '<circle cx="12" cy="12" r="8.2"/><circle cx="12" cy="12" r="3.2"/>',
  link: svg('<path d="M10.5 13.5a4.4 4.4 0 0 0 6.2 0l1.8-1.8a4.4 4.4 0 0 0-6.2-6.2l-1 1"/><path d="M13.5 10.5a4.4 4.4 0 0 0-6.2 0l-1.8 1.8a4.4 4.4 0 0 0 6.2 6.2l1-1"/>')
}

const lineIcon = (name, size = 17) => {
  if (name === 'link') return `<span style="display:grid;place-items:center;width:${size}px;height:${size}px">${ICON.link}</span>`
  const d = LINE_ICONS[name]
  if (!d) return `<span class="tile__icon">${ICON.link}</span>`
  return `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" style="width:${size}px;height:${size}px">${d}</svg>`
}

/* ── демо-данные ─────────────────────────────────────────── */

let uid = 0
const nextId = () => `l${++uid}`

const state = {
  profile: {
    name: 'Михаил Сергеевич',
    handle: 'mister',
    bio: 'Creator. Собираю ссылки, которые не стыдно показать.',
    avatar: { radius: 42, size: 96, zoom: 1, panX: 50, panY: 50 }
  },
  groups: { radius: 18, font: 'Manrope', color: '#eef4fb', accent: '#8ab4f8', tileCols: 2 },
  contacts: [
    { id: 'c1', label: 'Рабочий', value: '+7 800 300-86-68', visible: true },
    { id: 'c2', label: 'Адрес офиса', value: 'Москва, Большая Очаковская, 47А', visible: true }
  ],
  links: [
    { id: nextId(), type: 'featured', icon: 'youtube', label: 'Новый выпуск: как собрать страницу за 10 минут', url: 'https://youtube.com/@mister' },
    { id: nextId(), type: 'accent', icon: 'telegram', label: 'Telegram', url: 'https://t.me/mister' },
    { id: nextId(), type: 'accent', icon: 'instagram', label: 'Instagram', url: 'https://instagram.com/mister' },
    { id: nextId(), type: 'accent', icon: 'onlyfans', label: 'OnlyFans', url: 'https://onlyfans.com/mister' },
    { id: nextId(), type: 'tile', icon: 'vk', label: 'VK', url: 'https://vk.com/mister' },
    { id: nextId(), type: 'tile', icon: 'tiktok', label: 'TikTok', url: 'https://tiktok.com/@mister' },
    { id: nextId(), type: 'tile', icon: 'boosty', label: 'Boosty', url: 'https://boosty.to/mister' },
    { id: nextId(), type: 'list', icon: 'link', label: 'Сайт проекта', url: 'https://mylinks.bar' }
  ],
  ui: { selection: { type: 'profile' }, sheet: false, view: 'phone', save: 'saved', dragging: null }
}

const PHOTO = 'data:image/svg+xml;utf8,' + encodeURIComponent(
  `<svg xmlns="http://www.w3.org/2000/svg" width="240" height="240"><defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#3b5a7d"/><stop offset="1" stop-color="#18222f"/></linearGradient></defs><rect width="240" height="240" fill="url(#g)"/><circle cx="120" cy="96" r="42" fill="#8fb0d4" opacity=".55"/><path d="M40 240c0-52 36-86 80-86s80 34 80 86z" fill="#8fb0d4" opacity=".45"/></svg>`
)

const COVER = 'data:image/svg+xml;utf8,' + encodeURIComponent(
  `<svg xmlns="http://www.w3.org/2000/svg" width="640" height="360"><defs><linearGradient id="c" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#274b6d"/><stop offset=".55" stop-color="#1b2b3d"/><stop offset="1" stop-color="#0f1620"/></linearGradient></defs><rect width="640" height="360" fill="url(#c)"/><circle cx="470" cy="120" r="86" fill="#8ab4f8" opacity=".18"/><circle cx="180" cy="280" r="120" fill="#8ab4f8" opacity=".1"/></svg>`
)

function hostOf (url) {
  try {
    const raw = /^[a-z][a-z\d+.-]*:/i.test(url) ? url : `https://${url}`
    return new URL(raw).hostname.toLowerCase().replace(/^www\./, '')
  } catch { return '' }
}

const esc = s => String(s ?? '').replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]))
const $ = s => document.querySelector(s)
const byId = id => state.links.find(l => l.id === id)
const slot = t => state.links.filter(l => l.type === t)
const isMobile = () => window.matchMedia('(max-width: 1080px)').matches
const MAX_AVATAR = 200

/* ── автосохранение ──────────────────────────────────────── */

let saveTimer = null
function touch () {
  state.ui.save = 'saving'
  paintSave()
  clearTimeout(saveTimer)
  saveTimer = setTimeout(() => {
    state.ui.save = 'saved'
    paintSave()
  }, 800)
}
function paintSave () {
  const el = $('.save-state')
  if (!el) return
  el.dataset.state = state.ui.save
  el.textContent = state.ui.save === 'saving' ? 'Сохраняем…' : state.ui.save === 'dirty' ? 'Не сохранено' : 'Сохранено'
}

let toastTimer
function toast (text) {
  const el = $('#toast')
  if (!el) return
  el.textContent = text
  el.dataset.show = 'true'
  clearTimeout(toastTimer)
  toastTimer = setTimeout(() => { el.dataset.show = 'false' }, 2000)
}

/* ── пружинный FLIP ──────────────────────────────────────── */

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
      if (Math.abs(dx) < 1 && Math.abs(dy) < 1) return
      el.animate(
        [{ transform: `translate(${dx}px, ${dy}px)` }, { transform: 'none' }],
        { duration: 320, easing: 'cubic-bezier(0.34, 1.4, 0.5, 1)' }
      )
    })
  })
}

/* ── страница ────────────────────────────────────────────── */

function avatarHTML (link = false) {
  const a = state.profile.avatar
  const size = link ? 26 : a.size
  return `<div class="avatar" style="--avatar-size:${size}px;--avatar-radius:${a.radius}%;--photo:url('${PHOTO}');--pan-x:${a.panX}%;--pan-y:${a.panY}%;--zoom:${a.zoom}">
      <span class="avatar__photo"></span>
      <span class="avatar__letter">${esc((state.profile.name || 'M').charAt(0))}</span>
    </div>`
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

  const zone = (type, label, style = '') =>
    `class="zone" data-zone="${type}" data-label="${label}" data-selected="${sel.type === type || (sel.type === 'link' && sel.id && type === 'link-' + sel.id)}" ${style}`

  return `<div class="page" id="page">
    <div class="page__inner">

      <div ${zone('avatar', 'Аватар')}>
        <div class="avatar-wrap" data-avatar>${avatarHTML()}</div>
        <div class="avatar-hint">Размер — колесом или щипком · кадр — перетаскиванием</div>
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
        <div class="accents">${accents.map(l => `<button class="accent" data-link="${l.id}" data-flip="${l.id}" aria-label="${esc(l.label)}">${lineIcon(l.icon, 21)}</button>`).join('')}</div>
      </div>` : ''}

      ${featured.length ? `<div style="width:100%;display:grid;gap:12px">
        ${featured.map(l => `<div ${zone('link-' + l.id, 'Крупная ссылка', `style="--card-radius:${g.radius}px"`)}>
          <button class="featured-card" data-link="${l.id}" data-flip="${l.id}" style="--card-radius:${g.radius}px">
            <img class="featured-card__img" src="${COVER}" alt="">
            <span class="featured-card__body">
              <span class="featured-card__title">${esc(l.label)}</span>
              <span class="featured-card__meta">${esc(hostOf(l.url))}</span>
            </span>
          </button>
        </div>`).join('')}
      </div>` : ''}

      ${tiles.length ? `<div ${zone('tiles', 'Плитки')} style="width:100%">
        <div class="tiles" style="--tile-cols:${g.tileCols}">
          ${tiles.map(l => `<button class="tile" data-link="${l.id}" data-flip="${l.id}">
            <span class="tile__icon">${lineIcon(l.icon, 16)}</span>
            <span class="tile__label">${esc(l.label)}</span>
          </button>`).join('')}
        </div>
      </div>` : ''}

      ${list.length ? `<div ${zone('list', 'Строки')} style="width:100%">
        <div class="list">
          ${list.map(l => `<button class="row" data-link="${l.id}" data-flip="${l.id}">
            <span class="row__icon">${lineIcon(l.icon, 17)}</span>
            <span class="row__label">${esc(l.label)}</span>
            <span class="row__chev">${ICON.chev}</span>
          </button>`).join('')}
        </div>
      </div>` : ''}

      <div class="page__footer"><span class="page__mark">${ICON.logo} mylinks.bar</span></div>
    </div>
  </div>`
}

/* ── оболочка ────────────────────────────────────────────── */

function shellHTML () {
  const selLabel = titleFor()
  return `
  <header class="topbar">
    <span class="brand">${ICON.logo} mylinks.bar</span>
    <span class="topbar__path">/ ${esc(state.profile.handle)} / редактор</span>
    <span class="topbar__spacer"></span>
    <span class="save-state" data-state="${state.ui.save}">Сохранено</span>
    <div class="viewswitch" role="group" aria-label="Размер превью">
      <button data-view="phone" aria-pressed="${state.ui.view === 'phone'}">${ICON.phone} Телефон</button>
      <button data-view="desktop" aria-pressed="${state.ui.view === 'desktop'}">${ICON.monitor} Десктоп</button>
    </div>
    <button class="btn btn--ghost" data-act="share">Поделиться</button>
  </header>

  <nav class="rail" aria-label="Разделы">
    <button aria-current="true" title="Редактор">${ICON.link}</button>
    <button data-act="select" data-zone="links" title="Ссылки">${ICON.grid}</button>
    <button data-act="select" data-zone="profile" title="Текст">${ICON.text}</button>
    <span class="rail__spacer"></span>
    <span class="rail__user" style="width:26px;height:26px;border-radius:50%;background:rgba(255,255,255,.09);display:grid;place-items:center;font-size:10px;font-weight:700;color:var(--ink-2)">МС</span>
  </nav>

  <main class="canvas">
    <div class="stage">
      <div class="sheet-mount" data-view="${state.ui.view}">${pageHTML()}</div>
    </div>
  </main>

  <aside class="inspector" aria-label="Настройки">
    <div class="inspector__head">
      <div class="inspector__title">${selLabel.title}</div>
      <div class="inspector__sub">${selLabel.sub}</div>
    </div>
    <div class="inspector__body" id="panel">${panelHTML()}</div>
  </aside>

  <div class="tabbar">
    <button aria-current="true" data-act="focus">${ICON.phone}<span>Холст</span></button>
    <button data-act="open-sheet">${ICON.grid}<span>Настройки</span></button>
    <button data-act="share">${ICON.link}<span>Поделиться</span></button>
  </div>

  <div class="sheet" id="sheet" data-open="${state.ui.sheet}" role="dialog" aria-modal="true">
    <div class="sheet__grip"></div>
    <div class="sheet__head">
      <div class="sheet__mini">${miniPreview()}</div>
      <div style="flex:1;min-width:0">
        <div class="inspector__title">${selLabel.title}</div>
        <div class="inspector__sub">${selLabel.sub}</div>
      </div>
      <button class="btn btn--sm btn--ghost" data-act="close-sheet">Готово</button>
    </div>
    <div class="sheet__body" id="sheet-panel">${panelHTML(true)}</div>
  </div>

  <div class="toast" id="toast" role="status" aria-live="polite"></div>`
}

function miniPreview () {
  const s = state.ui.selection
  if (s.type === 'avatar') return avatarHTML(true)
  if (s.type === 'link' && s.id) {
    const l = byId(s.id)
    return `<span style="display:grid;place-items:center;width:26px;height:26px;color:var(--ink-2)">${lineIcon(l?.icon || 'link', 16)}</span>`
  }
  if (s.type === 'links') return `<span style="display:grid;place-items:center;width:26px;height:26px;color:var(--ink-2)">${ICON.grid}</span>`
  return `<span style="display:grid;place-items:center;width:26px;height:26px;color:var(--ink-2)">${ICON.text}</span>`
}

/* ── инспектор ───────────────────────────────────────────── */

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
    ${mobile ? '' : `<div class="field"><label>О себе</label><input class="input" data-bind="bio" value="${esc(p.bio)}" maxlength="160"></div>`}
    <div class="hint">${ICON.info}<span>Изменения сохраняются сами. Отменить — ⌘Z / Ctrl+Z.</span></div>
    ${mobile ? '' : '<button class="btn" data-act="open-text" style="width:100%;justify-content:center">Текст и цвет</button>'}
  `
}

function avatarPanel () {
  const a = state.profile.avatar
  return `
    <div class="field">
      <label>Форма и размер</label>
      <div class="slider">
        <input type="range" min="0" max="50" step="1" value="${a.radius}" data-bind="avatar.radius">
        <div class="slider__row"><span>прямые</span><span>${a.radius === 50 ? 'круг' : a.radius + '%'}</span><span>круг</span></div>
      </div>
      <div class="slider">
        <input type="range" min="64" max="${MAX_AVATAR}" step="1" value="${a.size}" data-bind="avatar.size">
        <div class="slider__row"><span>64</span><span>${a.size} px</span><span>${MAX_AVATAR}</span></div>
      </div>
    </div>
    <div class="hint">${ICON.info}<span>На холсте: колесо мыши меняет размер, перетаскивание двигает кадр. На телефоне — щипок.</span></div>
    <button class="btn" data-act="reset-avatar" style="width:100%;justify-content:center">Сбросить кадр</button>
  `
}

function linksPanel (mobile) {
  return `
    <div class="item-list">
      ${state.links.map(l => `<div class="item" data-flip="${l.id}" data-row="${l.id}">
        <span class="item__handle" data-drag="${l.id}">${ICON.grip}</span>
        <span class="item__icon">${lineIcon(l.icon, 16)}</span>
        <button class="item__text" data-select="${l.id}" style="border:0;background:none;padding:0;color:inherit;text-align:left">
          <span class="item__label">${esc(l.label)}</span>
          <span class="item__sub">${typeLabel(l.type)}</span>
        </button>
      </div>`).join('')}
    </div>
    ${mobile ? '' : `<button class="btn" data-act="add" style="width:100%;justify-content:center">${ICON.plus} Добавить ссылку</button>`}
  `
}

function linkPanel (id, mobile) {
  const l = byId(id)
  if (!l) return profilePanel()
  const controls = [
    `<div class="field"><label>Подпись</label><input class="input" data-bind="link.label.${id}" value="${esc(l.label)}"></div>`,
    `<div class="field"><label>Адрес</label><input class="input" data-bind="link.url.${id}" value="${esc(l.url)}" spellcheck="false"></div>`,
    `<div class="field"><label>Тип</label>
      <div class="segmented">
        ${['featured', 'tile', 'list'].map(t => `<button data-act="type" data-id="${id}" data-type="${t}" aria-pressed="${l.type === t}">${typeLabel(t, true)}</button>`).join('')}
      </div>
    </div>`,
    `<button class="btn btn--danger" data-act="delete" data-id="${id}" style="width:100%;justify-content:center">${ICON.trash} Удалить</button>`
  ]
  return controls.join('')
}

function textPanel () {
  const g = state.groups
  return `
    <div class="field"><label>Шрифт</label>
      <div class="segmented">
        ${['Manrope', 'Georgia', 'Mono'].map(f => `<button data-act="font" data-font="${f}" aria-pressed="${g.font === f}">${f}</button>`).join('')}
      </div>
    </div>
    <div class="field"><label>Цвет текста</label>
      <div class="segmented">
        ${[['#eef4fb', 'светлый'], ['#c9d4e2', 'серый'], ['#8ab4f8', 'синий']].map(([c, n]) => `<button data-act="color" data-color="${c}" aria-pressed="${g.color === c}">${n}</button>`).join('')}
      </div>
    </div>
    <div class="field"><label>Акцент</label>
      <div class="segmented">
        ${[['#8ab4f8', 'синий'], ['#86d9ae', 'зелёный'], ['#e6c07b', 'песок']].map(([c, n]) => `<button data-act="accent" data-color="${c}" aria-pressed="${g.accent === c}">${n}</button>`).join('')}
      </div>
    </div>
    <div class="field"><label>Скругление карточек</label>
      <div class="slider">
        <input type="range" min="2" max="30" step="1" value="${g.radius}" data-bind="groups.radius">
        <div class="slider__row"><span>2</span><span>${g.radius} px</span><span>30</span></div>
      </div>
    </div>
    <div class="hint">${ICON.info}<span>Стили применяются ко всем карточкам сразу. Отдельные стили — вне MVP.</span></div>
  `
}

const typeLabel = (t, short) => t === 'featured' ? (short ? 'Крупная' : 'крупная ссылка') : t === 'accent' ? 'акцент' : t === 'tile' ? 'плитка' : 'строка'

/* ── события ─────────────────────────────────────────────── */

function render () {
  document.querySelector('#app').innerHTML = shellHTML()
  paintSave()
  if (isMobile() && state.ui.sheet) $('#sheet').dataset.open = 'true'
}

function paintPage () { const host = $('#page'); if (host) host.outerHTML = pageHTML() }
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
  else if (path.startsWith('link.url.')) { const l = byId(path.slice(9)); if (l) l.url = value }
}

function select (type, id) {
  state.ui.selection = { type, id }
  if (isMobile()) state.ui.sheet = true
  render()
  requestAnimationFrame(() => {
    if (isMobile()) {
      keepSelectedVisible()
      const sh = $('#sheet'); if (sh) sh.dataset.open = 'true'
    }
  })
}

function keepSelectedVisible () {
  const zone = document.querySelector('.zone[data-selected="true"]')
  const page = $('#page')
  if (!zone || !page) return
  const sheetTop = window.innerHeight * (1 - 0.42)
  const rect = zone.getBoundingClientRect()
  const limit = sheetTop - 24
  if (rect.bottom > limit) page.scrollBy({ top: rect.bottom - limit, behavior: 'smooth' })
  else if (rect.top < 70) page.scrollBy({ top: rect.top - 70, behavior: 'smooth' })
}

document.addEventListener('input', e => {
  const el = e.target
  if (el.dataset.bind) {
    applyBind(el.dataset.bind, el.value)
    touch()
    if (el.dataset.bind.startsWith('link.')) { paintPage(); paintPanel() } else paintPage()
    if (el.type === 'range') {
      const pct = ((el.value - el.min) / (el.max - el.min)) * 100
      el.style.setProperty('--fill', pct + '%')
    }
  }
})

document.addEventListener('click', e => {
  const actEl = e.target.closest('[data-act]')
  const zone = e.target.closest('[data-zone]')
  const linkEl = e.target.closest('[data-link]')
  const selEl = e.target.closest('[data-select]')
  const act = actEl?.dataset.act

  if (act === 'share') { navigator.clipboard?.writeText(`https://mylinks.bar/${state.profile.handle}`); toast('Ссылка скопирована'); return }
  if (act === 'open-sheet') { state.ui.sheet = true; $('#sheet').dataset.open = 'true'; keepSelectedVisible(); return }
  if (act === 'close-sheet') { state.ui.sheet = false; $('#sheet').dataset.open = 'false'; return }
  if (act === 'focus') { window.scrollTo({ top: 0, behavior: 'smooth' }); return }
  if (act === 'select') { select(actEl.dataset.zone); return }
  if (act === 'open-text') { select('text'); return }
  if (act === 'reset-avatar') { state.profile.avatar = { ...state.profile.avatar, zoom: 1, panX: 50, panY: 50 }; touch(); paintPage(); return }
  if (act === 'font') { state.groups.font = actEl.dataset.font; touch(); render(); return }
  if (act === 'color') { state.groups.color = actEl.dataset.color; touch(); render(); return }
  if (act === 'accent') { state.groups.accent = actEl.dataset.color; touch(); render(); return }
  if (act === 'type') {
    const l = byId(actEl.dataset.id)
    if (l) {
      withFlip(() => { l.type = actEl.dataset.type; touch(); render() })
    }
    return
  }
  if (act === 'delete') {
    state.links = state.links.filter(l => l.id !== actEl.dataset.id)
    state.ui.selection = { type: 'links' }
    touch(); render(); toast('Ссылка удалена'); return
  }
  if (act === 'add') {
    state.links.push({ id: nextId(), type: 'tile', icon: 'link', label: 'Новая ссылка', url: 'https://example.com' })
    touch(); render(); toast('Ссылка добавлена'); return
  }

  if (selEl) { select('link', selEl.dataset.select); return }
  if (linkEl) { select('link', linkEl.dataset.link); return }
  if (zone) {
    const z = zone.dataset.zone
    if (z.startsWith('link-')) return select('link', z.slice(5))
    if (z === 'tiles' || z === 'list' || z === 'accents') return select('links')
    return select(z)
  }
})

/* ── аватар: колесо, щипок, перетаскивание кадра ─────────── */

const avatarState = { pointers: new Map(), startSize: 0, startDist: 0, panStart: null }

document.addEventListener('wheel', e => {
  const wrap = e.target.closest('[data-avatar]')
  if (!wrap) return
  e.preventDefault()
  const a = state.profile.avatar
  const next = Math.max(64, Math.min(MAX_AVATAR, a.size - e.deltaY * 0.15))
  if (Math.round(next) === Math.round(a.size)) return
  a.size = Math.round(next)
  touch()
  const av = wrap.querySelector('.avatar')
  if (av) { av.style.setProperty('--avatar-size', a.size + 'px') }
  const slider = document.querySelector('[data-bind="avatar.size"]')
  if (slider) { slider.value = a.size; slider.dispatchEvent(new Event('input', { bubbles: true })) }
}, { passive: false })

document.addEventListener('pointerdown', e => {
  const wrap = e.target.closest('[data-avatar]')
  if (!wrap) return
  wrap.setPointerCapture?.(e.pointerId)
  avatarState.pointers.set(e.pointerId, { x: e.clientX, y: e.clientY })
  if (avatarState.pointers.size === 2) {
    const [p1, p2] = [...avatarState.pointers.values()]
    avatarState.startDist = Math.hypot(p1.x - p2.x, p1.y - p2.y)
    avatarState.startSize = state.profile.avatar.size
  } else if (avatarState.pointers.size === 1) {
    avatarState.panStart = { x: e.clientX, y: e.clientY, panX: state.profile.avatar.panX, panY: state.profile.avatar.panY }
  }
})

document.addEventListener('pointermove', e => {
  if (!avatarState.pointers.has(e.pointerId)) return
  avatarState.pointers.set(e.pointerId, { x: e.clientX, y: e.clientY })
  const a = state.profile.avatar
  if (avatarState.pointers.size === 2 && avatarState.startDist) {
    const [p1, p2] = [...avatarState.pointers.values()]
    const dist = Math.hypot(p1.x - p2.x, p1.y - p2.y)
    a.size = Math.round(Math.max(64, Math.min(MAX_AVATAR, avatarState.startSize * (dist / avatarState.startDist))))
  } else if (avatarState.panStart) {
    const dx = (e.clientX - avatarState.panStart.x) / 2
    const dy = (e.clientY - avatarState.panStart.y) / 2
    a.panX = Math.max(0, Math.min(100, avatarState.panStart.panX - dx * 0.5))
    a.panY = Math.max(0, Math.min(100, avatarState.panStart.panY - dy * 0.5))
  } else return
  touch()
  const av = document.querySelector('[data-avatar] .avatar')
  if (av) {
    av.style.setProperty('--avatar-size', a.size + 'px')
    av.style.setProperty('--pan-x', a.panX + '%')
    av.style.setProperty('--pan-y', a.panY + '%')
  }
})

document.addEventListener('pointerup', e => {
  avatarState.pointers.delete(e.pointerId)
  if (avatarState.pointers.size === 0) { avatarState.panStart = null; avatarState.startDist = 0 }
})

/* ── перетаскивание в списке инспектора ──────────────────── */

let dragId = null
document.addEventListener('pointerdown', e => {
  const h = e.target.closest('[data-drag]')
  if (!h) return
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
    touch()
    paintPage()
    paintPanel()
  })
})
document.addEventListener('pointerup', () => { dragId = null })

/* ── запуск ──────────────────────────────────────────────── */

document.querySelector('#app').innerHTML = shellHTML()
paintSave()
