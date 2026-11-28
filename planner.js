(() => {
  'use strict';
  const root = document.getElementById('planner-root');
  if (!root) return;

  const KEY = 'pulsar:editorial:v1';
  const formats = ['Reel', 'Stories', 'Carrossel', 'Feed', 'Anúncio', 'E-mail', 'Outro'];
  const statuses = ['Planejado', 'Em produção', 'Pronto', 'Publicado'];
  const source = window.PULSAR_CAMPAIGN || {};
  const metrics = {reach:'Alcance',clicks:'Cliques',orders:'Matrículas aprovadas'};
  const fields = {posts:['title','format','notes','asset','date','time','status',...Object.keys(metrics)], ideas:['title','format','notes','asset']};
  const maxEntries = 3000;
  const calendarFormatter = (date, opts) => new Intl.DateTimeFormat('pt-BR', {timeZone:'UTC', ...opts}).format(new Date(date+'T12:00:00Z'));
  function today() {
    const parts = new Intl.DateTimeFormat('en-CA',{year:'numeric',month:'2-digit',day:'2-digit',timeZone:'America/Sao_Paulo'}).formatToParts(new Date());
    const part = (name) => parts.find(p=>p.type===name).value;
    return part('year')+'-'+part('month')+'-'+part('day');
  }
  const iso = d => d.toISOString().slice(0,10);
  function validDate(d) {
    if (typeof d!=='string'||!/^\d{4}-\d{2}-\d{2}$/.test(d)) return false;
    const v=new Date(d+'T12:00:00Z');return !Number.isNaN(v.getTime())&&iso(v)===d;
  }
  function shift(d,days){const v=new Date(d+'T12:00:00Z');v.setUTCDate(v.getUTCDate()+days);return iso(v);}
  function shiftMonth(d,delta){
    const v=new Date(d+'T12:00:00Z'),day=v.getUTCDate();
    v.setUTCDate(1);v.setUTCMonth(v.getUTCMonth()+delta);
    const max=new Date(Date.UTC(v.getUTCFullYear(),v.getUTCMonth()+1,0)).getUTCDate();
    v.setUTCDate(Math.min(day,max));return iso(v);
  }
  const esc = value => String(value??'').replace(/[&<>"']/g,x=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[x]));
  const pretty = (d,opts) => calendarFormatter(d,opts).replace(/\.$/,'');
  const makeId=()=> 'local:'+(crypto.randomUUID?.() || (Date.now().toString(36)+'-'+Math.random().toString(36).slice(2)));
  function safeAsset(value) {
    if(!value)return '';
    if(typeof value!=='string'||value.length>300)return '';
    if(/^#[\w-]+$/.test(value))return value;
    return /^(?:\.\/)?assets\/[a-zA-Z0-9_./-]+$/.test(value)&&!value.includes('..') ? value : '';
  }
  function validField(k,v) {
    if(Object.hasOwn(metrics,k))return v===null || (Number.isSafeInteger(v)&&v>=0&&v<=999999999);
    if(typeof v!=='string')return false;
    if(k==='date')return validDate(v);
    if(k==='time')return v===''||/^([01]\d|2[0-3]):[0-5]\d$/.test(v);
    if(k==='format')return formats.includes(v);
    if(k==='status')return statuses.includes(v);
    if(k==='asset')return !v||safeAsset(v)===v;
    if(k==='title')return !!v.trim()&&v.length<=240;
    return k==='notes'&&v.length<=16000;
  }
  const emptyState=()=>({version:1,posts:[],ideas:[]});
  const own=(o,k)=>Object.prototype.hasOwnProperty.call(o,k);
  function readBackup(input) {
    if(!input||typeof input!=='object'||input.version!==1)throw Error('A versão deste backup é incompatível.');
    const result=emptyState();
    for(const type of ['posts','ideas']){
      if(!Array.isArray(input[type])||input[type].length>maxEntries)throw Error('Quantidade de itens inválida no backup.');
      const keys=new Set();
      for(const row of input[type]){
        if(!row||typeof row.key!=='string'||row.key.length>260||!/^([a-zA-Z0-9_.:-]+)$/.test(row.key)||keys.has(row.key)||
          !row.base||typeof row.base!=='object'||!row.edits||typeof row.edits!=='object'||typeof row.removed!=='boolean')throw Error('Há itens inválidos ou repetidos no backup.');
        keys.add(row.key);
        const base={},edits={};
        for(const k of fields[type]){
          const itemValue=Object.hasOwn(metrics,k)&&!own(row.base,k)?null:row.base[k];
          if(!validField(k,itemValue))throw Error('Um campo do backup é inválido: '+k+'.');
          base[k]=itemValue;
          if(own(row.edits,k)){
            if(!validField(k,row.edits[k]))throw Error('Uma edição do backup é inválida: '+k+'.');
            edits[k]=row.edits[k];
          }
        }
        result[type].push({key:row.key,base,edits,removed:row.removed});
      }
    }
    return result;
  }
  function withSeed(data) {
    if(!source.id)return data;
    for(const type of ['posts','ideas']){
      const index=new Map(data[type].map(row=>[row.key,row]));
      for(const entry of source[type]||[]){
        if(!entry?.id||!entry.title)continue;
        const key='campaign:'+source.id+':'+entry.id;
        const base={title:entry.title,format:formats.includes(entry.format)?entry.format:'Outro',
          notes:entry.notes||'',asset:safeAsset(entry.asset)};
        if(type==='posts'){
          if(!validDate(entry.date))continue;
          Object.assign(base,{date:entry.date,time:entry.time||'',status:statuses.includes(entry.status)?entry.status:'Planejado'});
          for(const k of Object.keys(metrics))base[k]=validField(k,entry[k])?entry[k]:null;
        }
        const previous=index.get(key);
        if(previous) previous.base=base;
        else {const row={key,base,edits:{},removed:false};data[type].push(row);index.set(key,row);}
      }
    }
    return data;
  }
  let volatile=false, warning='';
  function readDisk() {
    try {
      const raw=localStorage.getItem(KEY);
      return raw ? withSeed(readBackup(JSON.parse(raw))) : withSeed(emptyState());
    }catch{
      volatile=true;warning='Armazenamento indisponível ou inválido. Exporte um backup antes de fechar.';
      return withSeed(emptyState());
    }
  }
  let state=readDisk();
  function persist(){
    if(volatile)return;
    try{ localStorage.setItem(KEY,JSON.stringify(state)); }
    catch {volatile=true;warning='O navegador não conseguiu salvar. Exporte um backup para guardar suas alterações.';}
  }
  // Store the seed revision, so unpublished older items and local edits survive the next release.
  persist();
  const merged=r=>({...r.base,...r.edits,key:r.key});
  const active=(t,from=state)=>from[t].filter(r=>!r.removed).map(merged);
  const labelDate=(d)=>pretty(d,{weekday:'long',day:'numeric',month:'long'});
  const dateNow=today();
  const firstUpcoming=active('posts').map(p=>p.date).filter(d=>d>=dateNow).sort()[0];
  let selected=firstUpcoming&&validDate(source.startDate)&&dateNow<source.startDate ? firstUpcoming : dateNow;
  let weekStart=selected;
  let mode='week',filterFormat='',filterStatus='';
  let editing=null,focusBack=null;
  function notify(value){const node=root.querySelector('[data-pl-live]');if(node)node.textContent=value;}
  const icon=(name)=>{
    const symbols={left:'<path d="m14.5 6-6 6 6 6"/>',right:'<path d="m9.5 6 6 6-6 6"/>',down:'<path d="m6 9 6 6 6-6"/>',plus:'<path d="M12 5v14M5 12h14"/>',calendar:'<rect x="3" y="5" width="18" height="16" rx="3"/><path d="M7 3v5m10-5v5M3 10h18"/>',bulb:'<path d="M9 17c-.2-3-4-3.7-4-8a7 7 0 0 1 14 0c0 4.2-3.8 5-4 8H9Zm1 3h4"/>',clock:'<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',edit:'<path d="m5 16-1 4 4-1L20 7l-3-3L5 16Zm9-9 3 3"/>'};
    return '<svg class="pl-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.65" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">'+(symbols[name]||'')+'</svg>';
  };
  const opt=(values,current)=>values.map(v=>'<option value="'+esc(v)+'"'+(v===current?' selected':'')+'>'+esc(v)+'</option>').join('');
  const fmtKey=f=>({Reel:'RL',Stories:'ST',Carrossel:'CR',Feed:'FD','Anúncio':'AD','E-mail':'EM',Outro:'OT'}[f]||'OT');
  const button=(act,title,key='',cls='')=>'<button type="button" class="pl-btn '+cls+'" data-pl-action="'+act+'"'+(key?' data-key="'+esc(key)+'"':'')+'>'+title+'</button>';
  const changeStatus=(p)=>'<label class="pl-state-select"><span class="pl-visually-hidden">Status de '+esc(p.title)+'</span><select data-pl-status="'+esc(p.key)+'">'+opt(statuses,p.status)+'</select></label>';
  function comparePosts(a,b){
    return a.date.localeCompare(b.date) || (a.time || '99').localeCompare(b.time || '99') ||
      a.title.localeCompare(b.title,'pt-BR') || a.key.localeCompare(b.key);
  }
  function shownPosts(){
    return active('posts').filter(p=>(!filterFormat||p.format===filterFormat)&&(!filterStatus||p.status===filterStatus))
      .sort(comparePosts);
  }
  function getNextPost(){
    const currentDate = today();
    const post = active('posts')
      .filter(item => item.date >= currentDate && item.status !== 'Publicado')
      .sort(comparePosts)[0];
    if(!post) return null;
    const {key, date, time, title, status, format, notes} = post;
    return {id:key, date, time, title, status, format, notes, hasBrief:Boolean(notes || post.asset)};
  }
  function openBrief(id){
    const record = findRecord(state, 'posts', id);
    if(!record || record.removed) return false;
    const post = merged(record);
    if(filterFormat && post.format !== filterFormat){
      filterFormat = '';
      root.querySelector('[data-pl-format]').value = '';
    }
    if(filterStatus && post.status !== filterStatus){
      filterStatus = '';
      root.querySelector('[data-pl-filter-status]').value = '';
    }
    selectDate(post.date);
    render();
    const card = root.querySelector('[data-pl-post="'+CSS.escape(id)+'"]');
    if(!card) return false;
    const detail = card.querySelector('.pl-brief');
    if(detail) detail.open = true;
    const mast = document.querySelector('.mast');
    if(mast) card.style.scrollMarginTop = (mast.getBoundingClientRect().height + 14) + 'px';
    card.focus({preventScroll:true});
    card.scrollIntoView({block:'start', behavior:'instant'});
    return true;
  }
  const signalUpdate = () => window.dispatchEvent(new Event('pulsar:planner-update'));
  function calendarDates(){
    if(mode==='week')return Array.from({length:7},(_,i)=>shift(weekStart,i));
    const first=selected.slice(0,8)+'01';
    const offset=(new Date(first+'T12:00:00Z').getUTCDay()+6)%7;
    const days=Number(shift(shiftMonth(first,1),-1).slice(-2));
    return Array.from({length:Math.ceil((offset+days)/7)*7},(_,i)=>shift(first,i-offset));
  }
  function selectDate(date){
    selected=date;
    if(mode==='week'&&(date<weekStart||date>shift(weekStart,6)))weekStart=date;
  }
  function calendarHTML(posts){
    const days=calendarDates();const counts=new Map();
    for(const p of posts)counts.set(p.date,(counts.get(p.date)||0)+1);
    const title=mode==='month'?pretty(selected,{month:'long',year:'numeric'}):
      pretty(days[0],{day:'numeric',month:'short'})+' – '+pretty(days[6],{day:'numeric',month:'short',year:'numeric'});
    const headers=mode==='month'?'<div class="pl-weeknames" aria-hidden="true">'+['S','T','Q','Q','S','S','D'].map(x=>'<span>'+x+'</span>').join('')+'</div>':'';
    return '<div class="pl-calendar-toolbar"><div class="pl-date-range"><button type="button" class="pl-icon-btn" data-pl-action="prev" aria-label="Período anterior">'+icon('left')+'</button><strong>'+esc(title)+'</strong><button type="button" class="pl-icon-btn" data-pl-action="next" aria-label="Próximo período">'+icon('right')+'</button></div>'+
      '<div class="pl-view">'+button('today','Hoje')+'<div class="pl-switch" aria-label="Visualização"><button type="button" data-pl-action="week" aria-pressed="'+(mode==='week')+'">Semana</button><button type="button" data-pl-action="month" aria-pressed="'+(mode==='month')+'">Mês</button></div></div></div>'+
      headers+'<div class="pl-grid-'+mode+'" role="group" aria-label="Selecionar dia">'+days.map(d=>{
        const n=counts.get(d)||0, info=labelDate(d)+', '+n+(n===1?' postagem':' postagens');
        return '<button type="button" class="pl-day'+(mode==='month'&&d.slice(0,7)!==selected.slice(0,7)?' pl-other':'')+'" data-pl-date="'+d+'" aria-pressed="'+(selected===d)+'" aria-label="'+esc(info)+'"'+(d===today()?' aria-current="date"':'')+'>'+
          (mode==='week'?'<span>'+esc(pretty(d,{weekday:'short'}))+'</span>':'')+'<b>'+Number(d.slice(-2))+'</b><i class="'+(n?'has-post':'')+'" aria-hidden="true"></i></button>';
      }).join('')+'</div>';
  }
  function postHTML(p){
    const observed=Object.keys(metrics).filter(k=>Number.isInteger(p[k]));
    const results=observed.length?'<p class="pl-result">'+observed.map(k=>esc(metrics[k])+' <strong>'+p[k].toLocaleString('pt-BR')+'</strong>').join(' · ')+'</p>':'';
    return '<article class="pl-post" tabindex="-1" data-pl-post="'+esc(p.key)+'"><div class="pl-post-mark" aria-hidden="true">'+esc(fmtKey(p.format))+'</div><div class="pl-post-copy"><div class="pl-kicker">'+esc(p.format)+(p.time?' · '+esc(p.time):'')+'</div><h4>'+esc(p.title)+'</h4>'+
      '<div class="pl-post-actions">'+changeStatus(p)+button('edit',icon('edit')+'Editar',p.key,'pl-link')+'</div>'+results+
      (p.notes||p.asset?'<details class="pl-brief"><summary>Roteiro e material</summary>'+
        (p.notes?'<p>'+esc(p.notes)+'</p>':'')+(p.asset?'<a href="'+esc(p.asset)+'"'+(p.asset.startsWith('#')?'':' target="_blank" rel="noopener"')+'>Abrir material associado ↗</a>':'')+'</details>':'')+'</div></article>';
  }
  function dateContent(posts){
    const items=posts.filter(p=>p.date===selected);
    const upcoming=posts.filter(p=>p.date>selected&&p.status!=='Publicado').slice(0,3);
    return '<section class="pl-schedule"><div class="pl-day-head"><div class="pl-kicker">Dia selecionado</div><h3>'+esc(labelDate(selected))+'</h3></div>'+
      (items.length?items.map(postHTML).join(''):'<p class="pl-blank">'+(filterFormat||filterStatus?'Nenhuma postagem neste dia corresponde aos filtros.':'Nenhuma postagem planejada para este dia.')+'</p>')+
      button('new',icon('plus')+'Adicionar postagem','','pl-soft')+'</section>'+
      '<aside class="pl-upcoming"><h3>'+icon('clock')+'Próximas postagens</h3>'+
      (upcoming.length?upcoming.map(p=>'<button type="button" class="pl-next-row" data-pl-date="'+p.date+'" aria-label="'+esc('Ir para '+p.title+', '+labelDate(p.date))+'"><span class="pl-mini-date"><b>'+Number(p.date.slice(-2))+'</b><small>'+esc(pretty(p.date,{month:'short'}))+'</small></span><span class="pl-up-copy"><small>'+esc(p.format)+'</small><strong>'+esc(p.title)+'</strong></span>'+icon('right')+'</button>').join(''):'<p class="pl-blank">Nenhuma postagem futura para esta seleção.</p>')+'</aside>';
  }
  root.innerHTML='<div class="pl-wrap"><div class="pl-head"><div><p class="pl-kicker">Planejamento editorial</p><h2>'+icon('calendar')+'Agenda</h2></div>'+
    '<div class="pl-head-actions">'+button('new',icon('plus')+'Nova postagem','','pl-primary')+'</div></div>'+
    '<div class="pl-filters"><label>Formato <select data-pl-format aria-label="Filtrar por formato"><option value="">Todos</option>'+opt(formats,'')+'</select></label>'+
    '<label>Status <select data-pl-filter-status aria-label="Filtrar por status"><option value="">Todos</option>'+opt(statuses,'')+'</select></label><span class="pl-progress" data-pl-progress></span></div>'+
    '<div class="pl-cal-box" data-pl-calendar></div><div class="pl-body" data-pl-day-content></div>'+
    '<section id="ideias" class="pl-ideas" aria-labelledby="pl-ideas-title"><div class="pl-head"><div><p class="pl-kicker">Para desenvolver</p><h2 id="pl-ideas-title">'+icon('bulb')+'Banco de ideias</h2></div>'+
    button('new-idea',icon('plus')+'Capturar ideia','','pl-soft')+'</div><div data-pl-ideas></div></section>'+
    '<details class="pl-backup"><summary>Armazenamento e backup</summary><p>Agenda e ideias ficam neste navegador, neste aparelho. Exporte uma cópia para guardá-las ou levá-las para outro dispositivo.</p><div class="pl-backup-actions">'+
    button('export','Exportar backup')+button('import','Importar backup')+'</div><input type="file" hidden accept=".json,application/json" data-pl-file></details>'+
    '<p role="status" aria-live="polite" class="pl-live" data-pl-live></p></div>';
  let allIdeas=false;
  function render(){
    const focused=document.activeElement;
    const marker=focused&&['data-pl-action','data-pl-date','data-pl-status'].find(k=>focused.hasAttribute?.(k));
    const retained=marker?{marker,value:focused.getAttribute(marker),key:focused.dataset.key}:null;
    const openDetails=new Set([...root.querySelectorAll('details.pl-brief[open]')].map(el=>el.closest('article').querySelector('[data-pl-status]')?.dataset.plStatus));
    const posts=shownPosts(),ideas=active('ideas');
    const range=calendarDates().filter(d=>mode==='week'||d.slice(0,7)===selected.slice(0,7));
    const scoped=active('posts').filter(p=>range.includes(p.date));
    const complete=scoped.filter(p=>p.status==='Publicado').length;
    root.querySelector('[data-pl-progress]').textContent=complete+' de '+scoped.length+' publicadas no período';
    root.querySelector('[data-pl-calendar]').innerHTML=calendarHTML(posts);
    root.querySelector('[data-pl-day-content]').innerHTML=dateContent(posts);
    for(const detail of root.querySelectorAll('.pl-brief')){
      if(openDetails.has(detail.closest('article').querySelector('[data-pl-status]')?.dataset.plStatus))detail.open=true;
    }
    const visible=allIdeas?ideas:ideas.slice(0,3);
    root.querySelector('[data-pl-ideas]').innerHTML=(ideas.length?'<div class="pl-idea-grid">'+visible.map(i=>
      '<article class="pl-idea"><span class="pl-kicker">'+esc(i.format)+'</span><h3>'+esc(i.title)+'</h3>'+
      (i.notes?'<p>'+esc(i.notes.split('\n')[0])+'</p>':'')+'<div class="pl-idea-actions">'+button('convert',icon('calendar')+'Agendar',i.key,'pl-link')+button('edit-idea','Editar',i.key,'pl-link')+
      (i.asset?'<a class="pl-btn pl-link" href="'+esc(i.asset)+'" target="_blank" rel="noopener">Ver referência ↗</a>':'')+'</div></article>').join('')+'</div>':'<p class="pl-blank">Capture a primeira ideia da campanha.</p>')+
      (ideas.length>3?button('more-ideas',allIdeas?'Mostrar menos ideias':'Ver todas as '+ideas.length+' ideias','','pl-soft'):'');
    if(retained && !focused.isConnected){
      const selector='['+retained.marker+'="'+CSS.escape(retained.value)+'"]'+(retained.key?'[data-key="'+CSS.escape(retained.key)+'"]':'');
      root.querySelector(selector)?.focus({preventScroll:true});
    }
    if(warning)notify(warning);
  }

  function write(change,message){
    const run=()=>{
      if(!volatile)state=readDisk();
      change(state);state=withSeed(state);persist();render();signalUpdate();
      if(message)notify(message+(warning?' '+warning:''));
    };
    if(navigator.locks?.request)return navigator.locks.request(KEY,run);
    run();return Promise.resolve();
  }
  function changeValues(row,patch){
    for(const [k,v] of Object.entries(patch)){
      if(v===row.base[k])delete row.edits[k];else row.edits[k]=v;
    }
  }
  function findRecord(s,type,key){return s[type].find(x=>x.key===key);}
  function newRecord(type,values){
    const base={};
    for(const k of fields[type])base[k]=values[k]??(Object.hasOwn(metrics,k)?null:'');
    return {key:makeId(),base,edits:{},removed:false};
  }
  function addRecord(s,type,row){
    if(s[type].length>=maxEntries)throw Error('O limite de itens foi atingido. Exporte o backup antes de prosseguir.');
    s[type].push(row);
  }
  const dialog=document.createElement('dialog');dialog.id='pl-editor';dialog.setAttribute('aria-labelledby','pl-editor-title');
  dialog.innerHTML='<form class="pl-form"><header><h2 id="pl-editor-title"></h2><button type="button" data-pl-dismiss aria-label="Fechar edição">×</button></header>'+
    '<label>Título<input required maxlength="240" name="title" autocomplete="off"></label>'+
    '<div class="pl-fields"><label>Formato<select name="format">'+opt(formats,'Reel')+'</select></label><label data-post-field>Status<select name="status">'+opt(statuses,'Planejado')+'</select></label></div>'+
    '<div class="pl-fields" data-post-field><label>Data<input required type="date" name="date"></label><label>Horário <small>(opcional)</small><input type="time" name="time"></label></div>'+
    '<label>Roteiro, copy ou observações<textarea maxlength="16000" name="notes" rows="5"></textarea></label>'+
    '<details class="pl-metrics" data-post-field><summary>Resultado da publicação</summary><p>Registre apenas matrículas atribuídas à peça. Deixe em branco o que ainda não mediu.</p><div class="pl-metric-inputs">'+Object.entries(metrics).map(([name,label])=>'<label>'+label+'<input type="number" inputmode="numeric" name="'+name+'" min="0" max="999999999" step="1"></label>').join('')+'</div></details>'+
    '<a class="pl-link" data-pl-origin target="_blank" rel="noopener" hidden>Ver referência ↗</a>'+
    '<p class="pl-form-error" role="alert"></p><footer><button type="button" class="pl-btn pl-delete" data-pl-remove>Excluir</button><button type="button" class="pl-btn" data-pl-dismiss>Cancelar</button><button type="submit" class="pl-btn pl-primary">Salvar</button></footer></form>';
  document.body.append(dialog);
  const form=dialog.querySelector('form'),formEl=name=>form.elements.namedItem(name);
  function openEditor(type,key=null,fromIdea=false,draft=null){
    const sourceType=fromIdea?'ideas':type,record=key?findRecord(state,sourceType,key):null;
    if(key&&(!record||record.removed))return;
    const value=record?merged(record):{title:'',format:'Reel',notes:'',asset:'',...draft};
    if(type==='posts'&&(!record||fromIdea))Object.assign(value,{date:selected,time:'',status:'Planejado',reach:null,clicks:null,orders:null});
    focusBack=document.activeElement instanceof HTMLElement?document.activeElement:null;
    editing={type,key,fromIdea,original:{...value},saving:false};
    dialog.querySelector('h2').textContent=fromIdea?'Agendar ideia':type==='ideas'?(key?'Editar ideia':'Capturar ideia'):(key?'Editar postagem':'Nova postagem');
    for(const k of ['title','format','status','date','time','notes',...Object.keys(metrics)])formEl(k).value=value[k]??'';
    form.querySelector('.pl-metrics').open=type==='posts'&&Object.keys(metrics).some(k=>Number.isInteger(value[k]));
    for(const el of form.querySelectorAll('[data-post-field]'))el.hidden=type!=='posts';
    for(const name of ['status','date','time',...Object.keys(metrics)])formEl(name).disabled=type!=='posts';
    const origin = form.querySelector('[data-pl-origin]');
    origin.hidden = !value.asset;
    if(value.asset) origin.setAttribute('href',value.asset);
    else origin.removeAttribute('href');
    form.querySelector('[data-pl-remove]').hidden=!key||fromIdea;
    form.querySelector('.pl-form-error').textContent='';
    form.querySelector('[type=submit]').disabled=false;
    dialog.showModal(); formEl('title').focus();
  }
  function openPlateIdea(input){
    if(dialog.open || !input || typeof input !== 'object') return false;
    const {titulo, notas, origem} = input;
    if(typeof titulo !== 'string' || !validField('title',titulo) ||
       typeof notas !== 'string' || !validField('notes',notas) ||
       typeof origem !== 'string' || !origem || safeAsset(origem) !== origem) return false;
    const validOrigin = origem.startsWith('#') ? Boolean(document.getElementById(origem.slice(1))) :
      /\.(?:jpe?g|webp|png|avif|gif)$/i.test(origem);
    if(!validOrigin) return false;
    openEditor('ideas', null, false, {title:titulo.trim(), notes:notas.trim(), asset:origem});
    return true;
  }
  dialog.querySelectorAll('[data-pl-dismiss]').forEach(b=>b.addEventListener('click',()=>dialog.close()));
  dialog.addEventListener('close',()=>{
    editing=null;
    if(focusBack?.isConnected)focusBack.focus({preventScroll:true});
    else root.querySelector('[data-pl-action=new]')?.focus({preventScroll:true});
  });
  form.addEventListener('submit',async e=>{
    e.preventDefault();if(!editing||editing.saving)return;
    const ed=editing,values={...ed.original};
    for(const field of fields[ed.type]){
      if(Object.hasOwn(metrics,field)){const raw=formEl(field).value.trim();values[field]=raw===''?null:Number(raw);}
      else if(field!=='asset')values[field]=formEl(field).value.trim();
      if(!validField(field,values[field])){form.querySelector('.pl-form-error').textContent='Revise o campo '+({date:'data',title:'título'}[field]||field)+'.';return;}
    }
    ed.saving=true;form.querySelector('[type=submit]').disabled=true;
    try{
      await write(s=>{
        if(!ed.key||ed.fromIdea){
          const idea=ed.fromIdea?findRecord(s,'ideas',ed.key):null;
          if(ed.fromIdea&&(!idea||idea.removed))throw Error('A ideia já foi agendada ou removida em outra aba.');
          addRecord(s,ed.type,newRecord(ed.type,values));if(idea)idea.removed=true;
        } else {
          const row=findRecord(s,ed.type,ed.key);
          if(!row||row.removed)throw Error('Este item foi removido em outra aba.');
          const changes={};
          for(const key of fields[ed.type])if(ed.original[key]!==values[key])changes[key]=values[key];
          changeValues(row,changes);
        }
        if(ed.type==='posts'){
          selectDate(values.date);
          if(filterStatus&&filterStatus!==values.status){filterStatus='';root.querySelector('[data-pl-filter-status]').value='';}
          if(filterFormat&&filterFormat!==values.format){filterFormat='';root.querySelector('[data-pl-format]').value='';}
        } else if(!ed.key)allIdeas=true;
      },ed.fromIdea?'Ideia agendada.':ed.type==='posts'?'Postagem salva.':'Ideia salva.');
      dialog.close();
    }catch(error){form.querySelector('.pl-form-error').textContent=error.message;ed.saving=false;form.querySelector('[type=submit]').disabled=false;}
  });
  form.querySelector('[data-pl-remove]').addEventListener('click',async()=>{
    const ed=editing;if(!ed||ed.saving||!ed.key)return;
    if(!window.confirm('Excluir “'+ed.original.title+'” '+(ed.type==='posts'?'da agenda':'do banco de ideias')+'?'))return;
    await write(s=>{const r=findRecord(s,ed.type,ed.key);if(r)r.removed=true;},'Item excluído.');dialog.close();
  });
  function exportBackup(){
    const file=new Blob([JSON.stringify(state,null,2)],{type:'application/json'}),url=URL.createObjectURL(file),a=document.createElement('a');
    a.href=url;a.download='pulsar-agenda-'+today()+'.json';document.body.append(a);a.click();a.remove();
    setTimeout(()=>URL.revokeObjectURL(url),30000);notify('Backup exportado.');
  }
  const fileInput=root.querySelector('[data-pl-file]');
  fileInput.addEventListener('change',async()=>{
    const file=fileInput.files?.[0];fileInput.value='';if(!file)return;
    try{
      if(file.size>5*1024*1024)throw Error('Use um backup de até 5 MB.');
      const candidate=readBackup(JSON.parse(await file.text()));
      const msg='Importar '+active('posts',candidate).length+' postagens e '+active('ideas',candidate).length+' ideias? Nos itens com o mesmo identificador, valem as edições e exclusões do arquivo. Os outros itens deste aparelho serão preservados.';
      if(!window.confirm(msg))return;
      await write(s=>{
        const next={};
        for(const t of ['posts','ideas']){
          const rows = new Map(s[t].map(r=>[r.key,r]));
          for(const entry of candidate[t])rows.set(entry.key,entry);
          if(rows.size>maxEntries)throw Error('O total de itens excede o limite desta agenda.');
          next[t]=[...rows.values()];
        }
        s.posts=next.posts;s.ideas=next.ideas;
      },'Backup importado.');
    }catch(e){notify(e instanceof SyntaxError?'Arquivo inválido. Escolha um backup JSON da agenda.':e.message);}
  });

  root.addEventListener('click',e=>{
    const day=e.target.closest('[data-pl-date]'),action=e.target.closest('[data-pl-action]');
    if(day){selectDate(day.dataset.plDate);render();return;}
    if(!action)return;
    const key=action.dataset.key;
    switch(action.dataset.plAction){
      case 'week':mode='week';weekStart=selected;render();break;
      case 'month':mode='month';render();break;
      case 'today':selected=today();weekStart=selected;render();break;
      case 'prev':case 'next':{
        const delta=action.dataset.plAction==='next'?1:-1;
        selected=mode==='month'?shiftMonth(selected,delta):shift(selected,7*delta);
        if(mode==='week')weekStart=shift(weekStart,7*delta);render();break;
      }
      case 'new':openEditor('posts');break;
      case 'edit':openEditor('posts',key);break;
      case 'new-idea':openEditor('ideas');break;
      case 'edit-idea':openEditor('ideas',key);break;
      case 'convert':openEditor('posts',key,true);break;
      case 'more-ideas':allIdeas=!allIdeas;render();break;
      case 'export':exportBackup();break;
      case 'import':fileInput.click();break;
    }
  });
  root.addEventListener('change',e=>{
    const s=e.target;
    if(s.matches('[data-pl-format]')){filterFormat=s.value;render();}
    else if(s.matches('[data-pl-filter-status]')){filterStatus=s.value;render();}
    else if(s.matches('[data-pl-status]')){
      const key=s.dataset.plStatus,status=s.value;
      if(statuses.includes(status))write(data=>{const r=findRecord(data,'posts',key);if(r&&!r.removed)changeValues(r,{status});},'Status atualizado.');
    }
  });
  document.addEventListener('click',e=>{
    if(e.target.closest('[data-planner-new]'))openEditor('posts');
    else if(e.target.closest('[data-planner-idea]'))openEditor('ideas');
  });
  window.PulsarPlanner = Object.freeze({getNextPost,openBrief,openPlateIdea});
  window.addEventListener('storage',e=>{
    if((e.key===KEY||e.key===null)&&!volatile){state=readDisk();render();signalUpdate();}
  });
  window.addEventListener('pageshow',signalUpdate);
  document.addEventListener('visibilitychange',()=>{if(!document.hidden)signalUpdate();});
  render();
  signalUpdate();
})();
