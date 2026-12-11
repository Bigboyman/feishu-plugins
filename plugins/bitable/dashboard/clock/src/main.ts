import './style.css';
import { defaults, formatClock, nextTickDelay, normalizeConfig } from './clock.ts';
import type { ClockConfig } from './clock.ts';
import type { IDashboard, IDashboardTheme } from '@lark-base-open/js-sdk';
import zh from './locales/zh.json';
import en from './locales/en.json';
import ja from './locales/ja.json';

type Message = keyof typeof zh;
const params = new URLSearchParams(location.search);
// Preview is explicit inside iframes, so a host connection error can never save to localStorage.
const standalone = window.parent === window || params.get('preview') === '1';
const storageKey = 'feishu-plugins:dashboard-clock:v1';
let config: ClockConfig = { ...defaults };
let language: 'zh' | 'en' | 'ja' = 'zh';
let bridge: IDashboard | undefined;
let hostTheme: IDashboardTheme | undefined;
let fullScreen = false;
let canSave = standalone;
let saving = false;
let status: Message | undefined;
let saveRevision = 0;
let editedRevision = 0;
const disposers: (() => void)[] = [];
const systemTheme = matchMedia('(prefers-color-scheme: dark)');

function t(key: Message): string { return ({ zh, en, ja })[language][key]; }
function el<T extends HTMLElement>(selector: string): T {
  const node = document.querySelector<T>(selector);
  if (!node) throw new Error(`Missing element: ${selector}`);
  return node;
}

el('#app').innerHTML = `
  <header class="preview-bar" hidden>
    <img src="./clock.svg" width="28" height="28" alt="" />
    <span data-i18n="plugin"></span><span class="preview-badge" data-i18n="preview"></span>
  </header>
  <main class="layout">
    <section class="display" aria-label="北京时间时钟">
      <div class="clock-content">
        <p class="clock-title"></p>
        <time class="clock-value" role="timer" aria-live="off"></time>
        <p class="clock-zone" data-i18n="timezone"></p>
      </div>
    </section>
    <aside class="settings" hidden>
      <div class="settings-heading"><h1 data-i18n="settings"></h1><p data-i18n="settingsHint"></p></div>
      <form id="settings-form">
        <label class="field"><span data-i18n="title"></span><input id="title" name="title" maxlength="40" autocomplete="off" /></label>
        <label class="check-field"><input id="show-title" type="checkbox" /><span data-i18n="showTitle"></span></label>
        <label class="field"><span data-i18n="theme"></span><select id="theme"><option value="auto" data-i18n="autoTheme"></option><option value="light" data-i18n="light"></option><option value="dark" data-i18n="dark"></option></select></label>
        <label class="field"><span data-i18n="scale"></span><select id="scale"><option value="auto" data-i18n="autoScale"></option><option value="small" data-i18n="small"></option><option value="large" data-i18n="large"></option></select></label>
        <div class="format-note"><span data-i18n="format"></span><p>2026年10月11日 12：12：00</p><p data-i18n="timezone"></p><p data-i18n="timingHint"></p></div>
        <p class="preview-note" data-i18n="previewHint" hidden></p>
        <footer class="settings-footer"><p id="save-status" role="status"></p><button class="clock-button" id="save" type="submit" data-i18n="save"></button></footer>
      </form>
    </aside>
  </main>
  <div class="notice" role="status" hidden><span></span><button class="clock-button" id="retry" type="button" data-i18n="retry"></button></div>
`;

const layout = el('.layout');
const settings = el('.settings');
const value = el<HTMLTimeElement>('.clock-value');
const title = el<HTMLInputElement>('#title');
const showTitle = el<HTMLInputElement>('#show-title');
const theme = el<HTMLSelectElement>('#theme');
const scale = el<HTMLSelectElement>('#scale');
const save = el<HTMLButtonElement>('#save');
const notice = el('.notice');

function localize(lang: string) {
  language = lang.startsWith('ja') ? 'ja' : lang.startsWith('en') ? 'en' : 'zh';
  document.documentElement.lang = language === 'zh' ? 'zh-CN' : language;
  document.title = t('plugin');
  document.querySelectorAll<HTMLElement>('[data-i18n]').forEach(node => {
    node.textContent = t(node.dataset.i18n as Message);
  });
  title.placeholder = t('titlePlaceholder');
  renderStatus();
}

function applyTheme() {
  const isDark = fullScreen || (config.theme === 'auto'
    ? hostTheme ? hostTheme.theme.toLowerCase() === 'dark' : systemTheme.matches
    : config.theme === 'dark');
  document.documentElement.dataset.theme = isDark ? 'dark' : 'light';
  const bg = config.theme === 'auto' && !fullScreen ? hostTheme?.chartBgColor : undefined;
  el('.display').style.backgroundColor = bg ?? '';
}

const measure = document.createElement('canvas').getContext('2d')!;
function fitClock() {
  const display = el('.display');
  const available = Math.max(1, display.clientWidth - 40);
  const style = getComputedStyle(value);
  measure.font = `500 100px ${style.fontFamily}`;
  // Measure the widest possible text so that digit changes never alter the font size.
  const width = measure.measureText('2026年12月31日 23：59：59').width;
  const cap = config.scale === 'small' ? 28 : config.scale === 'large' ? 96 : 64;
  const heightLimit = Math.max(8, (display.clientHeight - (config.showTitle ? 78 : 42)) / 1.5);
  value.style.fontSize = `${Math.max(8, Math.min(cap, available * 100 / width, heightLimit))}px`;
}

function renderStatus() {
  save.disabled = !canSave || saving;
  save.textContent = t(saving ? 'saving' : 'save');
  el('#save-status').textContent = status ? t(status) : '';
}

function render() {
  el('.clock-title').textContent = config.title;
  el('.clock-title').hidden = !config.showTitle || config.title.length === 0;
  title.value = config.title;
  showTitle.checked = config.showTitle;
  theme.value = config.theme;
  scale.value = config.scale;
  applyTheme();
  fitClock();
  renderStatus();
}

let timer: ReturnType<typeof setTimeout> | undefined;
function tick() {
  if (timer !== undefined) clearTimeout(timer);
  const now = new Date();
  value.textContent = formatClock(now);
  value.dateTime = now.toISOString();
  if (!document.hidden) timer = setTimeout(tick, nextTickDelay(Date.now()));
}

function setNotice(message?: Message, retry = false) {
  notice.hidden = !message;
  el('.notice span').textContent = message ? t(message) : '';
  el('#retry').hidden = !retry;
}

function deadline<T>(promise: Promise<T>): Promise<T> {
  return new Promise((resolve, reject) => {
    const timeout = setTimeout(() => reject(new Error('Host request timed out')), 8000);
    promise.then(resolve, reject).finally(() => clearTimeout(timeout));
  });
}

function editable(enabled: boolean) {
  settings.hidden = !enabled;
  layout.classList.toggle('is-config', enabled);
  requestAnimationFrame(fitClock);
}

async function notifyRendered() {
  await new Promise<void>(resolve => requestAnimationFrame(() => resolve()));
  // A snapshot notification must not prevent an otherwise usable clock from running.
  void bridge?.setRendered().catch(error => console.warn('Dashboard snapshot notification failed', error));
}

async function connectHost() {
  setNotice('connecting');
  canSave = false;
  renderStatus();
  disposers.splice(0).forEach(off => off());
  try {
    const { bitable, dashboard, DashboardState } = await import('@lark-base-open/js-sdk');
    bridge = dashboard;
    const state = dashboard.state;
    fullScreen = state === DashboardState.FullScreen;
    editable(state === DashboardState.Create || state === DashboardState.Config);
    disposers.push(dashboard.onThemeChange(event => { hostTheme = event.data; applyTheme(); }));
    disposers.push(dashboard.onConfigChange(event => {
      const incoming = normalizeConfig(event.data.customConfig);
      if (JSON.stringify(incoming) === JSON.stringify(config)) return;
      config = incoming;
      editedRevision++;
      status = 'externalUpdate';
      render();
      void notifyRendered();
    }));
    // Language and theme failures do not block reading or saving this data-free widget.
    void deadline(bitable.bridge.getLanguage()).then(localize).catch(() => {});
    void deadline(dashboard.getTheme()).then(result => { hostTheme = result; applyTheme(); }).catch(() => {});
    if (state !== DashboardState.Create) {
      const loaded = await deadline(dashboard.getConfig());
      config = normalizeConfig(loaded.customConfig);
    }
    canSave = true;
    status = undefined;
    setNotice();
    render();
    void notifyRendered();
  } catch (error) {
    console.error('Dashboard initialization failed', error);
    setNotice('loadFailed', true);
    renderStatus();
  }
}

el('#settings-form').addEventListener('input', () => {
  config = normalizeConfig({ title: title.value, showTitle: showTitle.checked, theme: theme.value, scale: scale.value });
  editedRevision++;
  status = 'unsaved';
  render();
});

el('#settings-form').addEventListener('submit', async event => {
  event.preventDefault();
  if (!canSave || saving) return;
  saving = true;
  const revision = editedRevision;
  const requestId = ++saveRevision;
  const snapshot = { ...config };
  renderStatus();
  try {
    if (standalone) localStorage.setItem(storageKey, JSON.stringify(snapshot));
    else {
      if (!bridge) throw new Error('Dashboard bridge unavailable');
      const accepted = await deadline(bridge.saveConfig({ customConfig: snapshot, dataConditions: [] }));
      if (!accepted) throw new Error('Dashboard rejected config');
    }
    if (requestId === saveRevision) status = revision === editedRevision ? (standalone ? 'savedLocal' : 'saved') : 'unsaved';
    void notifyRendered();
  } catch (error) {
    console.error('Clock settings save failed', error);
    status = 'saveFailed';
  } finally {
    saving = false;
    renderStatus();
  }
});

el('#retry').addEventListener('click', () => void connectHost());
systemTheme.addEventListener('change', applyTheme);
document.addEventListener('visibilitychange', tick);
window.addEventListener('pageshow', tick);
const observer = new ResizeObserver(fitClock);
observer.observe(el('.display'));
window.addEventListener('pagehide', () => {
  if (timer !== undefined) clearTimeout(timer);
});

localize(params.get('lang') ?? 'zh');
if (standalone) {
  el('.preview-bar').hidden = false;
  el('.preview-note').hidden = false;
  document.body.classList.add('standalone');
  try { config = normalizeConfig(JSON.parse(localStorage.getItem(storageKey) ?? 'null')); } catch { /* use defaults */ }
  editable(params.get('mode') !== 'view');
  fullScreen = params.get('mode') === 'fullscreen';
  if (fullScreen) editable(false);
}
tick();
render();
if (!standalone) void connectHost();
