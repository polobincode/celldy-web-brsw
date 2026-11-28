/*
 * CellDy e-Brochure — 화면 로직
 * 데이터는 products.js, 화면 템플릿은 index.html 하단 <script type="text/template" data-region> 에 있습니다.
 */
(function () {
  'use strict';

  /* ---------- 작은 템플릿 엔진: {{ path }}, <sc-for>, <sc-if>, <sc-region> ---------- */
  var handlers = {};
  var hid = 0;

  function esc(v) {
    return String(v == null ? '' : v)
      .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;').replace(/'/g, '&#39;');
  }
  function lookup(ctx, path) {
    path = path.trim();
    if (path === 'true') return true;
    if (path === 'false') return false;
    if (/^-?\d+(\.\d+)?$/.test(path)) return Number(path);
    return path.split('.').reduce(function (o, k) { return o == null ? undefined : o[k]; }, ctx);
  }
  function attr(s, name) {
    var m = s.match(new RegExp(name + '="\\{\\{([^}]*)\\}\\}"')) || s.match(new RegExp(name + '="([^"]*)"'));
    return m ? m[1] : null;
  }
  function closeOf(s, start, tag) {
    var re = new RegExp('<sc-' + tag + '\\b|</sc-' + tag + '>', 'g');
    re.lastIndex = start;
    var depth = 0, m;
    while ((m = re.exec(s))) {
      if (m[0].charAt(1) === '/') { depth--; if (depth === 0) return { innerEnd: m.index, end: re.lastIndex }; }
      else depth++;
    }
    throw new Error('unclosed sc-' + tag);
  }
  function plain(s, ctx) {
    s = s.replace(/on(Click|Change)="\{\{([^}]*)\}\}"/gi, function (_, ev, path) {
      var fn = lookup(ctx, path);
      if (typeof fn !== 'function') return '';
      var id = 'h' + (hid++);
      handlers[id] = fn;
      return ev.toLowerCase() === 'click' ? 'data-h-click="' + id + '"' : 'data-h-input="' + id + '"';
    });
    return s.replace(/\{\{([^}]*)\}\}/g, function (_, path) { return esc(lookup(ctx, path)); });
  }
  function render(tpl, ctx) {
    var out = '', i = 0, re = /<sc-(for|if|region)\b[^>]*>/g, m;
    while (true) {
      re.lastIndex = i;
      m = re.exec(tpl);
      if (!m) { out += plain(tpl.slice(i), ctx); break; }
      out += plain(tpl.slice(i, m.index), ctx);
      var c = closeOf(tpl, m.index, m[1]);
      var inner = tpl.slice(m.index + m[0].length, c.innerEnd);
      if (m[1] === 'for') {
        var list = lookup(ctx, attr(m[0], 'list')) || [];
        var as = attr(m[0], 'as');
        for (var k = 0; k < list.length; k++) {
          var child = Object.create(ctx);
          child[as] = list[k];
          child.$index = k;
          out += render(inner, child);
        }
      } else if (m[1] === 'if') {
        if (lookup(ctx, attr(m[0], 'value'))) out += render(inner, ctx);
      } else {
        out += render(inner, ctx);
      }
      i = c.end;
    }
    return out;
  }

  /* ---------- 화면 상태 ---------- */
  var COA_PENDING = null;
  function latestLot(p) { return p.lots && p.lots.length ? p.lots[p.lots.length - 1] : null; }

  var state = { grp: 'all', fam: null, q: '', sel: null, lot: '' };
  function setState(patch) {
    for (var k in patch) state[k] = patch[k];
    update();
  }

  function decorate(p) {
    var g = GROUPS[p.grp];
    var hasCat = !!p.cat;
    var last = latestLot(p);
    var coa = last && last.coa ? last.coa : COA_PENDING;
    return Object.assign({}, p, {
      short: p.name.split(',')[0],
      full: p.name.indexOf(',') > -1 ? p.name.slice(p.name.indexOf(',') + 1).trim() : g.label,
      catLabel: g.label, dot: g.dot, lineName: g.line, lineColor: g.color, labelBar: g.bar, panelBg: g.panel,
      cat: hasCat ? p.cat : '확인 중', catColor: hasCat ? INK : '#86868b',
      size: p.size || '확인 중', sizeColor: p.size ? INK : '#86868b',
      hasImg: !!p.img, noImg: !p.img,
      coa: coa, hasCoa: !!coa, noCoa: !coa, hasIfu: !!p.ifu, noIfu: !p.ifu
    });
  }

  function vals() {
    var s = state;
    var q = (s.q || '').trim().toLowerCase();
    var all = PRODUCTS.map(decorate);
    var count = function (g) { return PRODUCTS.filter(function (p) { return p.grp === g; }).length; };

    var rows = all.filter(function (p) {
      if (s.grp !== 'all' && p.grp !== s.grp) return false;
      if (s.fam && p.fam !== s.fam) return false;
      if (!q) return true;
      return (p.name + ' ' + p.tags.join(' ') + ' ' + p.cat).toLowerCase().indexOf(q) > -1;
    }).map(function (p) {
      return Object.assign({}, p, { open: function () { setState({ sel: p.no }); } });
    });

    var chips = [
      { id: 'all', label: '전체', count: PRODUCTS.length },
      { id: 'basal', label: 'Classical Media', count: count('basal') },
      { id: 'buffer', label: 'Buffer · Water', count: count('buffer') },
      { id: 'supp', label: 'Media Supplement', count: count('supp') }
    ].map(function (c) {
      var on = s.grp === c.id;
      return Object.assign({}, c, {
        pressed: on ? 'true' : 'false',
        bg: on ? INK : '#ffffff', fg: on ? '#ffffff' : INK, border: on ? INK : '#d2d2d7',
        pick: function () { setState({ grp: c.id, fam: null }); }
      });
    });

    var families = FAMILIES.map(function (f) {
      return Object.assign({}, f, {
        count: PRODUCTS.filter(function (p) { return p.fam === f.id; }).length,
        dot: GROUPS[f.grp].dot,
        pick: function () { setState({ grp: 'all', fam: f.id, q: '' }); }
      });
    });
    var famObj = FAMILIES.filter(function (f) { return f.id === s.fam; })[0];

    var selRaw = s.sel ? all.filter(function (p) { return p.no === s.sel; })[0] : null;
    var sel = selRaw ? Object.assign({}, selRaw, {
      specs: [
        { k: 'Cat. No.', v: selRaw.cat, color: selRaw.catColor },
        { k: '포장 단위', v: selRaw.size, color: selRaw.sizeColor },
        { k: '보관 조건', v: selRaw.storage || '확인 중', color: selRaw.storage ? INK : '#86868b' },
        { k: '최신 Lot', v: latestLot(selRaw) ? latestLot(selRaw).lot : '확인 중', color: latestLot(selRaw) ? INK : '#86868b' },
        { k: '구분', v: selRaw.lineName, color: INK },
        { k: '용도', v: 'For Research Use Only', color: INK }
      ]
    }) : { tags: [], specs: [] };

    var lotQ = (s.lot || '').trim().toUpperCase();
    var lotItem = {}, lotFound = false;
    if (lotQ) {
      all.forEach(function (p) {
        (p.lots || []).forEach(function (l) {
          if (!lotFound && l.lot.toUpperCase() === lotQ) {
            lotFound = true;
            lotItem = Object.assign({}, p, {
              lot: l.lot, lotNote: l.note || '', coa: l.coa || null, hasCoa: !!l.coa, noCoa: !l.coa,
              img: p.img || ''
            });
          }
        });
      });
    }
    var lotExamples = [];
    PRODUCTS.forEach(function (p) {
      var l = latestLot(p);
      if (l) lotExamples.push({ lot: l.lot, pick: function () { setState({ lot: l.lot }); } });
    });

    return {
      families: families, chips: chips, rows: rows,
      shownCount: rows.length, totalCount: PRODUCTS.length, empty: rows.length === 0,
      hasFamily: !!famObj, familyLabel: famObj ? famObj.name : '',
      clearFamily: function () { setState({ fam: null }); },
      hasSel: !!selRaw, sel: sel,
      close: function () { setState({ sel: null }); },
      lotFound: lotFound, lotMiss: !!lotQ && lotQ.length >= 4 && !lotFound, lotItem: lotItem,
      lotExamples: lotExamples
    };
  }

  var STATIC = {
    onSearch: function (e) { setState({ q: e.target.value }); },
    onLot: function (e) { setState({ lot: e.target.value }); },
    showBasal: function () { setState({ grp: 'basal', fam: null, q: '' }); },
    openFbs: function () { setState({ sel: 25 }); }
  };

  /* ---------- 렌더링 ---------- */
  var regions = [];

  function update() {
    handlers = {};
    hid = 0;
    var ctx = vals();
    regions.forEach(function (r) { r.el.innerHTML = render(r.tpl, ctx); });
    syncInput('cd-search', state.q);
    syncInput('cd-lot', state.lot);
    document.body.style.overflow = state.sel ? 'hidden' : '';
    if (state.sel) {
      var btn = document.querySelector('[role="dialog"] button');
      if (btn) btn.focus();
    }
  }
  function syncInput(id, v) {
    var el = document.getElementById(id);
    if (el && el.value !== (v || '')) el.value = v || '';
  }

  function init() {
    var counts = { basal: 0, buffer: 0, supp: 0 };
    PRODUCTS.forEach(function (p) { counts[p.grp]++; });
    document.querySelectorAll('[data-count]').forEach(function (el) { el.textContent = counts[el.getAttribute('data-count')]; });

    document.querySelectorAll('script[data-region]').forEach(function (t) {
      var el = document.querySelector('[data-r="' + t.getAttribute('data-region') + '"]');
      if (el) regions.push({ el: el, tpl: t.textContent });
    });

    document.addEventListener('click', function (e) {
      var t = e.target.closest('[data-h-click],[data-on-click]');
      if (!t) return;
      var fn = t.hasAttribute('data-h-click') ? handlers[t.getAttribute('data-h-click')] : STATIC[t.getAttribute('data-on-click')];
      if (!fn) return;
      fn(e);
    });
    document.addEventListener('input', function (e) {
      var t = e.target;
      var fn = t.hasAttribute('data-h-input') ? handlers[t.getAttribute('data-h-input')] : STATIC[t.getAttribute('data-on-input')];
      if (fn) fn(e);
    });
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && state.sel) setState({ sel: null });
    });
    document.addEventListener('click', function (e) {
      if (state.sel && e.target.getAttribute('data-backdrop') === '1') setState({ sel: null });
    });

    update();
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();
})();
