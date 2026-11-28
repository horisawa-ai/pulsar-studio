(() => {
  'use strict';
  const date = document.querySelector('#desk-date');
  if (date) {
    const now = new Date();
    const parts = new Intl.DateTimeFormat('pt-BR', {timeZone: 'America/Sao_Paulo', day: '2-digit', month: '2-digit', year: 'numeric'}).formatToParts(now);
    const part = type => parts.find(p => p.type === type)?.value;
    date.dateTime = `${part('year')}-${part('month')}-${part('day')}`;
    const full = document.createElement('span');
    full.className = 'artdesk-date-long';
    full.textContent = new Intl.DateTimeFormat('pt-BR', {timeZone:'America/Sao_Paulo', weekday:'long', day:'numeric', month:'long', year:'numeric'}).format(now);
    const short = document.createElement('span');
    short.className = 'artdesk-date-short';
    short.textContent = new Intl.DateTimeFormat('pt-BR', {timeZone:'America/Sao_Paulo', day:'numeric', month:'short', year:'numeric'}).format(now);
    date.replaceChildren(full,short);
  }

  const series = document.querySelector('#work-series');
  const headline = document.querySelector('#work-title');
  const description = document.querySelector('#work-description');
  const format = document.querySelector('#work-format');
  const deadline = document.querySelector('#work-date');
  const status = document.querySelector('#work-status');
  const label = document.querySelector('[data-work-label]');
  const open = document.querySelector('#work-open');
  let activePost = null;

  function renderWork() {
    if (!window.PulsarPlanner || !headline) return;
    const post = window.PulsarPlanner.getNextPost();
    activePost = post?.id || null;
    if (!post) {
      label.textContent = 'Agenda editorial';
      series.hidden = true;
      headline.textContent = 'Sua próxima pauta';
      headline.classList.remove('work-title-long');
      description.hidden = false;
      description.textContent = 'Escolha uma ideia do banco ou crie uma postagem para começar.';
      format.textContent = deadline.textContent = status.textContent = '';
      open.firstChild.textContent = 'Ver agenda ';
      return;
    }
    const segments = post.title.split(/\s+·\s+/u);
    const hasSeries = segments.length > 1 && segments[0].length < 35;
    const subject = hasSeries ? segments.slice(1).join(' · ') : post.title;
    series.hidden = !hasSeries;
    series.textContent = hasSeries ? segments[0] : '';
    headline.textContent = subject.charAt(0).toLocaleUpperCase('pt-BR') + subject.slice(1);
    headline.classList.toggle('work-title-long', subject.length > 44);
    const notes = post.notes || '';
    const opening = notes.match(/(?:tela\s*1\b|slide\s*1\b|0{1,2}\s*[–—-]\s*\d+(?:[,.]\d+)?\s*s|abertura|gancho|fala inicial|texto principal)[^\n“"]{0,42}[“"]([^”"\n]+)[”"]/iu);
    const firstSentence = opening?.[1]?.trim().match(/^.+?[?!.](?=\s|$)|^.+$/u)?.[0];
    const line = notes.split(/\r?\n/u).find(row => row.trim())?.trim() || '';
    const excerpt = line.split(/\s+·\s+/u);
    const fallback = excerpt.length > 1 ? excerpt.slice(1).join(' · ') : line;
    description.textContent = firstSentence ? `“${firstSentence}”` : fallback;
    description.hidden = !description.textContent || description.textContent.toLocaleLowerCase('pt-BR') === post.title.toLocaleLowerCase('pt-BR');
    const dateLabel = new Intl.DateTimeFormat('pt-BR', {day:'numeric', month:'short', timeZone:'UTC'}).format(new Date(post.date+'T12:00:00Z'));
    label.textContent = 'Próxima publicação';
    format.textContent = post.format || '';
    deadline.textContent = dateLabel + (post.time ? ' · '+post.time : '');
    status.textContent = post.status || '';
    open.firstChild.textContent = post.hasBrief === false ? 'Abrir postagem ' : 'Abrir briefing ';
  }
  open?.addEventListener('click', event => {
    if (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
    if (activePost && window.PulsarPlanner?.openBrief(activePost)) event.preventDefault();
  });
  window.addEventListener('pulsar:planner-update', renderWork);
  renderWork();

  const plateData = {
    coracao: ['Coração', 'Cardiologia', 'Prancha da Pulsar mostrando um coração em resina transparente.'],
    pele: ['Pele', 'Dermatologia', 'Prancha da Pulsar mostrando um corte da pele com folículos.'],
    molar: ['Molar', 'Odontologia', 'Prancha da Pulsar mostrando um molar em resina transparente.'],
  };
  const plateButtons = [...document.querySelectorAll('[data-plate]')];
  const original = document.querySelector('#plate-master');
  const stage = document.querySelector('#plate-stage');
  function selectPlate(index) {
    const button = plateButtons[index];
    const id = button.dataset.plate;
    const [name, field, alternative] = plateData[id];
    original.src = button.querySelector('img').src;
    original.alt = alternative;
    stage.dataset.plate = id;
    document.querySelector('#plate-title').textContent = name;
    document.querySelector('#plate-field').textContent = field;
    document.querySelector('#plate-position').textContent = String(index + 1).padStart(2, '0')+' / 03';
    plateButtons.forEach((b,i) => b.setAttribute('aria-pressed', String(i === index)));
  }
  plateButtons.forEach((button, index) => {
    button.addEventListener('click', () => selectPlate(index));
    button.addEventListener('keydown', event => {
      if (event.key !== 'ArrowLeft' && event.key !== 'ArrowRight') return;
      event.preventDefault();
      const offset = event.key === 'ArrowRight' ? 1 : -1;
      const next = (index + offset + plateButtons.length) % plateButtons.length;
      selectPlate(next);
      plateButtons[next].focus({preventScroll:true});
    });
  });

  document.querySelector('#plate-idea')?.addEventListener('click', () => {
    const id = stage.dataset.plate || 'coracao';
    const [name, field] = plateData[id];
    window.PulsarPlanner?.openPlateIdea?.({
      titulo: `${name} · ${field}`,
      notas: `Referência visual: ${name}, da vitrine pública da Pulsar Academy.`,
      origem: `./assets/pranchas/${id}.webp`,
    });
  });

  const guide = document.querySelector('#guide-playbooks');
  const books = window.PULSAR_CAMPAIGN?.playbooks;
  if (guide && Array.isArray(books)) {
    books.forEach(book => {
      const entry = document.createElement('details');
      entry.className = 'guide-entry';
      const title = document.createElement('summary');
      title.textContent = book.title;
      const copy = document.createElement('div');
      copy.className = 'guide-body';
      for (const str of book.notes.split(/\n+/u).filter(Boolean)) {
        const para = document.createElement('p');
        para.textContent = str;
        copy.append(para);
      }
      entry.append(title,copy);
      guide.append(entry);
    });
  }

  const navigation = [...document.querySelectorAll('.mastnav a')];
  const sections = navigation.map(a => ({a, node: document.querySelector(a.getAttribute('href'))})).filter(item => item.node);
  let scheduled = false;
  function updateNavigation() {
    scheduled = false;
    if (!sections.length) return;
    const offset = document.querySelector('.mast')?.getBoundingClientRect().height || 70;
    const atEnd = window.scrollY + window.innerHeight >= document.documentElement.scrollHeight - 3;
    const selected = sections.filter(({node}) => node.getBoundingClientRect().top <= offset + 120).at(-1);
    const item = atEnd ? sections[sections.length - 1] : (selected || sections[0]);
    navigation.forEach(a => {
      if (a === item.a) a.setAttribute('aria-current','location');
      else a.removeAttribute('aria-current');
    });
  }
  function queueNavigation() {
    if (scheduled) return;
    scheduled = true;
    requestAnimationFrame(updateNavigation);
  }
  window.addEventListener('scroll',queueNavigation,{passive:true});
  window.addEventListener('resize',queueNavigation,{passive:true});
  window.addEventListener('load',queueNavigation,{once:true});
  updateNavigation();

  document.addEventListener('pointerdown', event => {
    const target = event.target.closest('.work-primary, .work-quick button, .plate-thumbs button, .mastnav a, .campaign-shortcuts a');
    if (!target || event.button !== 0 || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const rect = target.getBoundingClientRect();
    const ring = document.createElement('span');
    ring.className = 'studio-ripple';
    ring.setAttribute('aria-hidden','true');
    ring.style.left = `${event.clientX - rect.left}px`;
    ring.style.top = `${event.clientY - rect.top}px`;
    target.append(ring);
    ring.addEventListener('animationend', () => ring.remove(), {once:true});
  });
})();
