/* Floating reference modules and persistent brand characters. */
const coreTiles = [...document.querySelectorAll('.core-tile')];
let coreOpen = null;
function closeCore() {
    if (!coreOpen) return;
    const { tile, body, overlay, button } = coreOpen;
    body.hidden = true;
    tile.append(body);
    overlay.remove();
    button.setAttribute('aria-expanded', 'false');
    button.querySelector('.core-arrow').textContent = '↗';
    coreOpen = null;
}
coreTiles.forEach(tile => {
    const button = tile.querySelector('.fold-toggle');
    const body = document.getElementById(button.getAttribute('aria-controls'));
    button.onclick = null;
    button.addEventListener('click', event => {
        event.stopImmediatePropagation();
        const same = coreOpen?.tile === tile;
        closeCore();
        if (same) return;
        const overlay = document.createElement('div');
        overlay.className = 'core-float';
        const close = document.createElement('button');
        close.textContent = '↙ Close';
        close.onclick = closeCore;
        overlay.append(close, body);
        document.querySelector('#studio .layout').append(overlay);
        body.hidden = false;
        button.setAttribute('aria-expanded', 'true');
        button.querySelector('.core-arrow').textContent = '↙';
        coreOpen = { tile, body, overlay, button };
    }, true);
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
