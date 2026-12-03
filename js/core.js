/* Floating reference modules and persistent brand characters. */
const coreTiles = [...document.querySelectorAll('.core-tile')];
let coreOpen = null;
function closeCore(immediate = false) {
    if (!coreOpen) return;

    const { tile, body, overlay, button } = coreOpen;

    if (overlay.classList.contains('is-closing')) {
        if (immediate !== true) return;
    }

    function finishClose() {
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

    overlay.classList.add('is-closing');
    tile.classList.remove('is-active');

    overlay.addEventListener('animationend', event => {
        if (
            event.target === overlay &&
            event.animationName === 'core-exit'
        ) {
            finishClose();
        }
    }, { once: true });
}
coreTiles.forEach((tile, index) => {
    const button = tile.querySelector('.fold-toggle');
    const body = document.getElementById(button.getAttribute('aria-controls'));
    const label = button.querySelector('span').textContent.trim();
    const icons = ['◈', '▤', 'Aa', '☰', '⌬', 'Äa', '↔'];
    const number = String(index + 1).padStart(2, '0');
    button.innerHTML = `
        <span class="core-meta">${number} / MOD</span>
        <span class="core-arrow">↗</span>
        <span class="core-symbol" aria-hidden="true">${icons[index]}</span>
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
        if (same) return;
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
        meta.textContent = index === 5 ? '06 / CHARACTER REGISTRY' : '⌬ MODULE / ACTIVE';
        const title = document.createElement('h3');
        title.textContent = label;
        heading.append(meta, title);
        header.append(heading, close);
        close.onclick = closeCore;
        overlay.append(header, body);
        tile.classList.add('is-active');
        document.querySelector('#studio .layout').append(overlay);
        body.hidden = false;
        button.setAttribute('aria-expanded', 'true');
        button.querySelector('.core-arrow').textContent = '↙';
        coreOpen = { tile, body, overlay, button };
    }, true);
});
document.addEventListener('click', event => {
    if (coreOpen && !coreOpen.overlay.contains(event.target) && !coreOpen.tile.contains(event.target)) {
        closeCore();
    }
});
document.addEventListener('keydown', event => {
    if (event.key === 'Escape') closeCore();
});
const characters = ['LANCÔME','ESTĒE LAUDER','CLÉ DE PEAU BEAUTÉ','KÉRASTASE','FITFLOP™','HERMÈS','HÄFELE','KIEHL‘S','KOSÉ','MAISON KITSUNÉ','DECORTÉ','COMME DES GARÇONS PLAY','RENÉ CAOVILLA','SAMSØE SAMSØE'];
const characterStorageKey = 'grimripx.core.characters.v1';
try {
    const saved = JSON.parse(localStorage.getItem(characterStorageKey) || '[]');
    if (Array.isArray(saved)) {
        for (const value of saved) {
            if (typeof value === 'string' && !characters.includes(value)) characters.push(value);
        }
    }
} catch (error) {
    console.warn('Brand characters could not be loaded.', error);
}
const normalizeCharacter = value => value.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/ø/g, 'o');
function renderCharacters() {
    const query = normalizeCharacter(document.getElementById('characterSearch').value);
    const rows = document.getElementById('characterRows');
    rows.replaceChildren();
    characters.filter(value => normalizeCharacter(value).includes(query)).forEach(value => {
        const row = rows.insertRow();
        const lower = value.toLowerCase();
        const proper = lower.replace(/(^|[\s\-‘’'])\p{L}/gu, match => match.toUpperCase());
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
document.getElementById('characterSearch').oninput = renderCharacters;
document.getElementById('characterAdd').onclick = () => {
    const input = document.getElementById('characterNew');
    const value = input.value.trim().toUpperCase();
    if (value && !characters.includes(value)) {
        characters.push(value);
        try {
            localStorage.setItem(characterStorageKey, JSON.stringify(characters));
        } catch (error) {
            toast('Unable to save brand characters');
        }
    }
    input.value = '';
    document.getElementById('characterSearch').value = '';
    renderCharacters();
};
document.getElementById('characterNew').onkeydown = event => {
    if (event.key === 'Enter') document.getElementById('characterAdd').click();
};
renderCharacters();

document.querySelectorAll("[data-tab]").forEach(button => {
    button.addEventListener("click", closeCore);
});
