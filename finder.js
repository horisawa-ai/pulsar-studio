(() => {
  'use strict';

  const trigger = document.querySelector('[data-finder-open]');
  if (!trigger || typeof HTMLDialogElement === 'undefined') return;

  // Arquivos relativos à Central. Destinos que começam por # abrem o trecho da página.
  const materials = [
    ['Kit de publicação', 'Campanha · ZIP', 'materiais-pulsar.zip', 'pacote completo materiais download baixar tudo'],
    ['Story 1 · A pergunta', 'Stories · JPG', 'stories/01.jpg', 'story stories história histórias 01 abertura galaxia vaso pergunta', 'stories/01-mini.webp'],
    ['Story 2 · O enquadramento', 'Stories · JPG', 'stories/02.jpg', 'story stories história histórias 02 segundo enquadramento comparacao galaxia vaso', 'stories/02-mini.webp'],
    ['Story 3 · O convite', 'Stories · JPG', 'stories/03.jpg', 'story stories história histórias 03 terceiro cta oferta convite adesivo link', 'stories/03-mini.webp'],
    ['Anúncio da hérnia de disco', 'Feed · JPG', 'anuncio-feed.jpg', 'arte feed meta ads anuncio fisio hernia vertebra', 'anuncio-feed-mini.webp'],
    ['Roteiro da intro', 'Roteiro · PDF', 'intro-pulsar.pdf', 'abertura intro seedance roteiro prompt tres cenas onde eu ponho a camera', 'intro-pulsar-mini.webp'],
    ['Prompt 1 · O aro', 'Intro · 00–10 s', '#prompt-1', 'prompt 01 primeiro aro metal renan seedance enquadramento'],
    ['Prompt 2 · O vaso', 'Intro · 10–20 s', '#prompt-2', 'prompt 02 segundo vaso hemacia sangue macro seedance'],
    ['Prompt 3 · A tela', 'Intro · 20–30 s', '#prompt-3', 'prompt 03 terceiro tela monitor estudio seedance'],
    ['Capa de Consultório', 'Capa de Reel · JPG', 'capas/consultorio.jpg', 'capas consultorio médico jaleco', 'capas/consultorio-mini.webp'],
    ['Capa de Universo', 'Capa de Reel · JPG', 'capas/universo.jpg', 'capas universo galaxia', 'capas/universo-mini.webp'],
    ['Pacote de capas', 'Biblioteca · ZIP', 'capas-pulsar.zip', 'capas reel lote pacote consultorio universo'],
    ['Prévia dos três Stories', 'Sequência · JPG', 'stories/previa.jpg', 'stories story história histórias sequencia ordem previa tres telas'],
    ['Texto do anúncio da hérnia', 'Feed · Texto para copiar', '#texto-feed', 'anuncio meta legenda hernia copy feed texto'],
    ['Todos os prompts da intro', 'Intro · TXT', 'prompts-intro.txt', 'prompt prompts seedance arquivo copiar baixar texto'],
    ['Textos da campanha', 'Campanha · TXT', 'textos-campanha.txt', 'copy legenda anuncio textos campanha'],
    ['Direção da campanha', 'Guia · PDF', 'guia-pulsar.pdf', 'guia direcao estrategia producao', 'guia-pulsar-mini.webp'],
    ['Biblioteca de 62 skills', 'Biblioteca · Índice', 'biblioteca.html', 'metodo skills estrategia indice autores'],
    ['Mapa de skills', 'Biblioteca · XLSX', 'mapa-skills.xlsx', 'planilha excel skills mapa metodos'],
    ['Skill de marketing da Pulsar', 'Biblioteca · ZIP', 'pulsar-marketing.zip', 'skill pacote marketing'],
  ];
  const icons = {
    file:'<path d="M6 3h8l4 4v14H6zM14 3v5h4M9 13h6m-6 4h5"/>',
    search:'<circle cx="10.4" cy="10.4" r="6.6"/><path d="m15.3 15.3 5.1 5.1"/>',
    close:'<path d="m6 6 12 12m0-12L6 18"/>',
    arrow:'<path d="m5 12 4 4 10-10"/>',
  };
  function icon(key) {
    return '<svg class="i" viewBox="0 0 24 24" aria-hidden="true">' + icons[key] + '</svg>';
  }
  function normalize(value) {
    return value.normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase()
      .replace(/\b0+(?=\d)/g,'').replace(/[^a-z0-9]+/g,' ').trim();
  }
  const entries = materials.map(([title, group, source, aliases, thumb], index) => {
    const local = source.startsWith('#');
    return { title, group, source, thumb, index, local, href: local ? source : './assets/' + source,
      key: normalize(title), terms: normalize([title, group, aliases].join(' ')) };
  });

  const dialog = document.createElement('dialog');
  dialog.id = 'pulsar-finder';
  dialog.lang = 'pt-BR';
  dialog.setAttribute('aria-labelledby','finder-heading');
  dialog.innerHTML = '<div class="finder-head"><h2 id="finder-heading">Buscar materiais</h2>' +
    '<button class="finder-close" type="button" aria-label="Fechar busca">' + icon('close') + '</button></div>' +
    '<label class="finder-searchline">' + icon('search') +
    '<input type="search" aria-label="Nome ou assunto do material" role="combobox" aria-autocomplete="list" aria-haspopup="listbox" aria-expanded="true" aria-controls="finder-results" placeholder="Buscar por assunto ou arquivo…" autocomplete="off" spellcheck="false"></label>' +
    '<p class="finder-count" aria-live="polite" aria-atomic="true"></p>' +
    '<ul id="finder-results" class="finder-list" role="listbox" aria-label="Materiais encontrados"></ul>' +
    '<p class="finder-empty" hidden>Tente uma palavra como “hérnia”, “story” ou “prompt”.</p>' +
    '<div class="finder-actions"><span class="finder-keys" aria-hidden="true"><kbd>↑</kbd> <kbd>↓</kbd> navegar &nbsp; <kbd>↵</kbd> escolher</span>' +
    '<a class="finder-action finder-download" download></a><a class="finder-action finder-main"></a></div>';
  document.body.append(dialog);

  const input = dialog.querySelector('input'), list = dialog.querySelector('.finder-list');
  const count = dialog.querySelector('.finder-count'), empty = dialog.querySelector('.finder-empty');
  const primary = dialog.querySelector('.finder-main'), download = dialog.querySelector('.finder-download');
  const close = dialog.querySelector('.finder-close');
  let shown = [], selected = 0, opener = null, destinationFocus = null;

  function rank(entry, tokens, query) {
    if (!tokens.length) return 0;
    const terms = entry.terms.split(' ');
    if (!tokens.every(t => terms.some(w => /^\d+$/.test(t) ? w === t : w.startsWith(t)))) return -1;
    if (entry.key === query) return 100;
    if (entry.key.startsWith(query + ' ') || entry.key === query) return 75;
    return tokens.reduce((score,t) => score + (entry.key.includes(t) ? 3 : 1), 0);
  }
  function setCurrent(index, scroll) {
    selected = index;
    const entry = shown[index];
    Array.from(list.children).forEach((li, i) => li.setAttribute('aria-selected',String(i === index)));
    if (!entry) {
      input.removeAttribute('aria-activedescendant');
      primary.hidden = download.hidden = true;
      return;
    }
    const row = list.children[index];
    input.setAttribute('aria-activedescendant',row.id);
    if (scroll) row.scrollIntoView({ block:'nearest' });
    const isDownload = /\.(zip|xlsx|txt)$/i.test(entry.source);
    primary.hidden = false;
    primary.href = entry.href;
    primary.removeAttribute('download');
    primary.removeAttribute('target');
    primary.removeAttribute('rel');
    primary.textContent = entry.local ? 'Ver na página' : (isDownload ? 'Baixar arquivo' : 'Abrir material');
    if (isDownload) primary.setAttribute('download','');
    else if (!entry.local) { primary.target='_blank'; primary.rel='noopener'; }
    download.hidden = entry.local || isDownload || entry.source.endsWith('.html');
    download.href = entry.href;
    download.textContent = 'Baixar arquivo';
  }
  function render() {
    const query = normalize(input.value);
    const tokens = query ? query.split(' ') : [];
    shown = entries.map(entry => [entry,rank(entry,tokens,query)])
      .filter(([,score]) => score >= 0)
      .sort(([a,x],[b,y]) => y-x || a.index-b.index).map(([entry]) => entry);
    const fragment = document.createDocumentFragment();
    shown.forEach((entry, index) => {
      const li = document.createElement('li');
      li.id='finder-option-'+entry.index;
      li.className='finder-option';
      li.setAttribute('role','option');
      li.dataset.index=index;
      const thumb = document.createElement('span');
      thumb.className='finder-thumb'; thumb.setAttribute('aria-hidden','true');
      if (entry.thumb) {
        const image=document.createElement('img'); image.alt=''; image.src='./assets/'+entry.thumb;
        thumb.append(image);
      } else thumb.innerHTML=icon('file');
      const lines=document.createElement('span'); lines.className='finder-lines';
      const title=document.createElement('span'); title.className='finder-title'; title.textContent=entry.title;
      const subtitle=document.createElement('span'); subtitle.className='finder-type'; subtitle.textContent=entry.group;
      lines.append(title,subtitle);
      const arrow=document.createElement('span');arrow.className='finder-arrow';arrow.innerHTML=icon('arrow');
      li.append(thumb,lines,arrow);
      fragment.append(li);
    });
    list.replaceChildren(fragment);
    count.textContent = shown.length===0 ? 'Nenhum material encontrado.' :
      shown.length===1 ? '1 material' : shown.length+' materiais';
    empty.hidden = shown.length>0;
    list.scrollTop=0; setCurrent(0,false);
  }
  function openFinder() {
    if (dialog.open || document.querySelector('dialog[open]')) return;
    opener=document.activeElement instanceof HTMLElement ? document.activeElement : trigger;
    destinationFocus=null;
    input.value=''; render(); dialog.showModal(); input.focus();
  }
  function hideFinder() { if (dialog.open) dialog.close(); }
  function revealedDetail(entry) {
    const text=document.getElementById(entry.source.slice(1));
    if (!text) return;
    const details=text.closest('details');
    if (details) details.open=true;
    const control=details?.querySelector('summary') || document.querySelector('[data-copy-target="'+text.id+'"]') || text;
    destinationFocus=control;
    hideFinder();
  }
  primary.addEventListener('click', event => {
    const entry=shown[selected]; if(!entry)return;
    if (entry.local) {
      event.preventDefault(); revealedDetail(entry); return;
    }
    if (entry.source.endsWith('.jpg') && document.getElementById('pulsar-viewer')) {
      const directLink = [...document.querySelectorAll('main a[href]')].find(a =>
        a.href === primary.href && a.target === '_blank' && !a.hasAttribute('download'));
      if (directLink) {
        event.preventDefault();
        dialog.addEventListener('close', () => directLink.click(), { once: true });
      }
    }
    hideFinder();
  });
  download.addEventListener('click',hideFinder);
  list.addEventListener('click', event => {
    const li=event.target.closest('[role="option"]');
    if (li) setCurrent(Number(li.dataset.index),false);
  });
  input.addEventListener('input',render);
  input.addEventListener('keydown', event => {
    if (event.isComposing) return;
    if ((event.key==='ArrowDown'||event.key==='ArrowUp') && shown.length) {
      event.preventDefault();
      const delta=event.key==='ArrowDown'?1:-1;
      setCurrent((selected+delta+shown.length)%shown.length,true);
    } else if(event.key==='Enter' && shown.length) {event.preventDefault();primary.click();}
  });
  dialog.addEventListener('keydown', event => {
    if (event.key==='Escape') { event.preventDefault(); hideFinder(); }
  });
  close.addEventListener('click',hideFinder);
  dialog.addEventListener('click', event => {
    if (event.target!==dialog) return;
    const r=dialog.getBoundingClientRect();
    if (event.clientX<r.left||event.clientX>r.right||event.clientY<r.top||event.clientY>r.bottom) hideFinder();
  });
  dialog.addEventListener('close',() => {
    if (destinationFocus) {
      const el=destinationFocus;
      destinationFocus=null;
      el.focus({preventScroll:true});
      el.scrollIntoView({block:'center',behavior:'instant'});
    } else (opener?.isConnected ? opener : trigger).focus({preventScroll:true});
  });
  document.addEventListener('keydown', event => {
    if ((event.metaKey||event.ctrlKey) && !event.shiftKey && !event.altKey && event.key.toLowerCase()==='k') {
      if (document.querySelector('dialog[open]') && !dialog.open) return;
      event.preventDefault();
      if (dialog.open) input.focus(); else openFinder();
    }
  });
  trigger.querySelector('kbd').textContent=/Mac|iPhone|iPad|iPod/.test(navigator.platform) ? '⌘ K' : 'Ctrl K';
  trigger.addEventListener('click',openFinder);
  trigger.hidden=false;
})();
