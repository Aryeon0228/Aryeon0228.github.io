// Lucian UX/UI Prompt #219 · MIT License (c) 2026 Seokwoooo · https://lucianlabs.dev/uxui-prompt/#219
// Adapt the circular reveal to the existing page; never duplicate its DOM or WebGL scenes.
(function () {
  'use strict';
  const root=document.documentElement;
  const reduced=matchMedia('(prefers-reduced-motion: reduce)');
  let active=null, animation=null, queued=null, revision=0;
  const canAnimate=()=>!document.hidden&&!reduced.matches&&window.penumbraMotion?.enabled!==false;
  const repaint=()=>window.dispatchEvent(new Event('penumbra-theme-paint'));

  function cancel(){
    revision++;queued=null;
    active?.skipTransition();animation?.cancel();
    active=null;animation=null;
    root.classList.remove('pn-theme-reveal');
  }
  function drain(){
    if(active||!queued)return;
    const {button,theme,apply}=queued;queued=null;
    if(root.dataset.theme===theme)return;
    const update=()=>{apply(theme);repaint();};
    if(!document.startViewTransition||!canAnimate()){update();return;}
    const rect=button.getBoundingClientRect();
    const x=Math.max(0,Math.min(innerWidth,rect.left+rect.width/2));
    const y=Math.max(0,Math.min(innerHeight,rect.top+rect.height/2));
    const radius=Math.hypot(Math.max(x,innerWidth-x),Math.max(y,innerHeight-y))+2;
    root.style.setProperty('--pn-theme-x',`${x}px`);
    root.style.setProperty('--pn-theme-y',`${y}px`);
    root.classList.add('pn-theme-reveal');
    const token=++revision;
    let transition;
    try{
      // Synchronous repaint makes the new snapshot include the correct canvas colors.
      transition=document.startViewTransition(()=>{if(token===revision)update();});
      active=transition;
    }catch{
      root.classList.remove('pn-theme-reveal');update();return;
    }
    transition.ready.then(()=>{
      if(token!==revision)return;
      if(!canAnimate()){transition.skipTransition();return;}
      animation=root.animate({clipPath:[`circle(0px at ${x}px ${y}px)`,`circle(${radius}px at ${x}px ${y}px)`]},
        {duration:700,easing:'cubic-bezier(.65,0,.35,1)',fill:'both',pseudoElement:'::view-transition-new(root)'});
    }).catch(()=>{transition.skipTransition();});
    transition.finished.catch(()=>{}).finally(()=>{
      if(active!==transition)return;
      animation?.cancel();animation=null;active=null;
      root.classList.remove('pn-theme-reveal');
      drain();
    });
  }
  window.penumbraThemeReveal=Object.freeze({
    change(button,theme,apply){queued={button,theme,apply};drain();},cancel
  });
  // Keep the chosen theme if a transition is interrupted by reduced motion or resizing.
  const finish=()=>active?.skipTransition();
  reduced.addEventListener('change',()=>{if(reduced.matches)finish();});
  window.penumbraMotion?.subscribe(enabled=>{if(!enabled)finish();});
  window.addEventListener('resize',finish,{passive:true});
  document.addEventListener('visibilitychange',()=>{if(document.hidden)finish();});
})();
