(() => {
  'use strict';
  const $ = selector => document.querySelector(selector);
  const t = (key, values) => window.impactI18n.t(key, values);
  const tiles = [...document.querySelectorAll('[data-effect]')];
  const game = () => window.impactGame;
  let messageTimer, applying=false;
  const storeKey='impact-lab-decks-v1';
  let saved;try{saved=JSON.parse(localStorage.getItem(storeKey));}catch{}
  const model=window.impactDecks.create(saved?.version===1?saved:null);
  const undo={normal:null,heavy:null};
  const deck=()=>model.decks[model.active];
  function remember(){undo[model.active]=window.impactDecks.clone(deck());}
  function persist(){try{localStorage.setItem(storeKey,JSON.stringify({version:1,...model}));$('#deck-save-note').textContent=t('deck.saved');}catch{$('#deck-save-note').textContent=t('deck.unsaved');}}
  const zones={};
  for(const [name,key] of [['active','deck.active'],['library','deck.library']]){
    const zone=document.createElement('section');zone.className='deck-zone';zone.dataset.dropzone=name;
    const title=document.createElement('h3');title.id='zone-'+name;title.dataset.i18n=key;title.textContent=t(key);
    const list=document.createElement('div');list.className='deck-cards';list.id='cards-'+name;
    const empty=document.createElement('p');empty.className='deck-empty';empty.dataset.i18n=name==='active'?'deck.empty':'deck.full';empty.textContent=t(empty.dataset.i18n);
    zone.setAttribute('aria-labelledby',title.id);zone.append(title,list,empty);zones[name]={zone,list,empty};
  }
  zones.active.zone.querySelector('h3').classList.add('sr-only');
  const deckControls=document.createElement('div');deckControls.className='deck-management';
  deckControls.append($('#preset-description'),$('.deck-tools'),$('.deck-help'));
  $('#effects').replaceChildren(zones.active.zone,deckControls,zones.library.zone);
  const presets = window.impactPresets;

  function notify(message) {
    $('#status-message').textContent = message;
    $('#status-message').classList.add('show');
    clearTimeout(messageTimer);
    messageTimer = setTimeout(() => $('#status-message').classList.remove('show'), 2200);
  }
  let drag=null,suppressClick=false;
  function beginDrag(event,tile,grip){
    if(event.button!==0||drag)return;
    drag={id:tile.dataset.effect,x:event.clientX,y:event.clientY,px:event.clientX,py:event.clientY,grip,pointer:event.pointerId,tile,started:false};grip.setPointerCapture(event.pointerId);
  }
  function dragTarget(x,y){return document.elementFromPoint(x,y)?.closest('[data-dropzone]');}
  function paintDrag(){
    if(!drag?.started)return;
    drag.ghost.style.transform=`translate(${drag.px+12}px,${drag.py+12}px)`;
    const target=dragTarget(drag.px,drag.py);
    Object.values(zones).forEach(({zone})=>zone.classList.toggle('drop-ready',zone===target));
    // Scroll the card list under the pointer while holding a card at its edge.
    const list=target?.querySelector('.deck-cards');
    if(list){const box=list.getBoundingClientRect();if(drag.py<box.top+30)list.scrollTop-=8;else if(drag.py>box.bottom-30)list.scrollTop+=8;}
    const panel=$('#effect-panel'), panelBox=panel.getBoundingClientRect();
    if(panel.scrollHeight>panel.clientHeight&&getComputedStyle(panel).overflowY!=='visible'){
      if(drag.py>Math.min(innerHeight,panelBox.bottom)-34)panel.scrollTop+=7;
      else if(drag.py<panelBox.top+34)panel.scrollTop-=7;
    }else{
      if(drag.py>innerHeight-34)window.scrollBy(0,7);
      else if(drag.py<34)window.scrollBy(0,-7);
    }
    drag.frame=requestAnimationFrame(paintDrag);
  }
  document.addEventListener('pointermove',event=>{
    if(!drag||drag.pointer!==event.pointerId)return;
    drag.px=event.clientX;drag.py=event.clientY;
    if(!drag.started&&Math.hypot(drag.px-drag.x,drag.py-drag.y)>7){
      drag.started=true;suppressClick=true;drag.ghost=drag.tile.cloneNode(true);drag.ghost.querySelectorAll('[id]').forEach(el=>el.removeAttribute('id'));drag.ghost.removeAttribute('id');drag.ghost.classList.add('drag-ghost');drag.ghost.setAttribute('aria-hidden','true');drag.ghost.inert=true;document.body.append(drag.ghost);drag.tile.classList.add('is-dragging');paintDrag();
    }
    if(drag.started)event.preventDefault();
  },{passive:false});
  function endDrag(cancel=false){
    if(!drag)return;const current=drag;drag=null;
    if(current.started){
      cancelAnimationFrame(current.frame);current.ghost.remove();current.tile.classList.remove('is-dragging');
      if(!cancel){const target=dragTarget(current.px,current.py),before=document.elementFromPoint(current.px,current.py)?.closest('[data-effect]')?.dataset.effect;
        if(target)moveCard(current.id,target.dataset.dropzone==='active',before);
      }
      Object.values(zones).forEach(({zone})=>zone.classList.remove('drop-ready'));current.grip.focus();
    }
    if(current.grip.hasPointerCapture(current.pointer))current.grip.releasePointerCapture(current.pointer);
    setTimeout(()=>{suppressClick=false;},0);
  }
  document.addEventListener('pointerup',event=>{if(drag?.pointer===event.pointerId)endDrag();});document.addEventListener('pointercancel',event=>{if(drag?.pointer===event.pointerId)endDrag(true);});
  document.addEventListener('keydown',event=>{if(event.key==='Escape'){endDrag(true);document.querySelectorAll('.card-details[open]').forEach(details=>details.open=false);}});
  document.addEventListener('pointerdown',event=>{if(!event.target.closest('.card-details'))document.querySelectorAll('.card-details[open]').forEach(details=>details.open=false);});window.addEventListener('blur',()=>endDrag(true));
  function sameMix(a,b) {
    return Object.keys(b).every(id => a[id]?.on === b[id].on && (!b[id].on || a[id].value === b[id].value));
  }
  function applyMix() {
    applying=true;
    const reduced = game().getState().reduced;
    if(reduced) game().setReduced(false);
    for(const [id,e] of Object.entries(deck().effects)) game().setEffect(id,e.on,e.value);
    if(reduced) game().setReduced(true);
    applying=false;persist();sync(game().getState());
  }
  function moveCard(id,on,before) {
    remember();window.impactDecks.move(model,id,on,before);applyMix();
    notify(t('deck.moved',{name:t('effect.'+id),place:t(on?'deck.active':'deck.library')}));
  }
  function amount(id,n) {
    if(id==='wreck')return n+' '+t('unit.seconds');
    if(['hitstop','flash','muzzle'].includes(id)) return n+' ms';
    if(['particles','defeatburst','dust','oil'].includes(id)) return n+' '+t('unit.count');
    if(['zoom','squash','shotsound','hitsound','breaksound','lighting','screenflash','variation','slowmo'].includes(id)) return n+'%';
    return t('unit.amount')+' '+n;
  }
  tiles.forEach(tile => {
    const id = tile.dataset.effect;
    const description=tile.querySelector('.sr-only');description.className='effect-description';
    const details=document.createElement('details');details.className='card-details';
    const summary=document.createElement('summary');summary.innerHTML='<svg viewBox="0 0 20 20" aria-hidden="true"><circle cx="10" cy="10" r="7"/><path d="M10 9v5M10 6v.1"/></svg><span class="sr-only" data-i18n="card.details"></span>';summary.querySelector('span').textContent=t('card.details');
    details.append(summary,description);tile.append(details);
    details.addEventListener('toggle',()=>{if(details.open)document.querySelectorAll('.card-details[open]').forEach(other=>{if(other!==details)other.open=false;});});
    const grip=document.createElement('button');grip.type='button';grip.className='card-grip';grip.innerHTML=window.impactCardArt(id)+'<span class="drag-dots" aria-hidden="true"><svg viewBox="0 0 16 20"><path d="M5 4h.1M11 4h.1M5 10h.1M11 10h.1M5 16h.1M11 16h.1"/></svg></span>';tile.prepend(grip);
    grip.addEventListener('click',()=>{if(!suppressClick){moveCard(id,!deck().effects[id].on);grip.focus();}});
    grip.addEventListener('keydown',event=>{
      if(!['ArrowLeft','ArrowRight','ArrowUp','ArrowDown'].includes(event.key))return;
      event.preventDefault();const on=deck().effects[id].on, peers=deck().order.filter(key=>deck().effects[key].on===on),index=peers.indexOf(id),delta=['ArrowLeft','ArrowUp'].includes(event.key)?-1:1,next=index+delta;
      if(next<0||next>=peers.length)return;
      moveCard(id,on,delta<0?peers[next]:peers[next+1]);grip.focus();
    });
    grip.addEventListener('pointerdown',event=>beginDrag(event,tile,grip));
    if(presets.limits[id] === 1) return;
    const input = document.createElement('input');
    input.type='range'; input.min='1'; input.max=presets.limits[id]; input.step='1';
    input.id='amount-'+id;
    const output = document.createElement('output'); output.htmlFor=input.id;
    tile.querySelector('.effect-adjust').append(input,output);
    input.addEventListener('pointerdown',remember);input.addEventListener('keydown',event=>{if(event.key.startsWith('Arrow'))remember();});
    input.addEventListener('input', () => {deck().effects[id].value=Number(input.value);applyMix();});
  });
  function sync(state) {
    if (!state || applying) return;
    if (state.effects) {
      let count = 0;
      tiles.forEach(tile => {
        const effect = deck().effects[tile.dataset.effect];
        if (!effect) return;
        tile.querySelector('input[type=checkbox]').checked = !!effect.on;
        tile.querySelector('.effect-action').textContent = t(effect.on?'card.remove':'card.add');
        const range=tile.querySelector('input[type=range]');
        if(range){
          range.value=effect.value; range.disabled=!effect.on;
          range.setAttribute('aria-label',t('card.amount',{name:t('effect.'+tile.dataset.effect)}));
          range.setAttribute('aria-valuetext',amount(tile.dataset.effect,effect.value));
          tile.querySelector('output').textContent=amount(tile.dataset.effect,effect.value);
        }
        tile.classList.toggle('is-off', !effect.on);
        tile.querySelector('.card-grip').setAttribute('aria-label',t('deck.drag',{name:t('effect.'+tile.dataset.effect)}));
        tile.classList.toggle('motion-suppressed',effect.on&&!state.effects[tile.dataset.effect].on&&state.reduced);
        if (effect.on) count++;
      });
      for(const name of ['active','library']){
        const ids=deck().order.filter(id=>deck().effects[id].on===(name==='active'));
        const list=zones[name].list;
        // Only relocate changed cards; preserve the focused slider while values change.
        ids.forEach((id,index)=>{const tile=tiles.find(tile=>tile.dataset.effect===id);if(list.children[index]!==tile)list.insertBefore(tile,list.children[index]||null);});
        zones[name].empty.hidden=ids.length>0;
      }
      document.querySelectorAll('[data-preset]').forEach(button=>{const active=button.dataset.preset===model.active;button.setAttribute('aria-selected',String(active));button.tabIndex=active?0:-1;});
      $('#effects').setAttribute('aria-labelledby','deck-'+model.active);
      const unchanged=sameMix(deck().effects,presets[model.active]);
      $('#preset-description').textContent=state.reduced?t('deck.reduced'):t(unchanged?'preset.'+model.active+'.copy':'preset.custom');
      $('#undo-preset').disabled=!undo[model.active];
      $('#active-count').textContent = t(count ? 'effects.active' : 'effects.none', {count, total:tiles.length});
    }
    if (typeof state.auto === 'boolean') $('#auto-toggle').checked = state.auto;
    if (typeof state.reduced === 'boolean') $('#reduced-toggle').checked = state.reduced;
    if (typeof state.paused === 'boolean') {
      $('#pause-button').setAttribute('aria-pressed', String(state.paused));
      $('#pause-button span').textContent = t(state.paused ? 'resume' : 'pause');
      $('#pause-button').setAttribute('aria-label', t(state.paused ? 'resume' : 'pause'));
      $('#pause-button svg').innerHTML = state.paused ? '<path d="m6 3 10 7-10 7z"/>' : '<path d="M6 4v12M14 4v12"/>';
    }
  }
  tiles.forEach(tile => {
    const id=tile.dataset.effect;
    tile.querySelector('input[type=checkbox]').addEventListener('change',event=>{game().unlockAudio();moveCard(id,event.target.checked);tile.querySelector('input[type=checkbox]').focus();});
  });
  function selectDeck(name){if(model.active===name)return;model.active=name;applyMix();}
  const tabs=[...document.querySelectorAll('[data-preset]')];
  tabs.forEach((button,index)=>{
    button.addEventListener('click',()=>selectDeck(button.dataset.preset));
    button.addEventListener('keydown',event=>{if(!['ArrowLeft','ArrowRight','Home','End'].includes(event.key))return;event.preventDefault();const next=event.key==='Home'?tabs[0]:event.key==='End'?tabs[1]:tabs[1-index];selectDeck(next.dataset.preset);next.focus();});
  });
  $('#undo-preset').addEventListener('click',()=>{const previous=undo[model.active];if(!previous)return;remember();model.decks[model.active]=previous;applyMix();});
  $('#clear-deck').addEventListener('click',()=>{remember();Object.values(deck().effects).forEach(e=>e.on=false);applyMix();});
  $('#reset-deck').addEventListener('click',()=>{remember();model.decks[model.active]=window.impactDecks.create().decks[model.active];applyMix();});
  $('#auto-toggle').addEventListener('change', event => game().setAuto(event.target.checked));
  $('#reduced-toggle').addEventListener('change', event => game().setReduced(event.target.checked));
  $('#pause-button').addEventListener('click', () => { game().unlockAudio(); game().setPaused(!game().getState().paused); });
  $('#reset-button').addEventListener('click', () => { game().reset(); notify(t('message.reset')); });
  $('#panel-button').addEventListener('click', () => {
    const hidden = $('#app').classList.toggle('controls-hidden');
    $('#panel-button').setAttribute('aria-expanded', String(!hidden));
    paintPanel();
    window.dispatchEvent(new Event('resize'));
  });
  $('#fullscreen-button').addEventListener('click', async () => {
    try {
      if (document.fullscreenElement) await document.exitFullscreen();
      else if (document.documentElement.requestFullscreen) await document.documentElement.requestFullscreen();
      else notify(t('message.fullscreen.unsupported'));
    } catch { notify(t('message.fullscreen.failed')); }
  });
  function paintFullscreen() {
    const full = !!document.fullscreenElement;
    $('#fullscreen-button').setAttribute('aria-pressed', String(full));
    $('#fullscreen-button span').textContent = t(full ? 'fullscreen.exit' : 'fullscreen');
    $('#fullscreen-button').setAttribute('aria-label', t(full ? 'fullscreen.exit' : 'fullscreen'));
  }
  function paintPanel() {
    const hidden = $('#app').classList.contains('controls-hidden');
    $('#panel-button span').textContent = t(hidden ? 'panel.show' : 'panel.hide');
    $('#panel-button').setAttribute('aria-label', t(hidden ? 'panel.show.aria' : 'panel.hide.aria'));
  }
  function paintLanguage() {
    clearTimeout(messageTimer);
    $('#status-message').classList.remove('show');
    $('#reset-button span').textContent = t('reset');
    $('#reset-button').setAttribute('aria-label', t('reset'));
    $('#pause-button').title = t('pause.hint');
    $('#reset-button').title = t('reset.hint');
    paintPanel(); paintFullscreen(); sync(game().getState());
  }
  document.addEventListener('fullscreenchange', paintFullscreen);
  window.addEventListener('impact:language', paintLanguage);
  window.addEventListener('impact:settings', event => sync(event.detail));
  window.addEventListener('impact:stats', event => sync({paused:event.detail.paused, auto:event.detail.auto}));
  applyMix();
  paintLanguage();
})();
