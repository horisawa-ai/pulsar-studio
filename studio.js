(() => {
  'use strict';
  const date = document.querySelector('#desk-date');
  if (date) {
    const now = new Date();
    const parts = new Intl.DateTimeFormat('pt-BR', {timeZone: 'America/Sao_Paulo', day: '2-digit', month: '2-digit', year: 'numeric'}).formatToParts(now);
    const part = type => parts.find(p => p.type === type)?.value;
    date.dateTime = `${part('year')}-${part('month')}-${part('day')}`;
    date.textContent = new Intl.DateTimeFormat('pt-BR', {timeZone:'America/Sao_Paulo', weekday:'long', day:'numeric', month:'long', year:'numeric'}).format(now);
  }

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
    const target = event.target.closest('.desk-actions .button, .mastnav a, .campaign-shortcuts a');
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
