(() => {
  'use strict';

  if (typeof HTMLDialogElement === 'undefined' || !HTMLDialogElement.prototype.showModal) return;

  const previewLinks = [...document.querySelectorAll('.artlink, .feedposter, .resource-art[href$=".jpg"]')];
  if (!previewLinks.length) return;

  const items = previewLinks.map(link => {
    const card = link.closest('article');
    const isStory = link.matches('.artlink');
    const isCover = link.matches('.resource-art');
    const image = link.querySelector('img');
    return {
      source: link.href,
      thumbnail: image.currentSrc || image.src,
      title: isCover ? card.querySelector('h3').textContent.trim().replace(/^Capa\s*·\s*/u, '')
        : isStory ? card.querySelector('h3').textContent.trim() : 'Hérnia de disco',
      type: isStory ? card.querySelector('.kicker').textContent.trim() : isCover ? 'Capa de Reel' : 'Anúncio de feed',
      alternative: image.alt || link.getAttribute('aria-label').replace(/^Abrir\s*/u, ''),
    };
  });

  const symbol = path => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${path}"/></svg>`;
  const dialog = document.createElement('dialog');
  dialog.id = 'pulsar-viewer';
  dialog.className = 'pv';
  dialog.setAttribute('aria-labelledby', 'pv-title');
  dialog.innerHTML = `
    <div class="pv-frame">
      <header class="pv-head">
        <div class="pv-heading" aria-live="polite" aria-atomic="true">
          <span class="pv-type"></span><h2 id="pv-title"></h2>
        </div>
        <a class="pv-download" download>${symbol('M12 3v12m-5-5 5 5 5-5M4 16v5h16v-5')}<span>Baixar JPG</span></a>
        <button class="pv-close" type="button" aria-label="Fechar visualizador" autofocus>${symbol('M6 6l12 12M18 6 6 18')}</button>
      </header>
      <div class="pv-stage">
        <img class="pv-image" alt="" draggable="false">
        <p class="pv-error" role="status" hidden>Esta imagem está indisponível. Tente abrir novamente quando estiver online.</p>
        <span class="pv-dimensions" aria-hidden="true"></span>
      </div>
      <nav class="pv-controls" aria-label="Imagens da campanha">
        <button class="pv-arrow pv-prev" type="button" aria-label="Imagem anterior">${symbol('M14.5 5 7.5 12l7 7')}</button>
        <div class="pv-thumbs" role="group" aria-label="Escolher imagem"></div>
        <button class="pv-arrow pv-next" type="button" aria-label="Próxima imagem">${symbol('M9.5 5l7 7-7 7')}</button>
      </nav>
    </div>`;
  document.body.append(dialog);

  const title = dialog.querySelector('#pv-title');
  const type = dialog.querySelector('.pv-type');
  const stage = dialog.querySelector('.pv-stage');
  const canvas = dialog.querySelector('.pv-image');
  const dimensions = dialog.querySelector('.pv-dimensions');
  const error = dialog.querySelector('.pv-error');
  const download = dialog.querySelector('.pv-download');
  const thumbnails = dialog.querySelector('.pv-thumbs');
  const close = dialog.querySelector('.pv-close');
  const thumbButtons = [];
  let current = 0;
  let opener = null;
  let drag = null;

  items.forEach((item, index) => {
    const button = document.createElement('button');
    button.type = 'button';
    button.className = 'pv-thumb';
    button.setAttribute('aria-label', `${item.type} · ${item.title}`);
    button.title = `${item.type} · ${item.title}`;
    const image = document.createElement('img');
    image.alt = '';
    image.loading = 'lazy';
    image.src = item.thumbnail;
    button.append(image);
    button.addEventListener('click', () => select(index));
    thumbnails.append(button);
    thumbButtons.push(button);
  });

  function select(index) {
    current = (index + items.length) % items.length;
    const item = items[current];
    title.textContent = item.title;
    type.textContent = `${item.type}  /  ${String(current + 1).padStart(2, '0')} de ${String(items.length).padStart(2, '0')}`;
    dimensions.textContent = '';
    error.hidden = true;
    canvas.alt = item.alternative;
    canvas.src = item.source;
    download.href = item.source;
    download.setAttribute('aria-label', `Baixar JPG de ${item.type} · ${item.title}`);
    thumbButtons.forEach((button, i) => {
      if (i === current) button.setAttribute('aria-current', 'true');
      else button.removeAttribute('aria-current');
    });
  }

  canvas.addEventListener('load', () => {
    dimensions.textContent = `${canvas.naturalWidth} × ${canvas.naturalHeight} px`;
    error.hidden = true;
  });
  canvas.addEventListener('error', () => {
    dimensions.textContent = '';
    error.hidden = false;
  });

  function bind(link, index) {
    link.setAttribute('aria-haspopup', 'dialog');
    link.setAttribute('aria-controls', dialog.id);
    link.addEventListener('click', event => {
      if (event.defaultPrevented || event.button !== 0 || event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
      event.preventDefault();
      opener = link;
      select(index);
      if (!dialog.open) dialog.showModal();
      document.documentElement.classList.add('pv-open');
      close.focus({preventScroll: true});
    });
  }
  previewLinks.forEach(bind);
  const sequence = document.querySelector('#stories a[href$="/previa.jpg"]');
  if (sequence) bind(sequence, 0);

  close.addEventListener('click', () => dialog.close());
  dialog.querySelector('.pv-prev').addEventListener('click', () => select(current - 1));
  dialog.querySelector('.pv-next').addEventListener('click', () => select(current + 1));
  dialog.addEventListener('keydown', event => {
    const change = {ArrowLeft: current - 1, ArrowRight: current + 1, Home: 0, End: items.length - 1};
    if (event.altKey || event.ctrlKey || event.metaKey || !Object.hasOwn(change, event.key)) return;
    event.preventDefault();
    select(change[event.key]);
    if (thumbnails.contains(document.activeElement)) thumbButtons[current].focus({preventScroll: true});
  });
  dialog.addEventListener('click', event => {
    if (event.target !== dialog) return;
    const rect = dialog.getBoundingClientRect();
    if (event.clientX < rect.left || event.clientX > rect.right || event.clientY < rect.top || event.clientY > rect.bottom) dialog.close();
  });
  stage.addEventListener('pointerdown', event => {
    if (!event.isPrimary || event.pointerType === 'mouse') return;
    drag = {x: event.clientX, y: event.clientY, id: event.pointerId};
    stage.setPointerCapture(event.pointerId);
  });
  stage.addEventListener('pointercancel', () => { drag = null; });
  stage.addEventListener('pointerup', event => {
    if (!drag || event.pointerId !== drag.id) return;
    const dx = event.clientX - drag.x;
    const dy = event.clientY - drag.y;
    drag = null;
    if (Math.abs(dx) > 45 && Math.abs(dx) > 1.5 * Math.abs(dy)) select(current + (dx < 0 ? 1 : -1));
  });
  dialog.addEventListener('close', () => {
    drag = null;
    document.documentElement.classList.remove('pv-open');
    if (opener?.isConnected) opener.focus({preventScroll: true});
    opener = null;
  });
})();
