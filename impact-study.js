(() => {
  'use strict';
  const t=(key,values)=>window.impactI18n.t(key,values);
  const root=document.getElementById('impact-study');
  const rows=[...root.querySelectorAll('[data-study-deck]')];
  let currentModel,currentState,request=0;
  function update(model,state){
    currentModel=model;currentState=state;
    for(const row of rows){
      const effect=model.decks[row.dataset.studyDeck].effects.hitstop;
      const ms=effect.on?effect.value:0;
      row.classList.toggle('is-current',model.active===row.dataset.studyDeck);
      row.querySelector('output').textContent=ms?`${ms} ms`:t('study.off');
      row.querySelector('.study-time-track span').style.width=`${ms/140*100}%`;
      row.querySelector('.study-frame-count').textContent=t('study.frames',{frames:Number((ms*.06).toFixed(1))});
    }
    document.getElementById('study-reduced').hidden=!state.reduced;
  }
  const status=document.getElementById('study-audio-status');
  for(const button of root.querySelectorAll('[data-study-sound]')){
    button.addEventListener('click',async()=>{
      const turn=++request;
      let result='unavailable';
      try{result=await window.impactGame.previewImpactSound(button.dataset.studySound);}catch{}
      if(turn!==request)return;
      status.textContent=result==='played'?t('study.played',{name:t('study.'+button.dataset.studySound)}):t(result==='paused'?'study.audio.paused':'study.audio.failed');
    });
  }
  window.addEventListener('impact:language',()=>{
    ++request;status.textContent='';
    if(currentModel)update(currentModel,currentState);
  });
  window.impactStudy={update};
})();
