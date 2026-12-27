export function memoryStorage(initial={}){
  const data=new Map(Object.entries(initial));
  return {
    getItem:key=>data.has(key)?data.get(key):null,
    setItem:(key,value)=>data.set(key,String(value)),
    dump:()=>Object.fromEntries(data)
  };
}

export function gameProfileAuthority(t,initial){
  const previous=Object.getOwnPropertyDescriptor(globalThis,'BaselineGameStorage');
  t.after(()=>{
    if(previous)Object.defineProperty(globalThis,'BaselineGameStorage',previous);
    else delete globalThis.BaselineGameStorage;
  });
  let canSave=false;
  const loads=[],temporary=[],saves=[];
  Object.defineProperty(globalThis,'BaselineGameStorage',{configurable:true,writable:true,value:{
    getProfile(app){loads.push(app);return structuredClone(initial);},
    setTemporaryProfile(app,profile){temporary.push({app,profile:structuredClone(profile)});},
    saveProfile(app,profile){saves.push({app,profile:structuredClone(profile)});return Promise.resolve(canSave);},
    canSave:()=>canSave
  }});
  return {loads,temporary,saves,setCanSave:value=>{canSave=Boolean(value);}};
}
