/* Each attack owns its cards and values. Rendering/accessibility preferences stay outside the deck. */
(() => {
  const clone = value => JSON.parse(JSON.stringify(value));
  const ids = Object.keys(globalThis.impactPresets.limits);
  function create(saved) {
    const state = {active:saved?.active==='heavy'?'heavy':'normal',decks:{}};
    for(const name of ['normal','heavy']) {
      const defaults=globalThis.impactPresets[name], input=saved?.decks?.[name];
      const effects=Object.fromEntries(ids.map(id=>{
        const e=input?.effects?.[id], n=Number(e?.value);
        return [id,{on:typeof e?.on==='boolean'?e.on:defaults[id].on,value:Number.isFinite(n)?globalThis.impactPresets.nearestLevel(id,n):defaults[id].value}];
      }));
      const order=[...new Set((Array.isArray(input?.order)?input.order:[]).filter(id=>ids.includes(id))),...ids];
      state.decks[name]={effects,order:[...new Set(order)]};
    }
    return state;
  }
  function move(state,id,on,before=null) {
    const deck=state.decks[state.active];if(!deck.effects[id])return false;
    deck.effects[id].on=!!on;
    if(before===id)return true;
    deck.order=deck.order.filter(key=>key!==id);
    const index=deck.order.indexOf(before);deck.order.splice(index<0?deck.order.length:index,0,id);
    return true;
  }
  function recommend(state,key) {
    return applyValues(state,globalThis.impactPresets.recommendations[key]?.[state.active]);
  }
  function applyValues(state,values) {
    if(!values)return false;
    const deck=state.decks[state.active];
    // Cards returning to the library keep their tuning and relative order.
    for(const [id,effect] of Object.entries(deck.effects)){
      effect.on=Object.hasOwn(values,id);
      if(effect.on)effect.value=values[id];
    }
    deck.order=[...Object.keys(values),...deck.order.filter(id=>!deck.effects[id].on)];
    return true;
  }
  globalThis.impactDecks={create,move,clone,recommend,applyValues};
})();
