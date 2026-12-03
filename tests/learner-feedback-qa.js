'use strict';
/* Synthetic data only. Assessment must work WITHOUT the whole content bank loaded. */
const assert=require('node:assert/strict'),fs=require('node:fs');
const F=require('../study/learner-feedback.js');
const now=Date.parse('2026-12-01T11:00:00Z');
let n=0;const ok=(x,m)=>{assert.ok(x,m);n++;};
const R=sections=>({v:1,grade:'grade8',sections});
ok(F.assess(R({}),now).state==='empty','missing is not zero proficiency');
const ago=n=>now-n*86400000;
ok(F.assess(R({math:{attempts:[{s:'f8-a',t:ago(29),ok:false},{s:'f8-a',t:ago(28),ok:false}]} }),now).state==='stale','stale repeated errors not a current weakness');
ok(F.assess(R({math:{attempts:[{s:'f8-a',t:ago(1),ok:false},{s:'f8-a',t:ago(0),ok:false}]} }),now).state==='practice','two errors same math skill suggest practice');
ok(F.assess(R({math:{attempts:[{s:'f8-a',t:ago(1),ok:false},{s:'f8-a',t:ago(1),ok:false},{s:'f8-a',t:ago(0),ok:true}]} }),now).state!=='practice','later correct attempt clears same-skill issue');
ok(F.assess(R({reading:{tasks:{'sv:buss:t1':{at:now,n:2,lastOk:false}}}}),now).title.includes('lästexten'),'reading retries recognised');
ok(F.assess(R({reading:{tasks:{'sv:buss:t1':{at:now,n:2,self:1}}}}),now).state!=='practice','open/self-scored answer not mislabelled incorrect');
ok(F.assess(R({vocab:{attempts:{'sv:ord:meaning':{n:2,at:now,wrong:2,last:false}}}}),now).title.includes('ord'),'vocabulary repetition recognised');
ok(F.assess(R({vocab:{attempts:{'sv:ord:meaning':{n:2,at:now,wrong:2,last:true}}}}),now).state!=='practice','last correct word no longer flagged');
ok(F.assess(R({math:{attempts:[{s:'f8-a',x:'p0',first:true,t:ago(1),ok:true,h:0},{s:'f8-a',x:'p1',first:true,t:ago(1),ok:true,h:0},{s:'f8-a',x:'p2',first:true,t:ago(0),ok:true,h:0}]}}),now).state==='positive','positive note requires three actual independent correct results');
ok(F.assess(R({math:{attempts:[{s:'f8-a',t:ago(1),ok:true,h:3},{s:'f8-a',t:ago(1),ok:true,h:0},{s:'f8-a',t:ago(0),ok:true,h:0}]}}),now).state!=='positive','hint use never labelled fully independent');
ok(F.assess(R({exam:{attempts:[{finishedAt:now,total:10,correct:4}]}}),now).state==='practice','low recorded practice exam suggests practice not diagnosis');
ok(F.assess(R({learning:{attempts:[{lesson:'sv-x',at:ago(1),ok:false},{lesson:'sv-y',at:now,ok:false},{lesson:'sv-z',at:now,ok:true}]}}),now).state==='practice','learning attempts evaluated without curriculum metadata');
ok(F.assess(R({learning:{attempts:[{lesson:'sv-x',at:ago(1),ok:false},{lesson:'sv-x',at:now-1000,ok:false},{lesson:'sv-x',at:now,ok:true}]}}),now).state!=='practice','same language lesson corrected later is not a permanent problem');

ok(F.assess(R({math:{attempts:[{s:'f8-a',t:ago(40),ok:false},{s:'f8-a',t:ago(39),ok:false}]},reading:{tasks:{new:{at:now,ok:true,lastOk:true,n:1}}}}),now).state!=='practice','old math errors never overrule fresh reading activity');
ok(F.assess(R({vocab:{attempts:{'sv:ord:meaning':{n:2,at:ago(35),wrong:3,last:false}}},learning:{attempts:[{lesson:'sv-x',at:now,ok:true}]}}),now).state!=='practice','old vocabulary errors never overrule fresh language activity');
ok(F.assess(R({math:{attempts:[],lessons:{'f8-a':{step:2,done:false,t:now}}}}),now).state!=='empty','recorded lesson steps count as progress even before first answer');

const mixed=(mathAt,otherAt,kind)=>R({
 math:{attempts:[{s:'f8-a',t:mathAt-1,ok:false},{s:'f8-a',t:mathAt,ok:false}]},
 ...(kind==='reading'?{reading:{tasks:{new:{at:otherAt,n:2,lastOk:false}}}}:
    kind==='vocab'?{vocab:{attempts:{word:{at:otherAt,n:2,wrong:2,last:false}}}}:
    kind==='learning'?{learning:{attempts:[{lesson:'sv-1',at:otherAt-2,ok:false},{lesson:'sv-2',at:otherAt-1,ok:false},{lesson:'sv-3',at:otherAt,ok:false}]}}:
    {exam:{attempts:[{finishedAt:otherAt,total:10,correct:3}]}})
});
for(const [kind,title] of [['reading','lästexten'],['vocab','ord'],['learning','förklara'],['exam','prov']]){
 ok(F.assess(mixed(ago(1),now,kind),now).title.toLowerCase().includes(title),
  'more recent '+kind+' need outranks older maths');
 ok(F.assess(mixed(now,ago(1),kind),now).title.includes('mattemoment'),
  'more recent maths need outranks older '+kind);
}
ok(F.assess(R({math:{attempts:[{s:'f8-a',x:'p0',first:true,t:ago(1),ok:true,h:0},{s:'f8-a',x:'p0',first:true,t:now-1000,ok:true,h:0},{s:'f8-a',x:'p0',first:true,t:now,ok:true,h:0}]}}),now).state!=='positive',
  'repeating the same question cannot imply independent mastery');

// English vs Swedish must lead to the right actual subject, not a hardcoded Swedish page.
for(const [parts,dest] of [
 [{reading:{tasks:{'en:article:q1':{at:now,n:2,lastOk:false}}}},'../lara/#/texter/en'],
 [{reading:{tasks:{'sv:article:q1':{at:now,n:2,lastOk:false}}}},'../lara/#/texter/sv'],
 [{vocab:{attempts:{'en:word:definition':{n:2,at:now,wrong:2,last:false}}}},'../lara/#/ord/en'],
 [{vocab:{attempts:{'sv:ord:definition':{n:2,at:now,wrong:2,last:false}}}},'../lara/#/ord/sv'],
 [{learning:{attempts:[{lesson:'en-a',at:now-1000,ok:false},{lesson:'en-b',at:now,ok:false}]}},'../lara/#/studio/en']
])ok(F.assess(R(parts),now).href===dest,'personal next action opens correct language and exercise route: '+dest);

const html=fs.readFileSync('study/index.html','utf8'),sw=fs.readFileSync('sw.js','utf8'),setup=fs.readFileSync('study/setup.js','utf8');
ok(html.includes('learner-feedback.js?v=1.0.0')&&sw.includes('./study/learner-feedback.js?v=1.0.0'),'helper mounted and offline precached');
ok(setup.includes('F.assess(M.readLocal(g,localStorage))')&&!setup.includes('M.summary(report,M.metaFrom(window))'),'feedback not dependent on unloaded curriculum bank');
ok(!/localStorage\.setItem|service_role|supabase\.from|fetch\(/.test(fs.readFileSync('study/learner-feedback.js','utf8')),'feedback is a local read-only pure computation');
console.log('LEARNER FEEDBACK QA '+n+'/'+n+' PASS');