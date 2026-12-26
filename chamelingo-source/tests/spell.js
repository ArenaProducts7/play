// opens the write step for every item in every language, answers it, and reports any that are blank or refused
const {chromium}=require('/opt/node22/lib/node_modules/playwright');(async()=>{const b=await chromium.launch();await Promise.all(process.argv[2].split(',').map(async g=>{const p=await b.newPage({viewport:{width:360,height:740}});const er=[];p.on('pageerror',e=>er.push(e.message));await p.goto('http://127.0.0.1:8123/');const r=await p.evaluate(async g=>{S.players=[newPlayer('T',g)];S.cur=0;await ensure(g);const out=[];let n=0;
for(const id of Object.keys(ITEMS).filter(i=>ok(i))){for(const box of[0,3]){try{rec(id).b=box;lesson({resume:{a:{},q:[{k:'write',id}],i:0,ok:0,n:0,bad:{},good:{},run:0}});n++;
 if(document.querySelector('canvas.tr'))continue;const ty=document.querySelector('#ty');
 if(ty){ty.value=raw(id).replace(/[\s!?.]+$/u,'').replace(/^.*[ '’]/,'');document.querySelector('#ck').click()}
 else{const T=()=>[...document.querySelectorAll('.tiles .tile')];const ph=isPhrase(id);let want=ph?raw(id).split(' ').filter(w=>/[\p{L}\p{N}]/u.test(w)):null;
  if(want)want.forEach(w=>T().find(x=>!x.disabled&&x.textContent===w).click());
  else{let rest=raw(id).replace(/[\s!?.¡]+$/u,'');rest=latin()?rest.replace(/^.*[ '’]/,''):tx(id);const cl=x=>[...x].filter(c=>/[\p{L}\p{M}\p{N}ー]/u.test(c)).join('');rest=cl(rest);
   const go2=(r,used)=>{if(!r)return used;const t=T();for(let i=0;i<t.length;i++)if(!used.includes(i)&&t[i].textContent&&r.startsWith(cl(t[i].textContent))){const x=go2(r.slice(cl(t[i].textContent).length),[...used,i]);if(x)return x}return null};const path=go2(rest,[]);if(!path){out.push(id+' no path '+rest+' ['+T().map(t=>t.textContent)+']');continue}path.forEach(i=>T()[i].click())}
  document.querySelector('#ck').click()}
 if(!document.querySelector('#nx'))out.push(id+' refused '+raw(id))}catch(e){out.push(id+' '+box+' '+e.message)}
 const w=[...document.querySelectorAll('.les *')].some(e=>e.getBoundingClientRect().right>innerWidth+2&&!e.closest('svg')&&!e.closest('.cham'));if(w)out.push(id+' overflow');}}
return [n,...out.slice(0,12)]},g).catch(e=>'EVAL '+e.message.slice(0,200));console.log(g,r,er.slice(0,3))}));await b.close()})()
