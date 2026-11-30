(() => {
    const key = 'omek-tema';
    const system = matchMedia('(prefers-color-scheme: dark)');
    const file = location.protocol === 'file:';
    let saved;
    try { saved = localStorage.getItem(key); } catch {}
    const entry = new URL(location.href);
    if (file && entry.searchParams.has('tema')) {
        const incoming = entry.searchParams.get('tema');
        saved = ['light', 'dark'].includes(incoming) ? incoming : null;
        persist();
        entry.searchParams.delete('tema');
        try { history.replaceState(history.state, '', entry.href); } catch {}
    }
    function persist() {
        try {
            if (saved) localStorage.setItem(key, saved);
            else localStorage.removeItem(key);
        } catch {}
    }
    function paint() {
        const theme = saved || (system.matches ? 'dark' : 'light');
        document.documentElement.dataset.theme = theme;
        document.querySelector('meta[name="color-scheme"]').content = saved || 'light dark';
    }
    paint();
    system.addEventListener('change', paint);
    window.addEventListener('storage', e => {
        if (e.key === key || !e.key) { saved = e.newValue; paint(); }
    });
    document.addEventListener('click', e => {
        if (e.target.closest('[data-tema]')) {
            const next = document.documentElement.dataset.theme === 'dark' ? 'light' : 'dark';
            saved = next === (system.matches ? 'dark' : 'light') ? null : next;
            persist(); paint();
        }
        const link = e.target.closest('a[href]');
        if (!file || !link) return;
        const dest = new URL(link.href);
        if (dest.protocol === 'file:' && dest.pathname !== location.pathname && /\/(catalogo|index)\.html$/.test(dest.pathname)) {
            dest.searchParams.set('tema', saved || 'auto'); link.href = dest.href;
        }
    }, true);
})();
