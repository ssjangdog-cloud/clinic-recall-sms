(function () {
  const STORAGE_KEY = 'clinic_suite_tab_order_v1';

  const ITEMS = [
    {
      id: 'medi',
      label: '🩺 메디 스캐너',
      getUrl: function () {
        const isWide = window.innerWidth >= 768;
        return isWide
          ? 'https://ssjangdog-cloud.github.io/checkup-video-pwa/?mode=pc'
          : 'https://ssjangdog-cloud.github.io/checkup-video-pwa/';
      }
    },
    {
      id: 'recall',
      label: '💉 정기처치 문자',
      getUrl: function () {
        return 'https://ssjangdog-cloud.github.io/clinic-recall-sms/';
      }
    },
    {
      id: 'lab',
      label: '🧪 혈액검사 통보문',
      getUrl: function () {
        return 'https://ssjangdog-cloud.github.io/clinic-recall-sms/lab.html';
      }
    },
    {
      id: 'ppurio',
      label: '📢 뿌리오 대량문자',
      getUrl: function () {
        return 'https://ssjangdog-cloud.github.io/clinic-recall-sms/ppurio.html';
      }
    },
    {
      id: 'cert',
      label: '📋 진단서 문구·기준',
      getUrl: function () {
        return 'https://ssjangdog-cloud.github.io/clinic-recall-sms/certificate.html';
      }
    },
    {
      id: 'handouts',
      label: '📄 환자안내문',
      getUrl: function () {
        return 'https://ssjangdog-cloud.github.io/clinic-recall-sms/handouts.html';
      }
    }
  ];

  const DEFAULT_ORDER = ['medi', 'recall', 'lab', 'ppurio', 'cert', 'handouts'];

  function detectActiveId() {
    const p = location.pathname.toLowerCase();
    if (p.indexOf('checkup-video-pwa') !== -1) return 'medi';
    if (p.indexOf('lab.html') !== -1) return 'lab';
    if (p.indexOf('ppurio.html') !== -1) return 'ppurio';
    if (p.indexOf('certificate.html') !== -1) return 'cert';
    if (p.indexOf('handouts.html') !== -1) return 'handouts';
    return 'recall';
  }

  function loadOrder() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return DEFAULT_ORDER.slice();
      const parsed = JSON.parse(raw);
      if (!Array.isArray(parsed)) return DEFAULT_ORDER.slice();
      const validIds = new Set(ITEMS.map(function (i) { return i.id; }));
      const cleaned = parsed.filter(function (id, idx) {
        return validIds.has(id) && parsed.indexOf(id) === idx;
      });
      DEFAULT_ORDER.forEach(function (id) {
        if (cleaned.indexOf(id) === -1) cleaned.push(id);
      });
      return cleaned;
    } catch (e) {
      return DEFAULT_ORDER.slice();
    }
  }

  function saveOrder(order) {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(order));
    } catch (e) {}
  }

  function injectStyle() {
    if (document.getElementById('suiteNavStyle')) return;
    const style = document.createElement('style');
    style.id = 'suiteNavStyle';
    style.textContent = [
      '.suite-top-nav {',
      '  background: #0b5c56;',
      '  padding: 8px 18px;',
      '  display: flex;',
      '  gap: 8px;',
      '  flex-wrap: wrap;',
      '  align-items: center;',
      '  justify-content: space-between;',
      '  font-family: "Malgun Gothic", "Apple SD Gothic Neo", -apple-system, sans-serif;',
      '}',
      '.suite-tab-list {',
      '  display: flex;',
      '  gap: 7px;',
      '  flex-wrap: wrap;',
      '  align-items: center;',
      '}',
      '.suite-tab {',
      '  color: rgba(255,255,255,0.88);',
      '  text-decoration: none;',
      '  font-size: 13px;',
      '  font-weight: 700;',
      '  padding: 6px 12px;',
      '  border-radius: 999px;',
      '  transition: background 0.12s, color 0.12s, transform 0.12s;',
      '  cursor: grab;',
      '  user-select: none;',
      '  display: inline-flex;',
      '  align-items: center;',
      '  gap: 4px;',
      '  border: 1px solid transparent;',
      '}',
      '.suite-tab:hover {',
      '  background: rgba(255,255,255,0.16);',
      '  color: #fff;',
      '}',
      '.suite-tab.active {',
      '  background: #fff;',
      '  color: #0f766e;',
      '  box-shadow: 0 1px 3px rgba(0,0,0,0.12);',
      '}',
      '.suite-tab.dragging {',
      '  opacity: 0.45;',
      '  cursor: grabbing;',
      '}',
      '.suite-tab.drag-over {',
      '  border-color: #fde047;',
      '  background: rgba(253,224,71,0.22);',
      '  transform: scale(1.03);',
      '}',
      '.suite-nav-tools {',
      '  display: flex;',
      '  align-items: center;',
      '  gap: 8px;',
      '  font-size: 11.5px;',
      '  color: rgba(255,255,255,0.72);',
      '}',
      '.suite-reset-btn {',
      '  background: rgba(255,255,255,0.12);',
      '  color: rgba(255,255,255,0.9);',
      '  border: 1px solid rgba(255,255,255,0.25);',
      '  border-radius: 999px;',
      '  padding: 3px 9px;',
      '  font-size: 11.5px;',
      '  font-weight: 600;',
      '  cursor: pointer;',
      '}',
      '.suite-reset-btn:hover {',
      '  background: rgba(255,255,255,0.22);',
      '}',
      '@media print {',
      '  .suite-top-nav { display: none !important; }',
      '}'
    ].join('\n');
    document.head.appendChild(style);
  }

  function renderNav() {
    injectStyle();
    const activeId = detectActiveId();
    const order = loadOrder();
    const itemMap = {};
    ITEMS.forEach(function (it) { itemMap[it.id] = it; });

    let nav = document.getElementById('suiteTopNav');
    if (!nav) {
      const legacy = document.querySelector('nav.top-nav');
      nav = document.createElement('nav');
      nav.id = 'suiteTopNav';
      nav.className = 'suite-top-nav';
      nav.setAttribute('aria-label', '의원 통합 프로그램 메뉴');
      if (legacy) {
        legacy.replaceWith(nav);
      } else {
        document.body.insertBefore(nav, document.body.firstChild);
      }
    }

    nav.innerHTML = '';
    const list = document.createElement('div');
    list.className = 'suite-tab-list';

    let dragId = null;

    order.forEach(function (id) {
      const item = itemMap[id];
      if (!item) return;

      const a = document.createElement('a');
      a.className = 'suite-tab' + (id === activeId ? ' active' : '');
      a.href = item.getUrl();
      a.textContent = item.label;
      a.draggable = true;
      a.dataset.tabId = id;
      a.title = '마우스로 끌어서 순서를 바꿀 수 있습니다';

      a.addEventListener('dragstart', function (e) {
        dragId = id;
        a.classList.add('dragging');
        if (e.dataTransfer) {
          e.dataTransfer.effectAllowed = 'move';
          e.dataTransfer.setData('text/plain', id);
        }
      });

      a.addEventListener('dragover', function (e) {
        e.preventDefault();
        if (e.dataTransfer) e.dataTransfer.dropEffect = 'move';
        if (dragId && dragId !== id) {
          a.classList.add('drag-over');
        }
      });

      a.addEventListener('dragleave', function () {
        a.classList.remove('drag-over');
      });

      a.addEventListener('drop', function (e) {
        e.preventDefault();
        a.classList.remove('drag-over');
        const fromId = dragId || (e.dataTransfer ? e.dataTransfer.getData('text/plain') : '');
        if (!fromId || fromId === id) return;
        const next = loadOrder();
        const fromIdx = next.indexOf(fromId);
        const toIdx = next.indexOf(id);
        if (fromIdx === -1 || toIdx === -1) return;
        next.splice(fromIdx, 1);
        next.splice(toIdx, 0, fromId);
        saveOrder(next);
        renderNav();
      });

      a.addEventListener('dragend', function () {
        dragId = null;
        a.classList.remove('dragging');
        list.querySelectorAll('.drag-over').forEach(function (el) {
          el.classList.remove('drag-over');
        });
      });

      list.appendChild(a);
    });

    const tools = document.createElement('div');
    tools.className = 'suite-nav-tools';

    const hint = document.createElement('span');
    hint.textContent = '↕ 드래그로 순서 변경';

    const resetBtn = document.createElement('button');
    resetBtn.type = 'button';
    resetBtn.className = 'suite-reset-btn';
    resetBtn.textContent = '↺ 순서 초기화';
    resetBtn.addEventListener('click', function () {
      saveOrder(DEFAULT_ORDER.slice());
      renderNav();
    });

    tools.appendChild(hint);
    tools.appendChild(resetBtn);

    nav.appendChild(list);
    nav.appendChild(tools);
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', renderNav);
  } else {
    renderNav();
  }
})();
