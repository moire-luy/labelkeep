(() => {
  'use strict';

  const strings = {
    ko: {
      title: 'Labelkeep · 작품 캡션 줄바꿈',
      lead: '작품 캡션의 크기, 에디션, 가격을 각각 한 줄에 묶습니다.',
      caption: '작품 캡션',
      reset: '예시 되돌리기',
      placeholder: '캡션을 입력하세요',
      tip: '다른 구절도 직접 골라 묶을 수 있습니다.',
      group: '고른 구절 묶기',
      clear: '직접 묶은 구절 풀기',
      measure: '캡션 너비',
      before: '기본 줄바꿈',
      after: '묶은 뒤',
      highlight: '묶음 표시',
      copy: '코드 복사',
      export:
        '배경색과 점선은 미리보기에만 나옵니다. 캡션 너비보다 긴 묶음은 줄이 바뀔 수 있습니다.',
      local: '입력한 글은 이 브라우저 밖으로 나가지 않습니다.',
      sample:
        '물결 연작 3, 2026\n종이에 실크스크린, 72.7 × 60.6 cm\n에디션 3/12, 판매가 1억 2,000만 원',
      empty: '캡션을 입력하면 묶기 전과 뒤를 나란히 보여 줍니다.',
      none: '찾은 묶음이 없습니다. 구절을 직접 골라 묶을 수 있습니다.',
      count: (n) => '묶음 ' + n + '개',
      choose: '먼저 캡션에서 묶을 구절을 고르세요.',
      multiline: '줄을 바꾼 곳은 한 번에 묶지 못합니다.',
      resetGroups: '캡션을 고쳐서 직접 묶은 구절이 풀렸습니다.',
      remove: '묶음 풀기',
      restored: '예시와 너비를 처음대로 되돌렸습니다.',
      copied: 'HTML과 CSS를 복사했습니다.',
      fallback: '코드를 선택해 두었습니다. ⌘C나 Ctrl+C로 복사하세요.',
    },
    en: {
      title: 'Labelkeep · Artwork captions',
      lead: 'Keep measurements, edition numbers and prices together in artwork captions.',
      caption: 'Artwork caption',
      reset: 'Reset example',
      placeholder: 'Enter a caption',
      tip: 'Select a phrase in the caption to keep it together on one line.',
      group: 'Group selection',
      clear: 'Clear custom groups',
      measure: 'Caption width',
      before: 'Default wrapping',
      after: 'With Labelkeep',
      highlight: 'Highlight groups',
      copy: 'Copy code',
      export:
        'Colors and guides appear only in this preview. A group wider than the caption can still wrap.',
      local: 'Your text stays in this browser.',
      sample:
        'Tidal Study III, 2026\nScreenprint on paper, 72.7 × 60.6 cm\nEd. 3/12, priced at KRW 2,400,000',
      empty: 'Enter a caption to compare the two layouts.',
      none: 'No groups detected. Select a phrase to group it.',
      count: (n) => (n === 1 ? '1 group' : n + ' groups'),
      choose: 'Select a phrase in the caption first.',
      multiline: 'Select a phrase without a line break.',
      resetGroups: 'Editing a caption clears custom groups.',
      remove: 'Ungroup',
      restored: 'Example and default width restored.',
      copied: 'HTML and CSS copied.',
      fallback: 'Code selected. Press ⌘C or Ctrl+C to copy.',
    },
  };

  const el = (id) => document.getElementById(id);
  const caption = el('caption');
  const measure = el('measure');
  const initialWidth = Number(measure.defaultValue);
  let preferredWidth = initialWidth;
  let lang = new URLSearchParams(location.search).get('lang') === 'en' ? 'en' : 'ko';
  let t = strings[lang];
  let manual = [];
  let usingExample = true;
  let note = '';

  function announce(key) {
    note = key;
    el('notice').textContent = t[key] || '';
  }

  function layout() {
    const space = document.querySelector('.specimen').clientWidth;
    measure.max = Math.max(1, space);
    measure.min = Math.min(120, space);
    measure.value = Math.min(preferredWidth, space);
    document.documentElement.style.setProperty('--measure', measure.value + 'px');
    el('current').value = measure.value + ' px';
    exportSnippet();
  }

  // Resolve overlaps as whole spans so a custom selection never splits a price.
  function ranges(text) {
    const spans = [...manual];
    let start = 0;
    for (const { type, value } of Labelkeep.split(text)) {
      const end = start + value.length;
      if (type !== 'text') spans.push({ start, end, type });
      start = end;
    }
    const merged = [];
    for (const span of spans.sort((a, b) => a.start - b.start)) {
      const prev = merged[merged.length - 1];
      if (prev && span.start < prev.end) {
        prev.end = Math.max(prev.end, span.end);
        prev.type = 'custom';
      } else merged.push({ ...span });
    }
    return merged;
  }

  function customControls(text) {
    const box = el('customs');
    box.replaceChildren();
    el('clear').hidden = !manual.length;
    for (const item of manual) {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.textContent = text.slice(item.start, item.end);
      btn.setAttribute('aria-label', t.remove + ' ' + btn.textContent);
      btn.addEventListener('click', () => {
        manual = manual.filter((span) => span !== item);
        announce('');
        render();
        el('group').focus();
      });
      box.append(btn);
    }
  }

  function render() {
    const text = caption.value;
    const spans = ranges(text);
    manual = spans.filter((span) => span.type === 'custom');
    customControls(text);
    const after = el('after');
    el('before').textContent = text;
    after.replaceChildren();
    let cursor = 0;
    for (const { start, end, type } of spans) {
      const unit = document.createElement('span');
      unit.className = 'lk-' + type;
      unit.textContent = text.slice(start, end);
      after.append(text.slice(cursor, start), unit);
      cursor = end;
    }
    after.append(text.slice(cursor));
    const empty = !text.trim();
    el('copy').disabled = empty;
    el('result').textContent = empty ? t.empty : spans.length ? t.count(spans.length) : t.none;

    layout();
  }

  function exportSnippet() {
    const text = caption.value;
    const empty = !text.trim();
    const after = el('after');
    el('copied').textContent = '';

    // Read the linked stylesheet when possible. file:// can deny CSSOM access.
    let rules;
    try {
      rules = Array.from(
        document.querySelector('link[href="./labelkeep.css"]').sheet.cssRules,
        (rule) => rule.cssText,
      ).join('\n');
    } catch {
      rules =
        '.lk-caption { white-space: pre-wrap; overflow-wrap: anywhere; }\n' +
        '.lk-size, .lk-edition, .lk-price, .lk-custom { display: inline-block; vertical-align: top; max-inline-size: 100%; overflow-wrap: anywhere; }';
    }
    // Only read serialized text nodes and known tags. Never parse user HTML.
    const markup = manual.length ? after.innerHTML : Labelkeep.html(text);
    el('snippet').textContent = empty
      ? t.empty
      : '<style>\n' +
        rules +
        '\n</style>\n<div class="lk-caption" style="width: ' +
        measure.value +
        'px; max-width: 100%">' +
        markup +
        '</div>';
  }

  function translate(next) {
    lang = next;
    t = strings[lang];
    document.documentElement.lang = lang;
    document.title = t.title;
    el('home').href = 'https://moire-luy.github.io/' + (lang === 'en' ? '?lang=en' : '');
    document.querySelectorAll('[data-key]').forEach((node) => {
      node.textContent = t[node.dataset.key];
    });
    document.querySelectorAll('[data-lang]').forEach((btn) => {
      btn.setAttribute('aria-pressed', String(btn.dataset.lang === lang));
    });
    caption.placeholder = t.placeholder;
    if (usingExample && !manual.length) caption.value = t.sample;
    announce(note);
    render();
  }

  document.querySelectorAll('[data-lang]').forEach((btn) => {
    btn.addEventListener('click', () => {
      // Keep a manually grouped sample intact when changing the interface language.
      if (manual.length) usingExample = false;
      translate(btn.dataset.lang);
    });
  });
  caption.addEventListener('input', () => {
    usingExample = false;
    if (manual.length) announce('resetGroups');
    else if (note !== 'resetGroups') announce('');
    manual = [];
    render();
  });
  el('reset').addEventListener('click', () => {
    manual = [];
    usingExample = true;
    caption.value = t.sample;
    preferredWidth = initialWidth;
    announce('restored');
    render();
  });
  el('group').addEventListener('click', () => {
    let start = caption.selectionStart;
    let end = caption.selectionEnd;
    const selected = caption.value.slice(start, end);
    if (!selected.trim() || /[\r\n]/.test(selected)) {
      announce(selected.trim() ? 'multiline' : 'choose');
      caption.focus();
      return;
    }
    start += selected.length - selected.trimStart().length;
    end -= selected.length - selected.trimEnd().length;
    manual.push({ start, end, type: 'custom' });
    announce('');
    render();
  });
  el('clear').addEventListener('click', () => {
    manual = [];
    announce('');
    render();
    el('group').focus();
  });
  measure.addEventListener('input', () => {
    preferredWidth = Number(measure.value);
    layout();
  });

  function highlight() {
    document.body.classList.toggle('show-groups', el('highlight').checked);
  }
  el('highlight').addEventListener('change', highlight);

  el('copy').addEventListener('click', async () => {
    const snippet = el('snippet');
    try {
      await navigator.clipboard.writeText(snippet.textContent);
      el('copied').textContent = t.copied;
    } catch {
      snippet.parentElement.focus();
      const selection = window.getSelection();
      const range = document.createRange();
      range.selectNodeContents(snippet);
      selection.removeAllRanges();
      selection.addRange(range);
      el('copied').textContent = t.fallback;
    }
  });

  highlight();
  translate(lang);
  window.addEventListener('resize', layout);
})();
