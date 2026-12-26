// Reading settings: font size, line height, font, page width and theme.
// The settings are saved in this browser and apply to every book.
(() => {
  const KEY = 'novels-reader';
  const root = document.documentElement;
  const SIZES = [14, 16, 18, 20, 22, 24, 27, 30];
  const SANS = '"PingFang SC", "Noto Sans CJK SC", "Source Han Sans SC", "Microsoft YaHei", sans-serif';
  const SERIF = '"Songti SC", "Noto Serif CJK SC", "Source Han Serif SC", SimSun, serif';
  const CHOICES = {
    line: { label: '行距', css: '--reader-line', options: [['紧凑', '1.6'], ['标准', '1.95'], ['宽松', '2.3']] },
    font: { label: '字体', css: '--reader-font', options: [['宋体', SERIF], ['黑体', SANS]] },
    width: { label: '页宽', css: '--content-max-width', options: [['窄', '56rem'], ['标准', '72rem'], ['宽', '96rem']] },
  };
  const THEMES = [['自动', 'default_theme'], ['白', 'light'], ['米黄', 'rust'], ['深色', 'navy']];
  const DEFAULTS = { size: 18, line: 1, font: 0, width: 1 };

  // Read the saved settings. Replace each missing or invalid value with its default.
  function load() {
    let saved;
    try { saved = JSON.parse(localStorage.getItem(KEY)); } catch { /* storage blocked or damaged */ }
    const result = { ...DEFAULTS };
    if (SIZES.includes(saved?.size)) result.size = saved.size;
    for (const name in CHOICES) if (CHOICES[name].options[saved?.[name]]) result[name] = saved[name];
    return result;
  }

  function apply() {
    // mdBook sets 1rem to 10px at the default browser font size.
    root.style.setProperty('--reader-size', `${settings.size / 10}rem`);
    for (const [name, { css, options }] of Object.entries(CHOICES)) {
      root.style.setProperty(css, options[settings[name]][1]);
    }
  }

  function currentTheme() {
    let theme;
    try { theme = localStorage.getItem('mdbook-theme'); } catch { /* storage blocked */ }
    return theme ?? 'default_theme';
  }

  let settings = load();
  apply();

  document.addEventListener('DOMContentLoaded', () => {
    const toggle = document.getElementById('reader-toggle');
    if (!toggle) return;
    const panel = document.createElement('div');
    panel.id = 'reader-panel';
    panel.hidden = true;
    panel.setAttribute('role', 'dialog');
    panel.setAttribute('aria-label', '阅读设置');

    function button(text, onClick, label) {
      const el = document.createElement('button');
      el.type = 'button';
      el.textContent = text;
      if (label) el.setAttribute('aria-label', label);
      el.addEventListener('click', onClick);
      return el;
    }
    function row(name, label, ...children) {
      const el = document.createElement('div');
      el.className = `reader-row reader-${name}`;
      el.setAttribute('role', 'group');
      el.setAttribute('aria-label', label);
      const title = document.createElement('span');
      title.textContent = label;
      el.append(title, ...children);
      panel.append(el);
    }

    // Change the layout, but keep the line at the top of the screen in place.
    function keepPlace(change) {
      const top = 60;
      const block = scrollY > 0 && [...document.querySelectorAll('.content main > *')]
        .find((el) => el.getBoundingClientRect().bottom > top);
      const before = block && block.getBoundingClientRect();
      change();
      if (!block) return;
      const after = block.getBoundingClientRect();
      const part = Math.max(0, (top - before.top) / before.height);
      const target = part ? top - part * after.height : before.top;
      scrollBy({ top: after.top - target, behavior: 'instant' });
    }
    function update(change) {
      keepPlace(() => { Object.assign(settings, change); apply(); });
      try { localStorage.setItem(KEY, JSON.stringify(settings)); } catch { /* storage blocked */ }
      refresh();
    }
    const step = (by) => update({ size: SIZES[SIZES.indexOf(settings.size) + by] ?? settings.size });

    const smaller = button('A−', () => step(-1), '减小字号');
    const larger = button('A+', () => step(1), '增大字号');
    const size = document.createElement('output');
    row('size', '字号', smaller, size, larger);

    const refreshers = [];
    for (const [name, { label, options }] of Object.entries(CHOICES)) {
      const buttons = options.map(([text], i) => button(text, () => update({ [name]: i })));
      refreshers.push(() => buttons.forEach((b, i) => b.setAttribute('aria-pressed', settings[name] === i)));
      row(name, label, ...buttons);
    }

    // mdBook owns the theme. Click its own hidden menu items to change it.
    function setTheme(id) {
      document.getElementById(`mdbook-theme-${id}`)?.click();
      refresh();
    }
    const themes = THEMES.map(([text, id]) => button(text, () => setTheme(id)));
    refreshers.push(() => themes.forEach((b, i) => b.setAttribute('aria-pressed', currentTheme() === THEMES[i][1])));
    row('theme', '背景', ...themes);

    const reset = button('恢复默认', () => { update(DEFAULTS); setTheme('default_theme'); });
    reset.className = 'reader-reset';
    panel.append(reset);

    function refresh() {
      size.textContent = settings.size;
      smaller.disabled = settings.size === SIZES[0];
      larger.disabled = settings.size === SIZES.at(-1);
      refreshers.forEach((f) => f());
    }
    function show(open) {
      panel.hidden = !open;
      toggle.setAttribute('aria-expanded', open);
      if (open) refresh();
    }

    toggle.addEventListener('click', () => show(panel.hidden));
    document.addEventListener('click', (e) => {
      // Skip clicks that setTheme() makes.
      if (e.isTrusted && !panel.hidden && !panel.contains(e.target) && !toggle.contains(e.target)) show(false);
    });
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && !panel.hidden) { show(false); toggle.focus(); }
    });
    toggle.after(panel);

    // Pick up changes from another tab, or from a later page after "back".
    const sync = () => {
      settings = load();
      keepPlace(apply);
      const theme = currentTheme();
      const shown = theme === 'default_theme' || root.classList.contains(theme);
      if (!shown) document.getElementById(`mdbook-theme-${theme}`)?.click();
      refresh();
    };
    addEventListener('storage', (e) => { if (e.key === KEY || e.key === 'mdbook-theme') sync(); });
    addEventListener('pageshow', (e) => { if (e.persisted) sync(); });
  });
})();
