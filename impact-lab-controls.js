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
  const originals = {};
  for (const name of ['normal','heavy']) {
    if (saved?.version === 1 && saved.originals?.[name]) {
      originals[name] = window.impactDecks.create({decks:saved.originals}).decks[name];
    }
  }
  const undo={normal:null,heavy:null};
  const deck=()=>model.decks[model.active];
  function remember(){undo[model.active]=window.impactDecks.clone(deck());}
  function persist(){try{localStorage.setItem(storeKey,JSON.stringify({version:1,...model,originals}));$('#deck-save-note').textContent=t('deck.saved');}catch{$('#deck-save-note').textContent=t('deck.unsaved');}}
  const zones={};
  for(const [name,key] of [['active','deck.active'],['library','deck.library']]){
    const zone=document.createElement('section');zone.className='deck-zone';zone.dataset.dropzone=name;
    const title=document.createElement('h3');title.id='zone-'+name;title.dataset.i18n=key;title.textContent=t(key);
    const list=document.createElement('div');list.className='deck-cards';list.id='cards-'+name;
    const empty=document.createElement('p');empty.className='deck-empty';empty.dataset.i18n=name==='active'?'deck.empty':'deck.full';empty.textContent=t(empty.dataset.i18n);
    zone.setAttribute('aria-labelledby',title.id);zone.append(title,list,empty);zones[name]={zone,list,empty};
  }
  // Keep both sets mounted so cards can be dragged between them.
  const activeHead=document.createElement('div');activeHead.className='deck-zone-head';
  activeHead.append(zones.active.zone.querySelector('h3'),$('.deck-help'));
  zones.active.zone.prepend(activeHead);
  zones.active.list.before($('.deck-tools'));
  $('#effects').replaceChildren(zones.active.zone,zones.library.zone);
  $('.attack-presets').after($('#preset-description'));
  $('#effects').after($('#impact-study'));
  const panel=$('#effect-panel');
  const jumpBar=$('.deck-nav');
  const study=$('#impact-study');
  const jumpButtons=[...jumpBar.querySelectorAll('[data-jump]')];
  const innerScroll=()=>getComputedStyle(panel).overflowY==='auto';
  $('#zone-active').tabIndex=-1;
  $('#zone-library').tabIndex=-1;

  // The editor scrolls in the side panel on wide screens, or under the pinned arena on phones.
  function jumpToSection(name){
    const editor=name==='editor';
    if(name==='study')study.open=true;
    const target=editor?$('#free-lab'):name==='study'?study:zones[name].zone;
    const nested=innerScroll();
    if(nested && editor) panel.scrollTop=0;
    else {
      // Sticky offsets include the Lab header and, on phones, the pinned arena.
      const top=nested ? panel.getBoundingClientRect().top+parseFloat(getComputedStyle(panel).paddingTop)
                       : parseFloat(getComputedStyle(jumpBar).top);
      const offset=target.getBoundingClientRect().top-top-(editor?8:jumpBar.offsetHeight+6);
      (nested?panel:window).scrollBy({top:offset,behavior:'instant'});
    }
    const focus=editor?$('[data-preset][aria-selected="true"]'):name==='study'?study.querySelector('summary'):$('#zone-'+name);
    focus.focus({preventScroll:true});
    updateJumpBar();
  }
  document.querySelectorAll('[data-jump]').forEach(button=>button.addEventListener('click',()=>jumpToSection(button.dataset.jump)));
  function updateJumpBar(){
    if($('#free-lab').hidden||!jumpBar.getClientRects().length)return;
    const edge=jumpBar.getBoundingClientRect().bottom+32;
    const studyTop=study.getBoundingClientRect().top;
    const atEnd=innerScroll()?panel.scrollTop+panel.clientHeight>=panel.scrollHeight-2:scrollY+innerHeight>=document.documentElement.scrollHeight-2;
    const current=studyTop<=edge||(atEnd&&study.open)?'study':zones.library.zone.getBoundingClientRect().top<=edge||atEnd?'library':'editor';
    jumpButtons.forEach(button=>{
      if(button.dataset.jump===current)button.setAttribute('aria-current','location');
      else button.removeAttribute('aria-current');
    });
  }
  let jumpFrame;
  function scheduleJumpBar(){
    if(!jumpFrame)jumpFrame=requestAnimationFrame(()=>{jumpFrame=0;updateJumpBar();});
  }
  for(const scroller of [window,panel])scroller.addEventListener('scroll',scheduleJumpBar,{passive:true});
  const jumpObserver=new ResizeObserver(scheduleJumpBar);
  for(const element of [jumpBar,$('#free-lab'),zones.active.zone,zones.library.zone,study])jumpObserver.observe(element);

  const presets = window.impactPresets;
  const icons = {
    all:'M3 3h7v7H3zM14 3h7v7h-7zM3 14h7v7H3zM14 14h7v7h-7z',
    camera:'M3 7h12v11H3zM15 10l6-3v11l-6-3',
    time:'M21 12a9 9 0 1 1-18 0 9 9 0 1 1 18 0M12 7v5l4 2',
    reaction:'M3 9h18v10H3zM8 13v2m8-2v2M12 3v3M5 4l2 2m12-2-2 2',
    attack:'M14 2 4 14h7l-1 8 10-12h-7z',
    visual:'M10 3Q10 12 2 13q8 1 8 9 1-8 9-9-8-1-9-10ZM19 2v6m-3-3h6',
    debris:'M4 9l5 3 2 8-8-2zM13 4l7-2-2 7-5 1zM15 14l6-2-1 8z',
    sound:'M3 9h4l5-4v14l-5-4H3zM16 9q3 3 0 6m3-9q6 6 0 12'
  };
  const icon = key => `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="${icons[key]}"/></svg>`;
  const categoryOf = Object.fromEntries(Object.entries(presets.categories)
    .flatMap(([key, ids]) => ids.map(id => [id, key])));
  const filters = {normal:'all', heavy:'all'};
  function choices(kind, keys, choose) {
    const group = document.createElement('div');
    group.className = 'deck-choices ' + kind + '-choices';
    group.setAttribute('role','group');
    group.dataset.i18nAriaLabel = kind+'.label';
    group.setAttribute('aria-label',t(kind+'.label'));
    for (const key of keys) {
      const button = document.createElement('button');
      button.type='button';
      button.dataset[kind]=key;
      if (kind==='category') button.innerHTML=icon(key);
      const label=document.createElement('span');
      label.dataset.i18n=kind+'.'+key;
      label.textContent=t(label.dataset.i18n);
      button.append(label);
      button.addEventListener('click',()=>choose(key));
      group.append(button);
    }
    return group;
  }
  const mixKeys = Object.keys(presets.recommendations);
  const mixes = choices('mix',mixKeys,key=>{
    clearFlights();
    remember();
    originals[model.active] ??= window.impactDecks.clone(deck());
    window.impactDecks.recommend(model,key);
    applyMix();
  });
  const mixHeading=document.createElement('div');
  mixHeading.className='mix-heading';
  mixHeading.innerHTML='<span data-i18n="mix.label"></span><button type="button" data-i18n="mix.restore"></button>';
  const restore=mixHeading.querySelector('button');
  mixHeading.firstChild.textContent=t('mix.label');
  restore.textContent=t('mix.restore');
  restore.addEventListener('click',()=>{
    clearFlights();
    remember();
    model.decks[model.active]=originals[model.active];
    delete originals[model.active];
    applyMix();
    $('#deck-'+model.active).focus({preventScroll:true});
  });
  $('#effects').before(mixHeading,mixes);
  const fanSelection={normal:null,heavy:null};
  const fan=zones.library.list;
  fan.classList.add('card-fan');
  const fanHelp=document.createElement('p');fanHelp.className='fan-help';fanHelp.dataset.i18n='fan.help';fanHelp.textContent=t('fan.help');
  const fanNav=document.createElement('div');fanNav.className='fan-navigation';
  const fanPrevious=document.createElement('button'),fanNext=document.createElement('button'),fanCount=document.createElement('span');
  for(const [button,direction] of [[fanPrevious,-1],[fanNext,1]]){
    button.type='button';button.innerHTML=`<svg viewBox="0 0 24 24" aria-hidden="true"><path d="${direction<0?'m14 6-6 6 6 6':'m10 6 6 6-6 6'}"/></svg>`;
    button.addEventListener('click',()=>browseFan(direction));
  }
  fanCount.setAttribute('role','status');fanCount.setAttribute('aria-live','polite');
  fanNav.append(fanPrevious,fanCount,fanNext);
  zones.library.zone.append(fanNav,fanHelp);
  const categories=choices('category',['all',...Object.keys(presets.categories)],key=>{
    if(filters[model.active]===key)return;
    filters[model.active]=key;
    fanSelection[model.active]=null;
    fan.querySelectorAll('details[open]').forEach(el=>el.open=false);
    // Only cards that were not already on screen are dealt in. Cards shared by both filters
    // glide to their new place; restarting the deal on them made them snap back and jerk.
    const shown=tile=>!tile.hidden&&!tile.classList.contains('fan-away');
    const before=new Set(tiles.filter(shown));
    fan.classList.remove('dealing');
    tiles.forEach(tile=>tile.classList.remove('fan-enter'));
    layoutFan();
    if(motionAllowed() && !fan.hidden){
      const entering=tiles.filter(tile=>tile.parentElement===fan&&shown(tile)&&!before.has(tile));
      if(entering.length){
        entering.forEach(tile=>tile.classList.add('fan-enter'));
        void fan.offsetWidth;
        fan.classList.add('dealing');
      }
    }
  });
  const dealt=event=>{
    if(event.animationName!=='deal-cards')return;
    event.target.classList.remove('fan-enter');
    if(!fan.querySelector('.fan-enter'))fan.classList.remove('dealing');
  };
  fan.addEventListener('animationend',dealt);
  fan.addEventListener('animationcancel',dealt);
  const handHeading=document.createElement('div');
  handHeading.className='hand-heading';
  const categorySelect=document.createElement('select');
  categorySelect.className='hand-category';
  categorySelect.dataset.i18nAriaLabel='category.label';
  categorySelect.setAttribute('aria-label',t('category.label'));
  for(const button of categories.children){
    const key=button.dataset.category;
    const option=new Option(t('category.'+key),key);
    option.dataset.i18n='category.'+key;
    categorySelect.add(option);
  }
  categorySelect.addEventListener('change',()=>categories.children[categorySelect.selectedIndex].click());
  handHeading.append($('#zone-library'),categorySelect);
  fan.before(handHeading,categories);
  const matchesFilter=id=>filters[model.active]==='all'||categoryOf[id]===filters[model.active];
  const libraryIds=()=>deck().order.filter(id=>!deck().effects[id].on && matchesFilter(id));
  function selectFan(id,focus=false){
    if(!libraryIds().includes(id))return;
    fanSelection[model.active]=id;
    fan.querySelectorAll('details[open]').forEach(el=>el.open=false);
    layoutFan();
    if(focus)fan.querySelector(`[data-effect="${id}"] .card-grip`).focus({preventScroll:true});
  }
  function browseFan(direction,focus=false){
    const ids=libraryIds();if(!ids.length)return;
    const index=Math.max(0,ids.indexOf(fanSelection[model.active]));
    selectFan(ids[(index+direction+ids.length)%ids.length],focus);
  }
  function layoutFan(){
    const ids=libraryIds();
    if(!ids.includes(fanSelection[model.active]))fanSelection[model.active]=ids[Math.min(2,ids.length-1)]||null;
    const selected=ids.indexOf(fanSelection[model.active]);
    const filter=filters[model.active];
    categorySelect.value=filter;
    for(const button of categories.children)button.setAttribute('aria-pressed',String(button.dataset.category===filter));
    zones.library.empty.hidden=ids.length>0;
    zones.library.empty.textContent=t(filter==='all'?'deck.full':'category.empty');
    const sample=zones.active.list.querySelector('.effect-tile');
    const cardWidth=sample?Math.round(sample.getBoundingClientRect().width):(matchMedia('(pointer:coarse)').matches?150:124);
    if(cardWidth)fan.style.setProperty('--card-w',cardWidth+'px');
    const compact=fan.clientWidth<460,reach=compact?2:3;
    const spread=compact?Math.max(8,Math.min(22,(fan.clientWidth-136)/4)):Math.min(28,(fan.clientWidth-156)/6);
    tiles.forEach(tile=>{
      const index=ids.indexOf(tile.dataset.effect),inFan=index!==-1;
      let offset=index-selected;
      if(offset>ids.length/2)offset-=ids.length;
      if(offset<-ids.length/2)offset+=ids.length;
      const distance=Math.abs(offset),current=inFan&&offset===0,hidden=inFan&&distance>reach;
      tile.classList.toggle('fan-selected',current);tile.classList.toggle('fan-away',hidden);
      tile.hidden=tile.parentElement===fan && !inFan;
      tile.inert=hidden||tile.hidden;
      if(hidden)tile.setAttribute('aria-hidden','true');else tile.removeAttribute('aria-hidden');
      tile.querySelector('.card-grip').tabIndex=inFan&&!current?-1:0;
      tile.querySelector('input[type=checkbox]').tabIndex=inFan&&!current?-1:0;
      tile.querySelector('summary').tabIndex=inFan&&!current?-1:0;
      if(inFan){
        tile.style.setProperty('--fan-x',`${offset*spread}px`);
        tile.style.setProperty('--fan-y',`${distance*distance*(compact?3:2.5)}px`);
        tile.style.setProperty('--fan-angle',`${offset*(compact?6:7)}deg`);
        tile.style.setProperty('--fan-scale',String(1-distance*.055));
        tile.style.setProperty('--fan-delay',`${distance*30}ms`);
        tile.style.setProperty('--fan-depth',String(10-distance));
      }
    });
    const front=fan.querySelector('.fan-selected');
    if(front&&front.offsetHeight)fan.style.setProperty('--hand-height',front.offsetHeight+'px');
    fan.querySelectorAll('.fan-peek').forEach(tile=>{if(tile.classList.contains('fan-away')||tile.hidden)tile.classList.remove('fan-peek');});
    fan.hidden=!ids.length;fanHelp.hidden=!ids.length;fanNav.hidden=ids.length<2;
    fanPrevious.disabled=fanNext.disabled=ids.length<2;
    fanPrevious.setAttribute('aria-label',t('fan.previous'));fanNext.setAttribute('aria-label',t('fan.next'));
    fanCount.textContent=ids.length?`${selected+1} / ${ids.length}`:'';
    fanCount.setAttribute('aria-label',t('fan.position',{index:selected+1,total:ids.length,name:ids.length?t('effect.'+ids[selected]):''}));
    zones.library.zone.classList.toggle('fan-reduced',!motionAllowed());
  }
  // Mouse hover lifts the card nearest the pointer in place; the hand does not re-sort under the pointer.
  function peekAt(x){
    const box=fan.getBoundingClientRect(),center=box.left+box.width/2;
    let best=null,bestDistance=Infinity;
    for(const tile of fan.children){
      if(!tile.classList?.contains('effect-tile')||tile.hidden||tile.classList.contains('fan-away'))continue;
      const distance=Math.abs(x-(center+parseFloat(tile.style.getPropertyValue('--fan-x')||0)));
      if(distance<bestDistance){best=tile;bestDistance=distance;}
    }
    fan.querySelectorAll('.fan-peek').forEach(tile=>{if(tile!==best)tile.classList.remove('fan-peek');});
    best?.classList.add('fan-peek');
  }
  fan.addEventListener('pointermove',event=>{if(event.pointerType==='mouse'&&!drag)peekAt(event.clientX);});
  fan.addEventListener('pointerleave',()=>fan.querySelectorAll('.fan-peek').forEach(tile=>tile.classList.remove('fan-peek')));
  // Sideways trackpad or wheel scrolling browses the hand; vertical scrolling still moves the page.
  let wheelTravel=0;
  fan.addEventListener('wheel',event=>{
    if(Math.abs(event.deltaX)<=Math.abs(event.deltaY))return;
    event.preventDefault();wheelTravel+=event.deltaX;
    while(Math.abs(wheelTravel)>=48){browseFan(Math.sign(wheelTravel));wheelTravel-=Math.sign(wheelTravel)*48;}
  },{passive:false});
  // A drag that starts between cards also browses.
  fan.addEventListener('pointerdown',event=>{
    if(event.button!==0||drag||event.target.closest('.card-grip,button,summary,input,label,.card-details'))return;
    drag={swipeOnly:true,x:event.clientX,y:event.clientY,px:event.clientX,py:event.clientY,grip:fan,pointer:event.pointerId,tile:null,started:false};
  });
  const swipeStep=()=>matchMedia('(pointer:coarse)').matches?36:44;
  function scrubFan(start,dx){
    const ids=libraryIds();if(!ids.length)return;
    const index=((start-Math.round(dx/swipeStep()))%ids.length+ids.length)%ids.length;
    if(ids[index]!==fanSelection[model.active])selectFan(ids[index]);
  }
  // Spread the hand when the collection first enters view, rather than offscreen at page load.
  const fanObserver=new IntersectionObserver(entries=>{
    for(const entry of entries)if(entry.isIntersecting){fan.classList.add('fan-ready');fanObserver.unobserve(fan);}
  },{threshold:.2});
  fanObserver.observe(fan);
  new ResizeObserver(()=>layoutFan()).observe(fan);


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
      else if(drag.py<jumpBar.getBoundingClientRect().bottom+32)panel.scrollTop-=7;
    }else{
      if(drag.py>innerHeight-34)window.scrollBy(0,7);
      else if(drag.py<jumpBar.getBoundingClientRect().bottom+32)window.scrollBy(0,-7);
    }
    drag.frame=requestAnimationFrame(paintDrag);
  }
  document.addEventListener('pointermove',event=>{
    if(!drag||drag.pointer!==event.pointerId)return;
    drag.px=event.clientX;drag.py=event.clientY;
    if(drag.swipe){scrubFan(drag.start,drag.px-drag.x);event.preventDefault();return;}
    if(!drag.started&&Math.hypot(drag.px-drag.x,drag.py-drag.y)>7){
      const inHand=drag.swipeOnly||fan.contains(drag.tile);
      if(inHand&&(drag.swipeOnly||Math.abs(drag.px-drag.x)>Math.abs(drag.py-drag.y))){
        drag.swipe=true;suppressClick=true;drag.start=Math.max(0,libraryIds().indexOf(fanSelection[model.active]));
        if(!drag.grip.hasPointerCapture?.(drag.pointer))drag.grip.setPointerCapture?.(drag.pointer);
        fan.classList.add('is-swiping');event.preventDefault();return;
      }
      if(drag.swipeOnly)return;
      drag.started=true;suppressClick=true;drag.ghost=drag.tile.cloneNode(true);drag.ghost.querySelectorAll('[id]').forEach(el=>el.removeAttribute('id'));drag.ghost.removeAttribute('id');drag.ghost.classList.remove('fan-away','fan-selected');drag.ghost.classList.add('drag-ghost');drag.ghost.setAttribute('aria-hidden','true');drag.ghost.inert=true;document.body.append(drag.ghost);drag.tile.classList.add('is-dragging');paintDrag();
    }
    if(drag.started)event.preventDefault();
  },{passive:false});
  function endDrag(cancel=false){
    if(!drag)return;const current=drag;drag=null;fan.classList.remove('is-swiping');
    if(current.started){
      cancelAnimationFrame(current.frame);const dragRect=current.ghost.getBoundingClientRect();current.ghost.remove();current.tile.classList.remove('is-dragging');
      if(!cancel){const target=dragTarget(current.px,current.py),before=document.elementFromPoint(current.px,current.py)?.closest('[data-effect]')?.dataset.effect;
        if(target)moveCard(current.id,target.dataset.dropzone==='active',before,dragRect);
      }
      Object.values(zones).forEach(({zone})=>zone.classList.remove('drop-ready'));current.grip.focus({preventScroll:true});
    }
    if(current.grip.hasPointerCapture?.(current.pointer))current.grip.releasePointerCapture(current.pointer);
    setTimeout(()=>{suppressClick=false;},0);
  }
  document.addEventListener('pointerup',event=>{if(drag?.pointer===event.pointerId)endDrag();});document.addEventListener('pointercancel',event=>{if(drag?.pointer===event.pointerId)endDrag(true);});
  document.addEventListener('keydown',event=>{if(event.key==='Escape'){endDrag(true);document.querySelectorAll('.card-details[open]').forEach(details=>details.open=false);}});
  document.addEventListener('pointerdown',event=>{if(!event.target.closest('.card-details'))document.querySelectorAll('.card-details[open]').forEach(details=>details.open=false);});window.addEventListener('blur',()=>endDrag(true));
  function sameMix(a,b) {
    return Object.keys(b).every(id => a[id]?.on === b[id].on && (!b[id].on || a[id].value === b[id].value));
  }
  function applyMix(preview = null) {
    applying=true;
    const reduced = game().getState().reduced;
    if(reduced) game().setReduced(false);
    for(const [id,e] of Object.entries(deck().effects)){
      if(preview)game().setEffect(id,Object.hasOwn(preview,id),preview[id] ?? e.value);
      else game().setEffect(id,e.on,e.value);
    }
    if(reduced) game().setReduced(true);
    applying=false;if(!preview)persist();sync(game().getState());
  }
  const flights=new Map(), shifts=new Set();
  const motionQuery=matchMedia('(prefers-reduced-motion: reduce)');
  const motionAllowed=()=>!motionQuery.matches&&!game().getState().reduced;
  function clearFlights(){
    for(const flight of flights.values())flight.cancel();
    for(const animation of shifts)animation.cancel();
    flights.clear();shifts.clear();
  }
  function cloneCard(tile){
    const clone=tile.cloneNode(true);clone.removeAttribute('id');
    clone.querySelectorAll('[id]').forEach(el=>el.removeAttribute('id'));
    clone.querySelectorAll('details').forEach(el=>el.open=false);
    clone.classList.remove('is-dragging','fan-away','fan-selected');clone.classList.add('card-flight');
    clone.setAttribute('aria-hidden','true');clone.inert=true;return clone;
  }
  function animateMove(tile,from,clone,previous){
    if(!motionAllowed()){clone.remove();return;}
    const to=tile.getBoundingClientRect(), panel=$('#effect-panel').getBoundingClientRect();
    // Keep distant destinations at the visible edge; never scroll away from the user's controls.
    const mobile=!innerScroll(), play=$('.play-area').getBoundingClientRect();
    const top=Math.max(0,mobile?play.bottom:panel.top,jumpBar.getBoundingClientRect().bottom)+8;
    const bottom=Math.min(innerHeight,panel.bottom)-8;
    const visible=to.top>=top&&to.bottom<=bottom;
    const endX=Math.max(Math.max(8,panel.left),Math.min(to.left,Math.min(innerWidth,panel.right)-from.width));
    const endY=Math.max(top,Math.min(to.top,Math.max(top,bottom-from.height)));
    Object.assign(clone.style,{left:from.left+'px',top:from.top+'px',width:from.width+'px',height:from.height+'px'});
    document.body.append(clone);
    const dx=endX-from.left,dy=endY-from.top, tilt=dx<0?-5:5;
    const animation=clone.animate([
      {transform:'translate(0,0) scale(1) rotate(0deg)',opacity:.96},
      {transform:`translate(${dx*.48}px,${dy*.48-24}px) scale(.92) rotate(${tilt}deg)`,opacity:.92,offset:.48},
      {transform:`translate(${dx}px,${dy}px) scale(${visible?1:.45}) rotate(0deg)`,opacity:visible?1:0}
    ],{duration:360,easing:'cubic-bezier(.2,0,0,1)'});
    const arrival=visible?tile.animate([{opacity:0},{opacity:1}],{duration:360,easing:'steps(1,end)'}):null;
    const flight={cancel(){animation.cancel();arrival?.cancel();clone.remove();}};
    flights.set(tile.dataset.effect,flight);
    animation.finished.catch(()=>{}).finally(()=>{clone.remove();if(flights.get(tile.dataset.effect)===flight)flights.delete(tile.dataset.effect);});
    for(const [other,rect] of previous){
      if(other===tile||other.parentElement!==zones.active.list)continue;const next=other.getBoundingClientRect();
      if(next.bottom<top||next.top>bottom)continue;
      const x=rect.left-next.left,y=rect.top-next.top;
      if(!x&&!y)continue;
      const shift=other.animate([{transform:`translate(${x}px,${y}px)`},{transform:'translate(0,0)'}],{duration:240,easing:'cubic-bezier(.2,0,0,1)'});
      shifts.add(shift);shift.finished.catch(()=>{}).finally(()=>shifts.delete(shift));
    }
  }
  motionQuery.addEventListener('change',()=>{if(!motionAllowed())clearFlights();layoutFan();});
  window.addEventListener('resize',clearFlights);
  function moveCard(id,on,before,dragRect) {
    const tile=tiles.find(tile=>tile.dataset.effect===id);if(!tile)return;
    clearFlights();
    const from=dragRect||tile.getBoundingClientRect();
    const animate=motionAllowed()&&from.bottom>0&&from.top<innerHeight;
    const clone=animate?cloneCard(tile):null;
    const previous=animate?new Map(tiles.map(other=>[other,other.getBoundingClientRect()])):null;
    tile.querySelector('details').open=false;
    remember();
    if(on){const ids=libraryIds(),index=ids.indexOf(id);fanSelection[model.active]=ids[index+1]||ids[index-1]||null;}
    else {
      if(!matchesFilter(id))filters[model.active]=categoryOf[id];
      fanSelection[model.active]=id;
    }
    window.impactDecks.move(model,id,on,before);applyMix();
    if(clone)animateMove(tile,from,clone,previous);
    notify(t('deck.moved',{name:t('effect.'+id),place:t(on?'deck.active':'deck.library')}));
  }
  // Korean units attach to the number (64개, 0.6초); Latin units keep a space.
  const withUnit=(n,unit)=>/^[가-힣]/.test(unit)?n+unit:n+' '+unit;
  function amount(id,n) {
    if(id==='wreck')return withUnit(n,t('unit.seconds'));
    if(['hitstop','hitstun','flash','muzzle'].includes(id)) return n+' ms';
    if(['particles','defeatburst','dust','oil'].includes(id)) return withUnit(n,t('unit.count'));
    if(['zoom','squash','shotsound','hitsound','breaksound','lighting','screenflash','variation','slowmo'].includes(id)) return n+'%';
    return t('unit.amount')+' '+n;
  }
  tiles.forEach(tile => {
    const id = tile.dataset.effect;
    // Exposed corners and names are useful targets too, especially in a narrow hand.
    tile.addEventListener('click',event=>{
      if(!suppressClick&&!deck().effects[id].on&&fanSelection[model.active]!==id){
        event.preventDefault();event.stopPropagation();selectFan(id,true);
      }
    },true);
    const description=tile.querySelector('.sr-only');description.className='effect-description';
    const descriptionText=document.createElement('span');descriptionText.dataset.i18n=description.dataset.i18n;
    descriptionText.textContent=description.textContent;delete description.dataset.i18n;description.replaceChildren(descriptionText);
    const details=document.createElement('details');details.className='card-details';
    const summary=document.createElement('summary');summary.innerHTML='<svg viewBox="0 0 20 20" aria-hidden="true"><circle cx="10" cy="10" r="7"/><path d="M10 9v5M10 6v.1"/></svg><span class="sr-only" data-i18n="card.details"></span>';summary.querySelector('span').textContent=t('card.details');
    details.append(summary,description);tile.append(details);
    details.addEventListener('toggle',()=>{if(details.open)document.querySelectorAll('.card-details[open]').forEach(other=>{if(other!==details)other.open=false;});});
    const grip=document.createElement('button');grip.type='button';grip.className='card-grip';grip.innerHTML=window.impactCardArt(id)+`<span class="card-category" aria-hidden="true">${icon(categoryOf[id])}</span>`;tile.prepend(grip);
    grip.addEventListener('click',()=>{if(!suppressClick){if(!deck().effects[id].on)selectFan(id,true);else{moveCard(id,false);grip.focus({preventScroll:true});}}});
    grip.addEventListener('keydown',event=>{
      if(!['ArrowLeft','ArrowRight','ArrowUp','ArrowDown'].includes(event.key))return;
      event.preventDefault();const on=deck().effects[id].on;
      if(!on){browseFan(['ArrowLeft','ArrowUp'].includes(event.key)?-1:1,true);return;}
      const peers=deck().order.filter(key=>deck().effects[key].on===on),index=peers.indexOf(id),delta=['ArrowLeft','ArrowUp'].includes(event.key)?-1:1,next=index+delta;
      if(next<0||next>=peers.length)return;
      moveCard(id,on,delta<0?peers[next]:peers[next+1]);grip.focus({preventScroll:true});
    });
    grip.addEventListener('pointerdown',event=>beginDrag(event,tile,grip));
    if(presets.limits[id] === 1) return;
    const group=tile.querySelector('.effect-adjust');
    group.classList.add('effect-levels');group.setAttribute('role','radiogroup');
    const output=document.createElement('span');output.className='effect-value';description.append(output);
    presets.levels[id].forEach((value,index)=>{
      const button=document.createElement('button');button.type='button';button.className='effect-level';
      button.setAttribute('role','radio');button.dataset.level=index;group.append(button);
      function choose(){remember();deck().effects[id].value=value;applyMix();}
      button.addEventListener('click',choose);
      button.addEventListener('keydown',event=>{
        if(!['ArrowLeft','ArrowRight','ArrowUp','ArrowDown','Home','End'].includes(event.key))return;
        event.preventDefault();
        const next=event.key==='Home'?0:event.key==='End'?2:(index+(['ArrowLeft','ArrowUp'].includes(event.key)?2:1))%3;
        const target=group.children[next];target.click();target.focus({preventScroll:true});
      });
    });
  });
  // Level pictograms: strength = rising bars, duration = line length, count = number of dots.
  function levelIcon(kind,index){
    const on='currentColor', off='currentColor" opacity=".28';
    let body='';
    if(kind==='duration'){
      body=`<rect x="2" y="9" width="16" height="2" rx="1" fill="${off}"/><rect x="2" y="8" width="${[5,10,16][index]}" height="4" rx="2" fill="${on}"/>`;
    }else if(kind==='count'){
      const dots=[[10,10],[5,10],[15,10],[7.5,5.5],[12.5,5.5],[7.5,14.5],[12.5,14.5]];
      const shown=[1,3,7][index];
      body=dots.map(([x,y],i)=>`<circle cx="${x}" cy="${y}" r="1.9" fill="${i<shown?on:off}"/>`).join('');
    }else{
      body=[[3,12,4],[8,8,8],[13,4,12]].map(([x,y,h],i)=>`<rect x="${x}" y="${y}" width="4" height="${h}" rx="1" fill="${i<=index?on:off}"/>`).join('');
    }
    return `<svg viewBox="0 0 20 20" aria-hidden="true">${body}</svg>`;
  }
  function sync(state) {
    if (!state || applying) return;
    if (state.effects) {
      let count = 0;
      tiles.forEach(tile => {
        const effect = deck().effects[tile.dataset.effect];
        if (!effect) return;
        tile.querySelector('input[type=checkbox]').checked = !!effect.on;
        tile.querySelector('.effect-action').textContent = t(effect.on?'card.remove':'card.add');
        const group=tile.querySelector('.effect-levels');
        if(group){
          const id=tile.dataset.effect, kind=presets.levelKind(id);
          group.setAttribute('aria-label',t('level.'+kind+'.label',{name:t('effect.'+id)}));
          [...group.children].forEach((button,index)=>{
            const selected=effect.value===presets.levels[id][index];
            const label=t('level.'+kind+'.'+index);
            if(button.dataset.icon!==kind){button.innerHTML=levelIcon(kind,index);button.dataset.icon=kind;}
            button.setAttribute('aria-label',label);button.title=label;
            button.setAttribute('aria-checked',String(selected));button.disabled=!effect.on;
            button.tabIndex=selected&&effect.on?0:-1;
          });
          tile.querySelector('.effect-value').textContent=amount(id,effect.value);
        }
        tile.classList.toggle('is-off', !effect.on);
        tile.querySelector('.card-grip').title=t('category.'+categoryOf[tile.dataset.effect]);
        tile.querySelector('.card-grip').setAttribute('aria-label',t(effect.on?'deck.drag':'fan.select',{name:t('effect.'+tile.dataset.effect)}));
        tile.classList.toggle('motion-suppressed',effect.on&&!state.effects[tile.dataset.effect].on&&state.reduced);
        if (effect.on) count++;
      });
      for(const name of ['active','library']){
        const ids=deck().order.filter(id=>deck().effects[id].on===(name==='active'));
        const list=zones[name].list;
        // Only relocate changed cards; preserve the focused level button while values change.
        ids.forEach((id,index)=>{const tile=tiles.find(tile=>tile.dataset.effect===id);if(list.children[index]!==tile)list.insertBefore(tile,list.children[index]||null);});
        zones[name].empty.hidden=ids.length>0;
      }
      layoutFan();
      window.impactStudy?.update(model,state);
      document.querySelectorAll('[data-preset]').forEach(button=>{const active=button.dataset.preset===model.active;button.setAttribute('aria-selected',String(active));button.tabIndex=active?0:-1;});
      $('#effects').setAttribute('aria-labelledby','deck-'+model.active);
      restore.hidden=!originals[model.active];
      let mixKey;
      for(const button of mixes.children){
        const values=presets.recommendations[button.dataset.mix][model.active];
        const selected=Object.keys(values).length===count && Object.entries(values).every(([id,n])=>deck().effects[id].on && deck().effects[id].value===n);
        if(selected)mixKey=button.dataset.mix;
        button.setAttribute('aria-pressed',String(selected));
      }
      const unchanged=sameMix(deck().effects,presets[model.active]);
      const description=mixKey ? 'mix.'+mixKey+'.copy' : unchanged ? 'preset.'+model.active+'.copy' : 'preset.custom';
      $('#preset-description').textContent=t(state.reduced?'deck.reduced':description);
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
    tile.querySelector('input[type=checkbox]').addEventListener('change',event=>{game().unlockAudio();moveCard(id,event.target.checked);tile.querySelector('input[type=checkbox]').focus({preventScroll:true});});
  });
  function selectDeck(name){if(model.active===name)return;clearFlights();model.active=name;applyMix();}
  const tabs=[...document.querySelectorAll('[data-preset]')];
  tabs.forEach((button,index)=>{
    button.addEventListener('click',()=>selectDeck(button.dataset.preset));
    button.addEventListener('keydown',event=>{if(!['ArrowLeft','ArrowRight','Home','End'].includes(event.key))return;event.preventDefault();const next=event.key==='Home'?tabs[0]:event.key==='End'?tabs[1]:tabs[1-index];selectDeck(next.dataset.preset);next.focus();});
  });
  $('#undo-preset').addEventListener('click',()=>{clearFlights();const previous=undo[model.active];if(!previous)return;remember();model.decks[model.active]=previous;applyMix();});
  $('#clear-deck').addEventListener('click',()=>{clearFlights();remember();Object.values(deck().effects).forEach(e=>e.on=false);applyMix();});
  $('#reset-deck').addEventListener('click',()=>{clearFlights();remember();model.decks[model.active]=window.impactDecks.create().decks[model.active];applyMix();});
  $('#auto-toggle').addEventListener('change', event => game().setAuto(event.target.checked));
  $('#reduced-toggle').addEventListener('change', event => {clearFlights();game().setReduced(event.target.checked);});
  $('#pause-button').addEventListener('click', () => { game().unlockAudio(); game().setPaused(!game().getState().paused); });
  $('#reset-button').addEventListener('click', () => { game().reset(); notify(t('message.reset')); });
  function setPanelHidden(hidden) {
    $('#app').classList.toggle('controls-hidden', hidden);
    $('#panel-button').setAttribute('aria-expanded', String(!hidden));
    paintPanel();
    window.dispatchEvent(new Event('resize'));
  }
  $('#panel-button').addEventListener('click', () => setPanelHidden(!$('#app').classList.contains('controls-hidden')));
  $('.lab-modes').addEventListener('click', event => {
    if (event.target.closest('[data-mode]') && $('#app').classList.contains('controls-hidden')) setPanelHidden(false);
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
    $('#fullscreen-button').title = t(full ? 'fullscreen.exit' : 'fullscreen');
    $('#fullscreen-button').setAttribute('aria-label', $('#fullscreen-button').title);
  }
  function paintPanel() {
    const hidden = $('#app').classList.contains('controls-hidden');
    $('#panel-button span').textContent = t(hidden ? 'panel.show' : 'panel.hide');
    $('#panel-button').title = t(hidden ? 'panel.show.aria' : 'panel.hide.aria');
    $('#panel-button').setAttribute('aria-label', $('#panel-button').title);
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
  window.setupImpactExperience({
    applyMix, clearFlights, motionAllowed, activeDeck:()=>model.active,
    importMix(values){
      remember();
      originals[model.active] ??= window.impactDecks.clone(deck());
      window.impactDecks.applyValues(model,values);
    }
  });
  paintLanguage();
})();
