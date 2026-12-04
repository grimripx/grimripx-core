/* Floating reference modules and persistent brand characters. */

const coreTiles = [...document.querySelectorAll('.core-tile')];

let coreOpen = null;
let coreCloseTimer = null;


/* Close floating module */

function closeCore(immediate = false) {
    if (!coreOpen) return;

    const current = coreOpen;
    const { tile, body, overlay, button } = current;

    function finishClose() {
        if (coreOpen !== current) return;

        clearTimeout(coreCloseTimer);
        coreCloseTimer = null;

        body.hidden = true;
        tile.append(body);
        overlay.remove();

        tile.classList.remove('is-active');

        button.setAttribute('aria-expanded', 'false');
        button.querySelector('.core-arrow').textContent = '↗';

        coreOpen = null;
    }

    if (immediate === true) {
        finishClose();
        return;
    }

    if (overlay.classList.contains('is-closing')) {
        return;
    }

    overlay.classList.add('is-closing');
    tile.classList.remove('is-active');

    coreCloseTimer = setTimeout(finishClose, 250);
}


/* Initialize floating module tiles */

coreTiles.forEach((tile, index) => {
    const button = tile.querySelector('.fold-toggle');

    const body = document.getElementById(
        button.getAttribute('aria-controls')
    );

    const label = button.querySelector('span').textContent.trim();

    const icons = [
        '◈',
        '▤',
        'Aa',
        '☰',
        '⌬',
        'Äa',
        '↔',
        '◇'
    ];

    const number = String(index + 1).padStart(2, '0');

    button.innerHTML = `
        <span class="core-meta">${number} / MOD</span>
        <span class="core-arrow">↗</span>
        <span class="core-symbol" aria-hidden="true">
            ${icons[index]}
        </span>
        <span class="core-label"></span>
    `;

    button.querySelector('.core-label').textContent = label;

    button.onclick = null;

    button.addEventListener('click', event => {
        event.stopImmediatePropagation();

        const same = coreOpen?.tile === tile;

        if (same) {
            closeCore();
            return;
        }

        closeCore(true);

        const overlay = document.createElement('div');
        overlay.className = 'core-float';

        const close = document.createElement('button');

        close.textContent = '↙';
        close.type = 'button';
        close.className = 'core-close';
        close.setAttribute('aria-label', 'Close module');

        const header = document.createElement('div');
        header.className = 'core-float-header';

        const heading = document.createElement('div');

        const meta = document.createElement('div');
        meta.className = 'core-meta';

        meta.textContent = `${number} / CHROMES / ACTIVE`;

        const title = document.createElement('h3');
        title.textContent = label;

        heading.append(meta, title);
        header.append(heading, close);

        close.addEventListener('click', event => {
            event.preventDefault();
            event.stopPropagation();

            closeCore();
        });

        overlay.append(header, body);

        tile.classList.add('is-active');

        document.querySelector('#studio .layout').append(overlay);

        body.hidden = false;

        button.setAttribute('aria-expanded', 'true');
        button.querySelector('.core-arrow').textContent = '↙';

        coreOpen = {
            tile,
            body,
            overlay,
            button
        };

    }, true);
});


/* Close when clicking outside the floating panel */

document.addEventListener('click', event => {
    if (!coreOpen || document.getElementById("registryDialog")?.contains(event.target)) return;

    const insideOverlay = coreOpen.overlay.contains(event.target);
    const insideTile = coreOpen.tile.contains(event.target);

    if (!insideOverlay && !insideTile) {
        closeCore();
    }
});


/* Close with Escape */

document.addEventListener('keydown', event => {
    if (event.key === 'Escape' && !document.getElementById('registryDialog')?.open) {
        closeCore();
    }
});


/* Brand characters */

const characters = [
    'LANCÔME',
    'ESTĒE LAUDER',
    'CLÉ DE PEAU BEAUTÉ',
    'KÉRASTASE',
    'FITFLOP™',
    'HERMÈS',
    'HÄFELE',
    'KIEHL‘S',
    'KOSÉ',
    'MAISON KITSUNÉ',
    'DECORTÉ',
    'COMME DES GARÇONS PLAY',
    'RENÉ CAOVILLA',
    'SAMSØE SAMSØE'
];

const characterStorageKey = 'grimripx.core.characters.v1';


/* Load saved brand characters */

try {
    const saved = JSON.parse(
        localStorage.getItem(characterStorageKey) || '[]'
    );

    if (Array.isArray(saved)) {
        for (const value of saved) {
            if (
                typeof value === 'string' &&
                !characters.includes(value)
            ) {
                characters.push(value);
            }
        }
    }

} catch (error) {
    console.warn(
        'Brand characters could not be loaded.',
        error
    );
}


/* Normalize characters for search */

const normalizeCharacter = value => value
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/ø/g, 'o');


/* Render brand character table */

function renderCharacters() {
    const query = normalizeCharacter(
        document.getElementById('characterSearch').value
    );

    const rows = document.getElementById('characterRows');

    rows.replaceChildren();

    characters
        .filter(value => normalizeCharacter(value).includes(query))
        .forEach(value => {
            const row = rows.insertRow();

            const lower = value.toLowerCase();

            const proper = lower.replace(
                /(^|[\s\-‘’'])\p{L}/gu,
                match => match.toUpperCase()
            );

            [value, lower, proper].forEach(text => {
                const cell = row.insertCell();

                cell.textContent = text;

                cell.onclick = async () => {
                    await copy(text);

                    cell.classList.add('character-copied');
                    cell.textContent = 'Copied!';

                    setTimeout(() => {
                        cell.textContent = text;
                        cell.classList.remove('character-copied');
                    }, 900);
                };
            });
        });
}


/* Search brand characters */

document.getElementById('characterSearch').oninput =
    renderCharacters;


/* Add new brand characters */

document.getElementById('characterAdd').onclick = () => {
    const input = document.getElementById('characterNew');

    const value = input.value.trim().toUpperCase();

    if (value && !characters.includes(value)) {
        characters.push(value);

        try {
            localStorage.setItem(
                characterStorageKey,
                JSON.stringify(characters)
            );

        } catch (error) {
            toast('Unable to save brand characters');
        }
    }

    input.value = '';

    document.getElementById('characterSearch').value = '';

    renderCharacters();
};


/* Add brand using Enter */

document.getElementById('characterNew').onkeydown = event => {
    if (event.key === 'Enter') {
        document.getElementById('characterAdd').click();
    }
};


renderCharacters();


/* Close floating module when switching main tabs */

document.querySelectorAll('[data-tab]').forEach(button => {
    button.addEventListener('click', () => {
        closeCore(true);
    });
});


/* Brand registry: migrate existing Boutique data once, then persist both types. */
const registryKey = 'grimripx.core.brands.v1';
const legacyRegistryKey = 'grimripx.core.boutiques.v1';
const registryTypeKey = 'grimripx.core.brand-type.v1';
const brandKey = value => normalizeCharacter(value).replace(/[^a-z0-9]/g, '');
const defaultShops = [
    'POWERBUY', 'SUPERSPORTS', "PET'N ME", 'KIS', 'CENTRAL EDITION',
    'CENTRAL LIFE AT HOME', 'SUNGLASS HUT', 'CLUB21', 'FIFTHN', 'TOPS'
];
let registry = [];
let activationType = 'BOUTIQUE';
let registryFilter = 'ALL';

function saveRegistry(next) {
    localStorage.setItem(registryKey, JSON.stringify(next));
    registry = next;
}

try {
    const stored = localStorage.getItem(registryKey);
    if (stored !== null) {
        registry = JSON.parse(stored);
        if (!Array.isArray(registry)) throw new Error('Invalid registry');
    } else {
        const legacy = JSON.parse(localStorage.getItem(legacyRegistryKey) || '[]');
        const migrated = new Map();
        for (const name of legacy) {
            if (typeof name === 'string' && brandKey(name)) {
                migrated.set(brandKey(name), { name, type: 'BOUTIQUE' });
            }
        }
        // Explicitly supplied Shop names take priority over legacy classification.
        for (const name of defaultShops) {
            migrated.set(brandKey(name), { name, type: 'SHOP' });
        }
        registry = [...migrated.values()];
        saveRegistry(registry);
    }
    activationType = localStorage.getItem(registryTypeKey) === 'SHOP' ? 'SHOP' : 'BOUTIQUE';
} catch (error) {
    $('boutiqueMessage').textContent = 'Registry storage unavailable. Check browser storage.';
    console.warn(error);
}

function updateBrandType() {
    const value = $('brand').value.trim();
    const type = registry.find(item => brandKey(item.name) === brandKey(value))?.type || 'STANDARD';
    $('brandType').textContent = value ? type : '';
    $('brandType').dataset.type = value ? type.toLowerCase() : '';
}

function renderRegistry() {
    const query = brandKey($('boutiqueSearch').value);
    const rows = $('boutiqueRows');
    rows.replaceChildren();
    for (const item of [...registry].sort((a, b) => a.name.localeCompare(b.name, 'en', { sensitivity: 'base' }))) {
        if (!brandKey(item.name).includes(query) || (registryFilter !== 'ALL' && item.type !== registryFilter)) continue;
        const row = rows.insertRow();
        row.insertCell().textContent = item.name;
        const actions = document.createElement('div');
        actions.className = 'boutique-row-actions';
        const status = document.createElement('span');
        status.dataset.type = item.type.toLowerCase();
        status.textContent = item.type;
        const button = document.createElement('button');
        button.type = 'button';
        button.className = 'boutique-delete';
        button.textContent = '⌬ DEACTIVE';
        button.setAttribute('aria-label', `Deactivate ${item.name}`);
        button.addEventListener('click', () => openRegistryDialog(item));
        actions.append(status, button);
        row.insertCell().append(actions);
    }
    if (!rows.children.length) {
        const cell = rows.insertRow().insertCell();
        cell.colSpan = 2;
        cell.textContent = 'No matching MODs';
    }
    $('registryCount').textContent = `TOTAL ${registry.length} · BOUTIQUE ${registry.filter(item => item.type === 'BOUTIQUE').length} · SHOP ${registry.filter(item => item.type === 'SHOP').length}`;
}

function activateBrands() {
    const input = $('boutiqueNew');
    const values = input.value.split(/\r\n|\n|\r/).map(value => value.trim().toUpperCase()).filter(brandKey);
    if (!values.length) return;
    const next = [...registry];
    const existing = new Set(next.map(item => brandKey(item.name)));
    let added = 0;
    for (const name of values) {
        const key = brandKey(name);
        if (existing.has(key)) continue;
        existing.add(key);
        next.push({ name, type: activationType });
        added++;
    }
    try {
        saveRegistry(next);
        $('boutiqueMessage').textContent = `${added} MOD ACTIVATED · ${values.length - added} duplicate(s) skipped`;
        input.value = '';
        $('boutiqueSearch').value = '';
        renderRegistry();
        updateBrandType();
    } catch (error) {
        $('boutiqueMessage').textContent = 'Activation failed · Unable to save registry';
    }
}

function selectRegistryControl(id, value) {
    $(id).querySelectorAll('button').forEach(button => {
        button.setAttribute('aria-pressed', String(button.dataset.type === value));
    });
}

$('registryType').addEventListener('click', event => {
    const button = event.target.closest('button[data-type]');
    if (!button) return;
    activationType = button.dataset.type;
    selectRegistryControl('registryType', activationType);
    try { localStorage.setItem(registryTypeKey, activationType); } catch (error) { console.warn(error); }
});
$('registryFilter').addEventListener('click', event => {
    const button = event.target.closest('button[data-type]');
    if (!button) return;
    registryFilter = button.dataset.type;
    selectRegistryControl('registryFilter', registryFilter);
    renderRegistry();
});
$('boutiqueSearch').addEventListener('input', renderRegistry);
$('boutiqueAdd').addEventListener('click', activateBrands);
$('boutiqueNew').addEventListener('keydown', event => {
    if (event.key === 'Enter' && !event.isComposing && !event.shiftKey) {
        event.preventDefault();
        activateBrands();
    }
});
$('brand').addEventListener('input', updateBrandType);
$('clear').addEventListener('click', updateBrandType);
selectRegistryControl('registryType', activationType);
renderRegistry();
updateBrandType();

/* Native modal focus management, custom CRT animation and confirmation UI. */
const registryDialog = document.createElement('dialog');
registryDialog.id = 'registryDialog';
registryDialog.setAttribute('aria-labelledby', 'modHeading');
registryDialog.innerHTML = `
    <div class="mod-frame">
        <div class="mod-meta"><span>SYS:// BRAND_REGISTRY</span><span>MOD_08</span></div>
        <div class="mod-shell">
            <div class="mod-inner">
                <div class="mod-meta"><span>⌬ SYSTEM / OVERRIDE</span><button type="button" id="modClose" aria-label="Cancel">×</button></div>
                <div class="mod-line"></div>
                <h2 id="modHeading">DEACTIVATE MOD?</h2>
                <div class="mod-brand"><span id="modName"></span> <span id="modType"></span></div>
                <p id="modDescription" role="status"></p>
                <div id="modActions">
                    <button type="button" id="modCancel">CANCEL</button>
                    <button type="button" id="modConfirm">DEACTIVATE</button>
                </div>
                <div id="modProgress" hidden><span></span></div>
            </div>
        </div>
        <div class="mod-meta"><span>▰ ▰ ▰ ▱ ▱</span><span id="modStatus">AWAITING INPUT</span></div>
    </div>`;
document.body.append(registryDialog);
let selectedMod = null;
let modBusy = false;
let modClosing = false;

function openRegistryDialog(item) {
    if (registryDialog.open) return;
    selectedMod = item;
    modBusy = false;
    modClosing = false;
    registryDialog.className = '';
    $('modHeading').textContent = 'DEACTIVATE MOD?';
    $('modName').textContent = item.name;
    $('modType').textContent = `/ ${item.type}`;
    $('modType').dataset.type = item.type.toLowerCase();
    $('modDescription').textContent = 'Remove this MOD from the active registry. Classification will revert to STANDARD.';
    $('modStatus').textContent = 'AWAITING INPUT';
    $('modActions').hidden = false;
    $('modProgress').hidden = true;
    $('modClose').disabled = false;
    registryDialog.showModal();
    $('modCancel').focus();
}

function closeRegistryDialog() {
    if (modClosing || !registryDialog.open) return;
    modClosing = true;
    registryDialog.classList.add('mod-closing');
    setTimeout(() => {
        registryDialog.close();
        modBusy = false;
        modClosing = false;
        selectedMod = null;
    }, 180);
}

function cancelRegistryDialog() {
    if (!modBusy) closeRegistryDialog();
}

$('modCancel').addEventListener('click', cancelRegistryDialog);
$('modClose').addEventListener('click', cancelRegistryDialog);
registryDialog.addEventListener('cancel', event => {
    event.preventDefault();
    cancelRegistryDialog();
});
registryDialog.addEventListener('click', event => {
    if (event.target === registryDialog) cancelRegistryDialog();
});
$('modConfirm').addEventListener('click', () => {
    if (modBusy || modClosing || !selectedMod) return;
    modBusy = true;
    $('modClose').disabled = true;
    $('modActions').hidden = true;
    $('modProgress').hidden = false;
    $('modHeading').textContent = 'DEACTIVATING...';
    $('modDescription').textContent = 'Disconnecting MOD from registry.';
    $('modStatus').textContent = 'EXECUTING OVERRIDE';
    setTimeout(() => {
        try {
            saveRegistry(registry.filter(item => brandKey(item.name) !== brandKey(selectedMod.name)));
            renderRegistry();
            updateBrandType();
            $('boutiqueMessage').textContent = `${selectedMod.name} · MOD DEACTIVATED`;
            registryDialog.classList.add('mod-done');
            $('modHeading').textContent = 'MOD DEACTIVATED';
            $('modType').textContent = '/ STANDARD';
            $('modType').dataset.type = 'standard';
            $('modDescription').textContent = '✓ Registry successfully updated.';
            $('modStatus').textContent = 'OPERATION COMPLETE';
            $('modProgress').hidden = true;
            setTimeout(closeRegistryDialog, 900);
        } catch (error) {
            $('modHeading').textContent = 'OVERRIDE FAILED';
            $('modDescription').textContent = 'Unable to save registry. No changes committed.';
            $('modStatus').textContent = 'RETRY OR CANCEL';
            $('modProgress').hidden = true;
            $('modActions').hidden = false;
            $('modClose').disabled = false;
            modBusy = false;
        }
    }, 650);
});
