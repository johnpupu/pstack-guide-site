(function () {
  var themeBtn = document.getElementById('theme-toggle');
  if (themeBtn) {
    themeBtn.addEventListener('click', function () {
      var cur = document.documentElement.getAttribute('data-theme');
      var prefersDark = window.matchMedia('(prefers-color-scheme: dark)').matches;
      var next = cur ? (cur === 'dark' ? 'light' : 'dark') : (prefersDark ? 'light' : 'dark');
      document.documentElement.setAttribute('data-theme', next);
      localStorage.setItem('pstack-guide-theme', next);
    });
  }

  var menuBtn = document.getElementById('menu-toggle');
  var sidebar = document.getElementById('sidebar');
  var backdrop = document.getElementById('sidebar-backdrop');
  function closeMenu() {
    if (sidebar) sidebar.classList.remove('open');
    if (backdrop) backdrop.hidden = true;
  }
  if (menuBtn && sidebar && backdrop) {
    menuBtn.addEventListener('click', function () {
      var open = sidebar.classList.toggle('open');
      backdrop.hidden = !open;
    });
    backdrop.addEventListener('click', closeMenu);
  }

  document.querySelectorAll('[data-copy]').forEach(function (btn) {
    btn.addEventListener('click', function () {
      var code = btn.closest('.code-wrap').querySelector('pre code');
      if (!code) return;
      navigator.clipboard.writeText(code.innerText).then(function () {
        var old = btn.textContent;
        btn.textContent = window.__COPIED_TEXT__ || 'Copied';
        setTimeout(function () { btn.textContent = old; }, 1200);
      });
    });
  });

  var input = document.getElementById('search-input');
  var resultsEl = document.getElementById('search-results');
  var indexData = null;

  function loadIndex() {
    if (indexData) return Promise.resolve(indexData);
    return fetch(window.__SEARCH_INDEX_URL__)
      .then(function (r) { return r.json(); })
      .then(function (data) { indexData = data; return data; });
  }

  if (input && resultsEl) {
    document.addEventListener('keydown', function (e) {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        input.focus();
      } else if (e.key === 'Escape') {
        resultsEl.hidden = true;
      }
    });

    input.addEventListener('input', function () {
      var q = input.value.trim().toLowerCase();
      if (!q) { resultsEl.hidden = true; resultsEl.innerHTML = ''; return; }
      loadIndex().then(function (items) {
        var matched = items.filter(function (it) {
          return (
            it.title.toLowerCase().includes(q) ||
            it.headings.toLowerCase().includes(q) ||
            it.excerpt.toLowerCase().includes(q)
          );
        }).slice(0, 8);
        if (!matched.length) {
          resultsEl.innerHTML = '<div class="search-item"><div class="search-item-meta">' + (window.__NO_RESULTS_TEXT__ || 'No results') + '</div></div>';
        } else {
          resultsEl.innerHTML = matched.map(function (it) {
            var base = it.isArticle ? window.__ARTICLES_PREFIX__ : window.__SEARCH_PREFIX__;
            return '<a class="search-item" href="' + base + it.url + '"><div class="search-item-title">' +
              it.title + '</div><div class="search-item-meta">' + it.section + '</div></a>';
          }).join('');
        }
        resultsEl.hidden = false;
      });
    });

    document.addEventListener('click', function (e) {
      if (!e.target.closest('.search-box')) resultsEl.hidden = true;
    });
  }
})();
