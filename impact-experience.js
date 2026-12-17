// The guide previews a mix in the arena. Only the explicit import writes a deck.
'use strict';
window.setupImpactExperience = ({applyMix, clearFlights, motionAllowed, activeDeck, importMix}) => {
  const $ = selector => document.querySelector(selector);
  const t = window.impactI18n.t;
  const game = window.impactGame;
  const stages = window.impactPresets.experiences;
  const cards = $('.guide-cards');
  const modes = [...document.querySelectorAll('[data-mode]')];
  const modeKey = 'impact-lab-mode';
  let guided, step = 0, hit = false;

  const buttons = stages.map((_, index) => {
    const button = document.createElement('button');
    button.type = 'button';
    button.innerHTML = `<span aria-hidden="true">0${index+1}</span><strong data-i18n="guide.stage.${index}"></strong>`;
    button.querySelector('strong').textContent = t('guide.stage.'+index);
    button.addEventListener('click', () => selectStep(index));
    $('.guide-steps').append(button);
    return button;
  });

  function feedback() {
    $('#guide-feedback').textContent = t((hit ? 'guide.after.' : 'guide.before.') + step);
  }
  function paintCards(previous) {
    const effects = game.getState().effects;
    const ids = Object.keys(stages[step || 1]);
    const actual = ids.filter(id => effects[id].on);
    const animate = previous && motionAllowed();
    cards.classList.toggle('preview', !step);
    $('#guide-count').textContent = step ? t('guide.count',{n:actual.length}) : '';
    $('#guide-reduced').hidden = !step || actual.length === ids.length;
    $('#guide-cards-title').textContent = t(step ? 'guide.cards' : 'guide.preview');
    const fragment = document.createDocumentFragment();
    let delay = 0;
    for (const id of ids) {
      const card = document.createElement('li');
      card.dataset.card = id;
      card.classList.toggle('suppressed', !!step && !effects[id].on);
      card.innerHTML = window.impactCardArt(id);
      card.append(document.createTextNode(t('effect.' + id)));
      fragment.append(card);
      if (animate && step && previous[id] !== stages[step][id]) {
        const added = !previous[id];
        card.animate([
          { opacity:added ? 0 : 1, transform:added ? 'translate(32px,22px) rotate(9deg)' : 'none' },
          { opacity:1, transform:'none', borderColor:'#aac7fa', backgroundColor:'#29374a', offset:.55 },
          { opacity:1, transform:'none', borderColor:'#36383e', backgroundColor:'#17191d' }
        ], { duration:580, delay, fill:'backwards', easing:'ease-out' });
        delay += 55;
      }
    }
    cards.replaceChildren(fragment);
  }
  function paint(previous) {
    if (!guided) return;
    buttons.forEach((button,index) => button.setAttribute('aria-pressed',String(index === step)));
    feedback();
    paintCards(previous);
    $('#guide-next').textContent = step === stages.length-1 ? t('guide.back') :
      t('guide.next',{name:t('guide.stage.'+(step+1))});
    $('#guide-import').textContent = t('guide.import',{deck:t('preset.'+activeDeck())});
    $('#guide-import').hidden = step === 0;
  }
  function selectStep(index) {
    const previous = stages[step];
    step = index;
    hit = false;
    game.setExperience(true);
    applyMix(stages[step]);
    paint(previous);
  }
  function setMode(next, remember = true) {
    if (guided === next) return;
    clearFlights();
    guided = next;
    $('#app').classList.toggle('is-guided',guided);
    $('#experience').hidden = !guided;
    $('#free-lab').hidden = guided;
    modes.forEach(button => button.setAttribute('aria-pressed',String((button.dataset.mode==='guide')===guided)));
    const arena = $('#arena');
    arena.dataset.i18nAriaLabel = guided ? 'guide.aria' : 'game.aria';
    arena.setAttribute('aria-label',t(arena.dataset.i18nAriaLabel));
    arena.setAttribute('aria-describedby',guided ? 'experience-hint' : 'game-instructions');
    if (guided) selectStep(step);
    else {
      game.setExperience(false);
      applyMix();
    }
    $('#effect-panel').scrollTop = 0;
    if (!remember) return;
    if (!guided && location.hash === '#guide') history.replaceState(history.state, '', location.pathname + location.search);
    try { localStorage.setItem(modeKey, guided ? 'guide' : 'free'); } catch {}
  }
  modes.forEach(button => button.addEventListener('click',()=>setMode(button.dataset.mode==='guide')));
  $('#guide-next').addEventListener('click',()=>selectStep((step+1)%stages.length));
  $('#guide-import').addEventListener('click',()=>{
    importMix(stages[step]);
    setMode(false);
    $('[data-mode="free"]').focus({preventScroll:true});
    $('.lab-modes').scrollIntoView({block:'nearest'});
  });
  window.addEventListener('impact:experience-hit',()=>{
    if (!guided || hit) return;
    hit = true;
    feedback();
  });
  window.addEventListener('impact:language',()=>paint());
  $('#reduced-toggle').addEventListener('change',()=>paint());
  window.addEventListener('impact:stats',({detail})=>{
    if (guided && hit && detail.hits === 0) { hit=false; feedback(); }
  });
  let startGuided = true;
  try { startGuided = localStorage.getItem(modeKey) !== 'free'; } catch {}
  // Previewing the home card's guide should not overwrite a saved free-play preference.
  setMode(location.hash === '#guide' || startGuided, false);
};
