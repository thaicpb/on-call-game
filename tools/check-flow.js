#!/usr/bin/env node
'use strict';
// Validate every illustrated replay, plus failure/recovery, scaling and bot filtering in all load scenarios.
const fs=require('fs'), vm=require('vm'), assert=require('assert'), path=require('path');
process.chdir(path.join(__dirname,'..'));
const c=vm.createContext({console,UI:{vi:{},en:{},ja:{}},REDUCED:true, devicePixelRatio:1,
  setTimeout,clearTimeout,setInterval,clearInterval,document:{querySelector(){return null;}},
  tx:(k,...a)=>k+' '+a.join(' '), esc:s=>String(s), pressureSimEnd(){}, penalty(){},
  $:()=>({addEventListener(){}})});
for(const f of ['js/core.js','js/topics.js',...fs.readdirSync('js/incidents').filter(x=>x.endsWith('.js')).map(x=>'js/incidents/'+x),'js/flow.js','js/overload.js']) vm.runInContext(fs.readFileSync(f,'utf8'),c,{filename:f});
vm.runInContext('renderSim=()=>{};updateSim=()=>{};',c);
const run=s=>vm.runInContext(s,c);
let rows=0;
for(const inc of run('INCIDENTS').filter(x=>x.kind!=='sim')){
  for(let p=0;p<inc.patches.length;p++) for(let i=0;i<inc.replay.length;i++){
    const passed=!!inc.patches[p].out[i][1];
    const m=run(`flowCodeModel(INCIDENTS.find(x=>x.id==='${inc.id}'),${i},${passed},false)`);
    assert.equal(m.passed,passed,inc.id);
    const type=inc.replay[i][0];
    if(type==='load'||type==='check') assert.equal(m.blocked,false,inc.id);
    else if(type==='attack'||type==='bad'||(inc.flow.stop||[]).includes(i)) assert.equal(m.blocked,passed,inc.id);
    else assert.equal(m.blocked,!passed,inc.id);
    rows++;
  }
}
for(const id of ['flash','baddeploy','extslow','dbhog','cachedown','botflood','memleak','zoneloss']){
  run(`sim=simNew(INCIDENTS.find(x=>x.id==='${id}')); for(let i=0;i<18;i++) simStep();`);
  let x=run('flowLoadModel(sim)');
  assert(Number.isFinite(x.m.webThrough)&&Number.isFinite(x.m.dbRequests),id);
  if(id==='zoneloss') {assert.equal(x.dead,3); assert.equal(x.live,3);}
  if(id==='memleak') {assert(x.dead>0);run("simApply('rollback')");assert.equal(run('flowLoadModel(sim).dead'),0);}
  if(id==='botflood') {assert(x.m.traffic>x.m.legit);run("simApply('waf');sim.cur=simCompute()");assert.equal(run('flowLoadModel(sim).m.traffic'),x.m.legit);}
  if(id==='cachedown') {assert(x.e.cacheDown);run("simApply('recache');sim.cur=simCompute()");assert(!run('flowLoadModel(sim).e.cacheDown'));}
  const before=run('sim.nodes');run("simAct('scale')");assert.equal(run('flowLoadModel(sim).pending'),1);
  run('for(let i=0;i<5;i++)simStep()');assert(run('sim.nodes')>=before,id);
}
run('stopSim()');
console.log('OK: '+rows+' kết quả replay của 21 bài và trạng thái của 8 kịch bản Quá tải.');
