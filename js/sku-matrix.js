/* SKU Matrix — independent workspaces, text-only Excel export. */
(() => {
    const get = id => document.getElementById(id);
    const panel = get('skuPanel');
    const tab = get('skuTab');
    const storageKey = 'grimripx.sku-matrix.v1';
    const configs = [{ id: 'slide', title: 'PRODUCT SLIDE', max: 25 }, { id: 'list', title: 'PRODUCT LIST', max: 50 }];
    let saved = {};
    try { saved = JSON.parse(localStorage.getItem(storageKey) || '{}') || {}; } catch (error) { console.warn(error); }
    const states = {};
    function persist() {
        try { localStorage.setItem(storageKey, JSON.stringify(states)); }
        catch (error) { console.warn('SKU storage unavailable', error); }
    }
    function parse(raw) {
        const seen = new Set();

        return raw
            .replace(/"/g, '')
            .split(/[\s,;]+/)
            .filter(Boolean)
            .map((sku, index) => {
                const duplicate = seen.has(sku);

                seen.add(sku);

                return {
                    sku,
                    index,
                    duplicate
                };
            });
    }
    for (const config of configs) {
        const state = states[config.id] = {
            raw: typeof saved[config.id]?.raw === 'string' ? saved[config.id].raw : '',
            filename: typeof saved[config.id]?.filename === 'string' ? saved[config.id].filename : '',
            limit: saved[config.id]?.limit !== false
        };
        const workspace = document.createElement('div');
        workspace.dataset.skuWorkspace = config.id;
        workspace.hidden = config.id !== 'slide';
        workspace.innerHTML = `
            <div class="sku-layout">
                <div class="sku-source">
                    <label>EXPORT FILE NAME / .xlsx<input type="text" data-name placeholder="Product_${config.id === 'slide' ? 'Slide' : 'List'}"></label>
                    <label>SOURCE INPUT / SKU<textarea data-source placeholder="Paste SKU here"></textarea></label>
                    <div class="sku-actions"><button data-limit></button><button data-clear>Clear All</button></div>
                    <small>AUTO CLEAN · AUTO TRIM · ORIGINAL ORDER</small>
                </div>
                <div class="sku-result">
                    <div class="sku-stats">
                        <div><small>TOTAL</small><strong data-total></strong></div>
                        <div><small>READY</small><strong data-ready></strong></div>
                        <div><small>DUPLICATE</small><strong data-dup></strong></div>
                        <div><small>EXCLUDED</small><strong data-excluded></strong></div>
                    </div>
                    <div class="sku-scroll"><table><colgroup><col style="width:10%"><col style="width:40%"><col style="width:28%"><col style="width:22%"></colgroup><thead><tr><th>NO.</th><th>SKU</th><th>STATUS</th><th>ACTION</th></tr></thead><tbody data-rows></tbody></table></div>
                    <div class="sku-actions"><button data-copy>Copy SKU</button><button class="sku-export" data-export>Export Excel</button></div>
                    <small data-message role="status"></small>
                </div>
            </div>`;
        get('skuWorkspaces').append(workspace);
        const el = name => workspace.querySelector('[data-' + name + ']');
        el('source').value = state.raw;
        el('name').value = state.filename;
        let ready = [];
        function render() {
            const rows = parse(state.raw);
            ready = state.limit ? rows.slice(0, config.max) : rows;
            el('total').textContent = rows.length;
            el('ready').textContent = ready.length;
            el('dup').textContent = rows.filter(row => row.duplicate).length;
            el('excluded').textContent = rows.length - ready.length;
            el('limit').textContent = state.limit ? `LIMIT ON / ${config.max}` : 'LIMIT OFF / ∞';
            el('limit').setAttribute('aria-pressed', String(state.limit));
            el('rows').replaceChildren();
            rows.forEach((row, i) => {
                const tr = el('rows').insertRow();
                tr.insertCell().textContent = i + 1;
                tr.insertCell().textContent = row.sku;
                const status = tr.insertCell();
                const over = i >= ready.length;
                status.textContent = [row.duplicate ? 'DUPLICATE' : '', over ? 'EXCLUDED' : '', !row.duplicate && !over ? 'READY' : ''].filter(Boolean).join(' / ');
                status.className = over ? 'sku-over' : row.duplicate ? 'sku-dup' : 'sku-ready';
                const action = tr.insertCell();
                if (row.duplicate) {
                    const button = document.createElement('button');
                    button.textContent = '⌬ PURGE';
                    button.className = 'sku-purge';
                    button.onclick = () => window.nexusPurge({ source: 'SKU_MATRIX', name: row.sku, detail: config.title + ' / ROW ' + (i + 1), duplicate: true, action: () => {
                        const items = parse(state.raw);
                        items.splice(row.index, 1);
                        state.raw = items
                            .map(item => item.sku)
                            .join('\n');
                        el('source').value = state.raw;
                        persist();
                        render();
                    }});
                    action.append(button);
                } else action.textContent = '—';
            });
            el('copy').disabled = el('export').disabled = !ready.length;
            el('export').textContent = `Export Excel · ${ready.length} SKU`;
            el('message').textContent = rows.length > ready.length ? `AUTO TRIM ACTIVE · ${rows.length - ready.length} SKU EXCLUDED` : `${ready.length} SKU / READY FOR EXPORT`;
        }
        el('source').oninput = () => { state.raw = el('source').value; persist(); render(); };
        el('name').oninput = () => { state.filename = el('name').value; persist(); };
        el('limit').onclick = () => { state.limit = !state.limit; persist(); render(); };
        el('clear').onclick = () => { state.raw = state.filename = ''; el('source').value = el('name').value = ''; persist(); render(); };
        el('copy').onclick = async () => {
            try { await navigator.clipboard.writeText(ready.map(row => row.sku).join('\n')); el('message').textContent = 'Copied!'; }
            catch (error) { el('message').textContent = 'Copy failed.'; }
        };
        el('export').onclick = () => {
            if (!ready.length) return;
            if (!window.XLSX) { el('message').textContent = 'Excel library unavailable. Reload and try again.'; return; }
            const sheet = XLSX.utils.aoa_to_sheet([['sku'], ...ready.map(row => [row.sku])]);
            const book = XLSX.utils.book_new();
            XLSX.utils.book_append_sheet(book, sheet, 'SKU List');
            const name = state.filename.trim().replace(/\.xlsx$/i, '').replace(/[<>:"/\\|?*\x00-\x1f]/g, '_').trim() || `Product_${config.id === 'slide' ? 'Slide' : 'List'}`;
            XLSX.writeFile(book, name + '.xlsx');
        };
        render();
    }
    document.querySelectorAll('[data-sku-mode]').forEach(button => button.onclick = () => {
        document.querySelectorAll('[data-sku-mode]').forEach(other => other.setAttribute('aria-pressed', String(other === button)));
        document.querySelectorAll('[data-sku-workspace]').forEach(workspace => workspace.hidden = workspace.dataset.skuWorkspace !== button.dataset.skuMode);
    });
    const tabs = [...document.querySelectorAll('.prep-tabs button')];
    tab.onclick = () => {
        document.querySelectorAll('main > section').forEach(section => section.hidden = section !== panel);
        tabs.forEach(button => button.setAttribute('aria-pressed', String(button === tab)));
    };
    tabs.filter(button => button !== tab).forEach(button => button.addEventListener('click', () => {
        panel.hidden = true;
        tab.setAttribute('aria-pressed', 'false');
    }));
})();
