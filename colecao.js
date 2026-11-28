(() => {
  'use strict';

  const panel = document.querySelector('#colecao-esteticas');
  if (!panel) return;

  const path = './assets/esteticas/';
  const series = [
    {name: 'Coração', titles: [
      ['porcelana','Porcelana'], ['didatico','Didático'], ['brasa','Brasa'],
      ['dourado','Dourado'], ['halo','Halo'], ['noturno','Noturno']
    ]},
    {name: 'Membrana', titles: [
      ['noite-azul','Noite azul'], ['laboratorio-branco','Laboratório branco'], ['massinha','Massinha'],
      ['verde-agua','Verde-água'], ['coral','Coral'], ['ambar','Âmbar']
    ]}
  ];
  const byId = id => panel.querySelector('#'+id);
  const el = (tag, cls, text) => {
    const item = document.createElement(tag);
    if (cls) item.className = cls;
    if (text !== undefined) item.textContent = text;
    return item;
  };
  const filenames = ['01','02','03','04'];
  const carouselBase = './assets/coracao/';
  const campaignFrames = filenames.map((id, i) => ({
    url: carouselBase+id+'.jpg', name:'O mesmo coração · '+(i+1)+'/4', group:'Carrossel',
    file:'pulsar-coracao-'+id+'.jpg', dimensions:'1080 × 1350'
  }));
  const hero = document.getElementById('atlas-slot');
  if (hero) {
    hero.innerHTML = '<a class="co-banner" href="#colecao-esteticas">'+
      '<span class="co-banner-copy"><span class="co-small">Acervo visual · Pulsar Academy</span>'+
      '<strong>Um coração, seis estéticas.</strong><span class="co-banner-link">Explorar a coleção</span></span>'+
      '<span class="co-banner-art" aria-hidden="true"><img loading="lazy" src="./assets/esteticas/est-porcelana.webp" alt="">'+
      '<img loading="lazy" src="./assets/esteticas/coracao-academy.jpg" alt=""><img loading="lazy" src="./assets/esteticas/est-didatico.webp" alt=""></span></a>';
    hero.hidden = false;
  }
  panel.innerHTML = '<div class="co-heading"><div><p class="co-small">Acervo visual</p><h3>Estéticas da Academy</h3>'+
    '<p>Compare o mesmo assunto em diferentes acabamentos da vitrine da Pulsar.</p></div>'+
    '<a class="co-action" href="./assets/esteticas/esteticas-academy.zip" download>Baixar coleção <span>ZIP</span></a></div>'+
    '<div class="co-tabs" id="co-opcoes" role="group" aria-label="Selecionar assunto"></div>'+
    '<div class="co-grid" id="co-obras"></div>'+
    '<p class="co-fonte">Imagens de <a href="https://pulsarlabz.com.br/academy" target="_blank" rel="noopener">Pulsar Academy</a>. '+
    '<a href="https://pulsarlabz.com.br/meu-atlas" target="_blank" rel="noopener">Abrir o Atlas da Pulsar</a></p>'+
    '<article class="co-post"><button class="co-post-art" id="co-car-view" aria-label="Ver as quatro lâminas do carrossel O mesmo coração">'+
    '<img src="./assets/coracao/previa.webp" loading="lazy" alt="Visão geral das quatro lâminas de O mesmo coração"></button>'+
    '<div><p class="co-small">Carrossel · 4 lâminas</p><h4>O mesmo coração</h4><p>Um exercício de direção de arte com as imagens da Pulsar, pronto para o feed.</p>'+
    '<div class="co-actions"><a class="co-action" href="./assets/coracao/carrossel.zip" download>Baixar carrossel</a>'+
    '<a class="co-textlink" href="./assets/coracao/legenda.txt" download>Baixar legenda</a>'+
    '<a class="co-textlink" href="./assets/coracao/stories.zip" download>Baixar Stories complementares</a></div></div></article>'+
    '<section class="co-personal"><div class="co-heading"><div><h3>Meu Atlas neste aparelho</h3>'+
    '<p>Guarde aqui as suas imagens de referência. Elas ficam no navegador deste aparelho.</p></div>'+
    '<button class="co-action" type="button" id="co-importar">Adicionar imagens</button>'+
    '<input type="file" id="co-input" accept="image/jpeg,image/png,image/webp,image/avif,image/gif" multiple hidden></div>'+
    '<p id="co-status" role="status" aria-live="polite"></p><div id="co-minhas" class="co-grid"></div></section>';

  const modal = el('dialog','co-modal');
  modal.setAttribute('aria-labelledby','co-obra-titulo');
  modal.innerHTML = '<div class="co-modal-bar"><div><p class="co-small" id="co-obra-modo"></p><h3 id="co-obra-titulo"></h3></div>'+
    '<button class="co-round" type="button" data-close aria-label="Fechar imagem">×</button></div>'+
    '<div class="co-stage"><button class="co-round" type="button" data-prev aria-label="Imagem anterior">‹</button>'+
    '<img data-full alt=""><button class="co-round" type="button" data-next aria-label="Próxima imagem">›</button></div>'+
    '<div class="co-foot"><p data-position></p><button type="button" class="co-textlink" data-size aria-pressed="false">Ampliar</button>'+
    '<a class="co-action" data-download download>Baixar imagem</a></div>'+
    '<form class="co-edit" data-edit hidden><label>Nome da imagem <input data-rename maxlength="120" required autocomplete="off"></label>'+
    '<button class="co-action" type="submit">Salvar nome</button><button class="co-textlink co-danger" data-remove type="button">Remover</button></form>';
  document.body.append(modal);
  const $ = s => modal.querySelector(s);
  const artwork=$('[data-full]');
  let list=[], current=0, lastFocus=null;
  function change(index) {
    current=(index+list.length)%list.length;
    const item=list[current];
    artwork.src=item.url; artwork.alt=item.name;
    modal.classList.remove('co-zoomed');
    $('[data-size]').textContent='Ampliar';
    $('[data-size]').setAttribute('aria-pressed','false');
    $('#co-obra-titulo').textContent=item.name;
    $('#co-obra-modo').textContent=item.group;
    $('[data-position]').textContent=(current+1)+' de '+list.length+(item.dimensions?' · '+item.dimensions:'');
    $('[data-download]').href=item.url;
    $('[data-download]').download=item.file;
    $('[data-edit]').hidden=item.id===undefined;
    $('[data-rename]').value=item.name;
    $('[data-prev]').disabled=$('[data-next]').disabled=list.length<2;
  }
  function show(items, index, source) {
    list=items; lastFocus=source; change(index);
    if (!modal.open) modal.showModal();
    $('[data-close]').focus();
  }
  function showCards(node, items) {
    node.replaceChildren();
    items.forEach((item,index) => {
      const button=el('button','co-thumb');
      button.type='button';
      button.setAttribute('aria-label','Abrir '+item.name);
      const im=el('img');
      im.alt=''; im.loading='lazy'; im.src=item.url;
      button.append(im,el('span',null,item.name));
      button.addEventListener('click',()=>show(items,index,button));
      node.append(button);
    });
  }
  $('[data-close]').onclick=()=>modal.close();
  modal.onclose=()=>{ if(lastFocus?.isConnected) lastFocus.focus(); };
  $('[data-prev]').onclick=()=>change(current-1);
  $('[data-next]').onclick=()=>change(current+1);
  $('[data-size]').onclick=()=>{
    const z=modal.classList.toggle('co-zoomed');
    $('[data-size]').textContent=z?'Ajustar':'Ampliar';
    $('[data-size]').setAttribute('aria-pressed',String(z));
  };
  modal.addEventListener('keydown',e=>{
    if(e.target.matches('input')) return;
    if(e.key==='ArrowRight'||e.key==='ArrowLeft'){
      e.preventDefault(); change(current+(e.key==='ArrowRight'?1:-1));
    }
  });
  byId('co-car-view').onclick=e=>show(campaignFrames,0,e.currentTarget);
  const tabs = byId('co-opcoes');
  function selectGroup(index) {
    [...tabs.children].forEach((b,i)=>b.setAttribute('aria-pressed',String(i===index)));
    const group=series[index];
    showCards(byId('co-obras'),group.titles.map(([slug,title])=>({
      name:title,group:group.name,url:path+'est-'+slug+'.webp',file:'pulsar-est-'+slug+'.webp',
      dimensions: index===0?'240 × 342':'240 × 426'
    })));
  }
  series.forEach((g,i)=>{
    const b=el('button',null,g.name);b.type='button';b.onclick=()=>selectGroup(i);tabs.append(b);
  });
  selectGroup(0);

  const fileInput=byId('co-input'), status=byId('co-status');
  const importButton=byId('co-importar');
  let dbPromise, privateImages=[], refreshId=0, busy=false;
  function connect() {
    if(!dbPromise) dbPromise=new Promise((resolve,reject)=>{
      const open=indexedDB.open('pulsar-atlas:'+new URL('.',document.baseURI).pathname,1);
      open.onupgradeneeded=()=>{open.result.createObjectStore('images',{keyPath:'id',autoIncrement:true});};
      open.onsuccess=()=>resolve(open.result);
      open.onerror=()=>reject(open.error);
      open.onblocked=()=>reject(new Error('Banco de imagens em uso.'));
    }).catch(err=>{dbPromise=undefined;throw err;});
    return dbPromise;
  }
  async function runTransaction(mode,action) {
    const db=await connect();
    return new Promise((resolve,reject)=>{
      const tx=db.transaction('images',mode);
      const request=action(tx.objectStore('images'));
      tx.oncomplete=()=>resolve(request?.result);
      tx.onabort=tx.onerror=()=>reject(tx.error||new Error('Falha ao salvar.'));
    });
  }
  function storeError(err) {
    status.textContent=err?.name==='QuotaExceededError'?'Espaço insuficiente neste navegador. Exporte os originais antes de liberar espaço.':'O navegador não conseguiu acessar as imagens deste aparelho.';
  }
  async function readPrivate() {
    const version=++refreshId;
    const rows=await runTransaction('readonly',s=>s.getAll());
    if(version!==refreshId)return;
    privateImages.forEach(i=>URL.revokeObjectURL(i.url));
    privateImages=rows.reverse().map(r=>({
      id:r.id,name:r.name,file:r.filename,url:URL.createObjectURL(r.blob),group:'Meu Atlas'
    }));
    showCards(byId('co-minhas'),privateImages);
  }
  importButton.onclick=()=>fileInput.click();
  fileInput.onchange=async()=>{
    if(busy)return;
    const selected=[...fileInput.files]; fileInput.value=''; if(!selected.length)return;
    busy=true;importButton.disabled=true;
    let imported=0,omitted=0;
    try {
      for(const file of selected){
        if(!/^image\/(jpeg|png|webp|avif|gif)$/i.test(file.type)){omitted++;continue;}
        const temp=URL.createObjectURL(file);
        try {
          const image=new Image();image.src=temp;await image.decode();
        } catch {omitted++;continue;} finally {URL.revokeObjectURL(temp);}
        const filename=file.name||'imagem';
        const name=filename.replace(/\.[^.]+$/,'').slice(0,120)||filename;
        await runTransaction('readwrite',s=>s.add({name,filename,blob:file}));imported++;
      }
      await readPrivate();
      status.textContent=imported+' '+(imported===1?'imagem adicionada.':'imagens adicionadas.')+
        (omitted?' '+omitted+' arquivo(s) fora dos formatos de imagem compatíveis.':'');
    } catch(err){ await readPrivate().catch(()=>{});storeError(err); }
    finally {busy=false;importButton.disabled=false;}
  };
  $('[data-edit]').onsubmit=async e=>{
    e.preventDefault();const item=list[current]; const name=$('[data-rename]').value.trim();
    if(!name||item.id===undefined)return;
    try {
      await runTransaction('readwrite',s=>{
        const req=s.get(item.id);
        req.onsuccess=()=>{if(req.result)s.put({...req.result,name});};return req;
      });
      modal.close();
      await readPrivate();status.textContent='Nome atualizado.';
      importButton.focus();
    } catch(err){modal.close();storeError(err);}
  };
  $('[data-remove]').onclick=async()=>{
    const item=list[current];
    if(item.id===undefined||!window.confirm('Remover “'+item.name+'” do Atlas deste aparelho?')) return;
    try {
      await runTransaction('readwrite',s=>s.delete(item.id));
      modal.close();await readPrivate();status.textContent='Imagem removida deste aparelho.';importButton.focus();
    } catch(err){modal.close();storeError(err);}
  };
  readPrivate().catch(storeError);
})();
