/* Shared CRT confirmation for Data Nexus records. */
(() => {
    const dialog = document.createElement('dialog');
    dialog.id = 'nexusDialog';
    dialog.setAttribute('aria-labelledby', 'nexusHeading');
    dialog.innerHTML = `
        <div class="mod-frame">
            <div class="mod-meta"><span id="nexusSource"></span><span>DATA NEXUS</span></div>
            <div class="mod-shell"><div class="mod-inner">
                <div class="mod-meta"><span>⌬ SYSTEM / DATA OVERRIDE</span><button id="modClose" aria-label="Cancel">×</button></div>
                <div class="mod-line"></div>
                <h2 id="nexusHeading"></h2>
                <div class="mod-brand" id="nexusName"></div>
                <small id="nexusDetail"></small>
                <p id="modDescription" role="status"></p>
                <div id="modActions"><button id="modCancel">CANCEL</button><button id="modConfirm">PURGE</button></div>
                <div id="modProgress" hidden><span></span></div>
            </div></div>
            <div class="mod-meta"><span>▰ ▰ ▰ ▱ ▱</span><span id="nexusStatus"></span></div>
        </div>`;
    document.body.append(dialog);
    const get = id => dialog.querySelector('#' + id);
    let pending, busy = false, closing = false;
    function close() {
        if (closing) return;
        closing = true;
        dialog.classList.add('mod-closing');
        setTimeout(() => {
            dialog.close();
            pending = null;
            busy = closing = false;
        }, 180);
    }
    function cancel() {
        if (!busy) close();
    }
    window.nexusPurge = options => {
        if (dialog.open) return;
        pending = options;
        busy = closing = false;
        dialog.className = '';
        get('nexusSource').textContent = 'SYS:// ' + options.source;
        get('nexusHeading').textContent = options.duplicate ? '// PURGE DUPLICATE?' : '// PURGE DATA?';
        get('nexusName').textContent = options.name;
        get('nexusDetail').textContent = options.detail || '';
        get('modDescription').textContent = options.duplicate ? 'Remove duplicate SKU. Original entry will be preserved.' : 'Remove this record from CMS Data Prep. This operation cannot be undone.';
        get('nexusStatus').textContent = 'AWAITING INPUT';
        get('modActions').hidden = false;
        get('modProgress').hidden = true;
        get('modClose').disabled = false;
        dialog.showModal();
        get('modCancel').focus();
    };
    get('modClose').onclick = get('modCancel').onclick = cancel;
    dialog.addEventListener('cancel', event => {
        event.preventDefault();
        cancel();
    });
    dialog.addEventListener('click', event => {
        if (event.target === dialog) cancel();
    });
    get('modConfirm').onclick = () => {
        if (busy || closing || !pending) return;
        busy = true;
        get('modClose').disabled = true;
        get('modActions').hidden = true;
        get('modProgress').hidden = false;
        get('nexusHeading').textContent = pending.duplicate ? '// PURGING SKU...' : '// PURGING DATA...';
        get('modDescription').textContent = 'Removing record from active workspace.';
        get('nexusStatus').textContent = 'EXECUTING OVERRIDE';
        setTimeout(() => {
            try {
                pending.action();
                dialog.classList.add('mod-done');
                get('nexusHeading').textContent = pending.duplicate ? '// DUPLICATE PURGED' : '// DATA PURGED';
                get('modDescription').textContent = '✓ Record successfully removed.';
                get('nexusStatus').textContent = 'OPERATION COMPLETE';
                get('modProgress').hidden = true;
                setTimeout(close, 900);
            } catch (error) {
                get('nexusHeading').textContent = '// PURGE FAILED';
                get('modDescription').textContent = 'Unable to complete operation.';
                get('modProgress').hidden = true;
                get('modClose').disabled = false;
                busy = false;
            }
        }, 650);
    };
})();
