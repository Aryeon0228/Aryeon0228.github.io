// Versioned, optional browser persistence. Calculation state never depends on the UI mode.
export function loadState(key,version,storage=globalThis.localStorage){
 try{const value=JSON.parse(storage.getItem(key));return value?.version===version?value:null;}catch{return null;}
}
export function saveState(key,version,state,storage=globalThis.localStorage){
 try{storage.setItem(key,JSON.stringify({...state,version}));return true;}catch{return false;}
}
export function cloneParameters(params){return structuredClone(params);}
