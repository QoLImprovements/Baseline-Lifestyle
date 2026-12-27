import assert from 'node:assert/strict';

export function timerHarness(createManager, gameId, {auto=true}={}){
  let autoEnabled=auto;
  let visibility='visible';
  let wall=0;
  let perf=0;
  let nextId=1;
  const scheduled=new Map();
  const hiddenDurations=[];

  const manager=createManager({
    getGameId:()=>gameId,
    shouldAutoNext:()=>autoEnabled,
    onHiddenDuration:ms=>hiddenDurations.push(ms),
    getVisibilityState:()=>visibility,
    wallNow:()=>wall,
    perfNow:()=>perf,
    setTimer:(fn,ms)=>{
      const id=nextId++;
      scheduled.set(id,{fn,ms});
      return id;
    },
    clearTimer:id=>scheduled.delete(id)
  });

  return {
    manager,
    scheduled,
    hiddenDurations,
    setGame:id=>{gameId=id;},
    setAuto:enabled=>{autoEnabled=enabled;},
    hide:()=>{visibility='hidden';manager.handleVisibilityChange();},
    show:()=>{visibility='visible';manager.handleVisibilityChange();},
    advance:(ms)=>{wall+=ms;perf+=ms;},
    fireFirst:()=>{
      const first=[...scheduled.entries()][0];
      assert.ok(first,'expected a scheduled timer');
      scheduled.delete(first[0]);
      first[1].fn();
    }
  };
}
