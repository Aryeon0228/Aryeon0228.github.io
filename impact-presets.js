(() => {
  'use strict';
  const normal = {hitstop:30,shake:2,zoom:0,recoil:6,knockback:15,squash:10,flash:55,damage:1,muzzle:45,trail:1,particles:8,shockwave:0,defeatburst:16,shotsound:25,hitsound:30,breaksound:25,screenflash:0,lighting:25,camerakick:0,variation:0,casings:1,dust:4,scorch:0,oil:0,wreck:0,slowmo:0};
  const heavy = {hitstop:105,shake:10,zoom:6,recoil:20,knockback:58,squash:30,flash:110,damage:1,muzzle:95,trail:1,particles:38,shockwave:1,defeatburst:64,shotsound:40,hitsound:55,breaksound:50,screenflash:0,lighting:55,camerakick:7,variation:30,casings:1,dust:12,scorch:0,oil:6,wreck:5,slowmo:50};
  const limits = {hitstop:140,shake:16,zoom:8,recoil:24,knockback:70,squash:35,flash:180,damage:1,muzzle:120,trail:1,particles:50,shockwave:1,defeatburst:80,shotsound:100,hitsound:100,breaksound:100,screenflash:25,lighting:100,camerakick:18,variation:70,casings:1,dust:24,scorch:18,oil:20,wreck:10,slowmo:80};
  // Keep an editable nonzero value even when a preset leaves a card out.
  const fallback = {zoom:4,shockwave:1,screenflash:12,lighting:40,camerakick:6,variation:30,casings:1,dust:8,scorch:9,oil:6,wreck:5,slowmo:50};
  const build = values => Object.fromEntries(Object.entries(values).map(([id,value]) => [id,{on:value>0,value:value||fallback[id]||1}]));
  // Three perceptually distinct levels; preserve both authored attack presets.
  const levels = {
    hitstop:[30,65,105], shake:[2,6,10], zoom:[2,4,6], recoil:[6,13,20],
    knockback:[15,35,58], squash:[10,20,30], flash:[55,80,110], muzzle:[45,70,95],
    particles:[8,22,38], defeatburst:[16,40,64], shotsound:[25,32,40],
    hitsound:[30,42,55], breaksound:[25,38,50], screenflash:[5,12,25],
    lighting:[25,40,55], camerakick:[3,6,7], variation:[10,30,60],
    dust:[4,8,12], scorch:[4,9,16], oil:[3,6,12], wreck:[2,5,10], slowmo:[25,50,75]
  };
  const levelKind = id => ['hitstop','flash','muzzle','wreck'].includes(id) ? 'duration'
    : ['particles','defeatburst','dust','oil'].includes(id) ? 'count' : 'strength';
  const nearestLevel = (id,value) => levels[id]?.reduce((best,n) => Math.abs(n-value)<Math.abs(best-value)?n:best) ?? 1;
  globalThis.impactPresets = {normal:build(normal),heavy:build(heavy),limits,levels,levelKind,nearestLevel};
})();
