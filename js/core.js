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
    if (!coreOpen) return;

    const insideOverlay = coreOpen.overlay.contains(event.target);
    const insideTile = coreOpen.tile.contains(event.target);

    if (!insideOverlay && !insideTile) {
        closeCore();
    }
});


/* Close with Escape */

document.addEventListener('keydown', event => {
    if (event.key === 'Escape') {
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


/* Boutique registry: only explicitly added brands are Boutique. */
const boutiqueStorageKey = 'grimripx.core.boutiques.v1';
const boutiqueBrands = [];
const boutiqueKey = value => normalizeCharacter(value).replace(/[^a-z0-9]/g, '');

try {
    const saved = JSON.parse(localStorage.getItem(boutiqueStorageKey) || '[]');
    if (Array.isArray(saved)) {
        saved.forEach(value => {
            if (typeof value === 'string' && boutiqueKey(value) && !boutiqueBrands.some(brand => boutiqueKey(brand) === boutiqueKey(value))) {
                boutiqueBrands.push(value);
            }
        });
    }
} catch (error) {
    console.warn('Boutique registry could not be loaded.', error);
}

function updateBrandType() {
    const value = $('brand').value.trim();
    const indicator = $('brandType');
    const isBoutique = boutiqueBrands.some(brand => boutiqueKey(brand) === boutiqueKey(value));
    indicator.textContent = value ? (isBoutique ? 'BOUTIQUE' : 'STANDARD') : '';
    indicator.dataset.type = value ? (isBoutique ? 'boutique' : 'standard') : '';
}

function renderBoutiques() {
    const query = boutiqueKey($('boutiqueSearch').value);
    const rows = $('boutiqueRows');
    rows.replaceChildren();
    boutiqueBrands.filter(brand => boutiqueKey(brand).includes(query)).forEach(brand => {
        const row = rows.insertRow();
        row.insertCell().textContent = brand;
        row.insertCell().textContent = 'BOUTIQUE';
    });
    if (!rows.children.length) {
        const cell = rows.insertRow().insertCell();
        cell.colSpan = 2;
        cell.textContent = query ? 'No matching brands' : 'No boutique brands added yet';
    }
}

/* Add one or many brands, preserving the existing registry. */
function addBoutique() {
    const input = $('boutiqueNew');
    const values = input.value.split(/\r\n|\n|\r/)
        .map(value => value.trim().toUpperCase())
        .filter(value => boutiqueKey(value));
    const existing = new Set(boutiqueBrands.map(boutiqueKey));
    let added = 0;
    let skipped = 0;

    for (const value of values) {
        const key = boutiqueKey(value);
        if (existing.has(key)) {
            skipped++;
            continue;
        }
        existing.add(key);
        boutiqueBrands.push(value);
        added++;
    }

    if (!values.length) return;

    const message = `${added} added · ${skipped} duplicate(s) skipped`;
    try {
        localStorage.setItem(boutiqueStorageKey, JSON.stringify(boutiqueBrands));
        $('boutiqueMessage').textContent = message;
    } catch (error) {
        $('boutiqueMessage').textContent = message + ' · Unable to save; session only';
    }

    input.value = '';
    $('boutiqueSearch').value = '';
    renderBoutiques();
    updateBrandType();
}

$('boutiqueSearch').addEventListener('input', renderBoutiques);
$('boutiqueAdd').addEventListener('click', addBoutique);
$('boutiqueNew').addEventListener('keydown', event => {
    if (event.key === 'Enter' && !event.isComposing && (event.ctrlKey || event.metaKey)) {
        event.preventDefault();
        addBoutique();
    }
});
$('brand').addEventListener('input', updateBrandType);
$('clear').addEventListener('click', updateBrandType);
renderBoutiques();
updateBrandType();
