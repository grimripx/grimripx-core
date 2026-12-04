/* Campaign ID Extractor. */
(() => {
    const get = id => document.getElementById(id);
    const panel = get('campIdPanel');
    const tab = get('campIdTab');
    const otherTabs = [...document.querySelectorAll('[data-prep-tab]')];
    const sections = [...document.querySelectorAll('main > section')];
    let ids = [];
    async function copyId(value, button) {
        await navigator.clipboard.writeText(value);
        const label = button.dataset.copyLabel || button.textContent;
        button.dataset.copyLabel = label;
        clearTimeout(button.copyTimer);
        button.textContent = 'Copied!';
        button.copyTimer = setTimeout(() => { button.textContent = label; delete button.dataset.copyLabel; }, 900);
    }
    function extract() {
        const source = get('campIdSource').value;
        const lines = source ? source.split(/\r?\n/).map(line => line.trim()).filter(Boolean) : [];
        ids = lines.map(line => line.match(/(?:^|[\s"-])(\d{5})(?=[\s"-]|$)/)?.[1] || '');
        const found = ids.filter(Boolean).length;
        get('campTotal').textContent = lines.length;
        get('campFound').textContent = found;
        get('campMissing').textContent = lines.length - found;
        const rows = get('campRows');
        rows.replaceChildren();
        lines.forEach((line, index) => {
            const row = rows.insertRow();
            [index + 1, line.replace(/"/g, '').replace(/\t/g, ' '), ids[index] || 'NOT FOUND'].forEach(value => row.insertCell().textContent = value);
            row.cells[2].className = ids[index] ? 'camp-found' : 'camp-missing';
            if (ids[index]) {
                const button = document.createElement('button');
                button.className = 'camp-smart-copy';
                button.textContent = ids[index];
                button.onclick = () => copyId(ids[index], button);
                row.cells[2].replaceChildren(button);
            }
        });
    }
    tab.onclick = () => {
        sections.forEach(section => section.hidden = section !== panel);
        otherTabs.forEach(button => button.setAttribute('aria-pressed', 'false'));
        tab.setAttribute('aria-pressed', 'true');
        extract();
    };
    otherTabs.forEach(button => button.addEventListener('click', () => {
        panel.hidden = true;
        tab.setAttribute('aria-pressed', 'false');
    }));
    get('campIdSource').oninput = extract;
    get('campExtract').onclick = extract;
    get('campClear').onclick = () => { get('campIdSource').value = ''; extract(); };
    get('campCopy').onclick = () => copyId(ids.filter(Boolean).join('\n'), get('campCopy'));
})();
