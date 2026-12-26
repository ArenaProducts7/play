// plays whole lessons, a scene, the game and the test in several languages, checking errors and overflow
const {chromium}=require('/opt/node22/lib/node_modules/playwright');const G=process.argv[2].split(','),SH=process.argv[3];
(async()=>{const b=await chromium.launch({args:['--autoplay-policy=no-user-gesture-required']});await Promise.all(G.map(async g=>{const c=await b.newContext({viewport:{width:+(process.argv[4]||360),height:+(process.argv[5]||740)},reducedMotion:'reduce'});const p=await c.newPage();
const errs=[];p.on('pageerror',e=>errs.push(e.stack.slice(0,300)));
await p.addInitScript(()=>{delete window.SpeechRecognition;delete window.webkitSpeechRecognition});
await p.goto('http://127.0.0.1:8123/');await p.click("#all");await p.click(`#ll [data-g="${g}"]`);await p.waitForTimeout(300);await p.click("#go");await p.fill('#nm','T');await p.click('#ok');await p.waitForTimeout(250);if(await p.$('#layer [data-v=""]'))await p.click('#layer [data-v=""]');
const seen={};let n=0;
const over=async k=>{const o=await p.evaluate(()=>{const w=innerWidth;return [...document.querySelectorAll('#view *')].filter(e=>{const r=e.getBoundingClientRect();return r.width&&(r.right>w+2)&&!e.closest('svg')&&e.className!=='cham'}).slice(0,2).map(e=>e.tagName+'.'+e.className+Math.round(e.getBoundingClientRect().right))});if(o.length)errs.push(k+' overflow '+o)};
const run=async(tag)=>{for(let i=0;i<90;i++){if(!await p.$('.les #mid'))return n;const s=await p.evaluate(()=>{const x=JSON.parse(localStorage.getItem('chamelingo-1-lesson'));return x&&{...x.q[x.i],i:x.i,q:x.q.length}});if(!s)return n;n++;
 let kind=s.k;if(await p.$('canvas.tr'))kind='trace';else if(await p.$('#ty'))kind='typed';else if(s.k==='write')kind=(await p.$('.slot .tile,.slot:empty'))?'build':'spell';
 await over(tag+' '+s.k+' '+s.id);
 if(SH&&!seen[kind]){seen[kind]=1;await p.screenshot({path:`x_${g}_${kind}.png`})}
 if(s.k==='meet'){await p.click('#nx');continue}
 if(s.k==='hear'||s.k==='read'){if(i%7===3)await p.evaluate(id=>{const b=[...document.querySelectorAll('.op')].find(o=>o.dataset.o!==id);b&&b.click()},s.id);await p.click(`[data-o="${s.id}"]`)}
 else if(s.k==='say')await p.click('#sd');
 else if(kind==='trace'){await p.evaluate(()=>{const c=document.querySelector('canvas.tr'),r=c.getBoundingClientRect(),x=c.getContext('2d').getImageData(0,0,600,600).data;const ev=(t,X,Y)=>c['onpointer'+t]({pointerId:1,clientX:r.left+X/600*r.width,clientY:r.top+Y/600*r.height});c.setPointerCapture=()=>{};const P=[];for(let y=10;y<600;y+=26)for(let X=10;X<600;X+=26)if(x[(y*600+X)*4+3]>90)P.push([X,y]);P.forEach(q=>{ev('down',...q);ev('move',q[0]+2,q[1]);ev('up')})});await p.click('#ck')}
 else if(kind==='typed'){await p.fill('#ty',await p.evaluate(id=>raw(id).replace(/^.*[ '’]/,''),s.id));await p.click('#ck')}
 else {await p.evaluate(id=>{const T=()=>[...document.querySelectorAll('.tiles .tile')];const ph=isPhrase(id);let want=ph?raw(id).split(' ').filter(w=>/[\p{L}\p{N}]/u.test(w)):null;
  if(want)want.forEach(w=>T().find(x=>!x.disabled&&x.textContent===w).click());
  else{let rest=raw(id).replace(/[\s!?.¡]+$/u,'');rest=latin()?rest.replace(/^.*[ '’]/,''):tx(id);const cl=x=>[...x].filter(c=>/[\p{L}\p{M}\p{N}ー]/u.test(c)).join('');rest=cl(rest);
   const go2=(r,used)=>{if(!r)return used;const t=T();for(let i=0;i<t.length;i++)if(!used.includes(i)&&t[i].textContent&&r.startsWith(cl(t[i].textContent))){const x=go2(r.slice(cl(t[i].textContent).length),[...used,i]);if(x)return x}return null};const path=go2(rest,[]);if(!path)return;path.forEach(i=>T()[i].click())}},s.id);await p.waitForSelector('#ck');await p.click('#ck').catch(()=>{});}
 if(!await p.$('#nx')){errs.push(tag+' not accepted '+kind+' '+s.id+': '+await p.textContent('#ask')+' / '+(await p.textContent('#sl').catch(()=>'')));if(SH)await p.screenshot({path:`x_${g}_FAIL.png`});for(let k=0;k<3&&!await p.$('#nx');k++)await p.click('#ck').catch(()=>{})}
 if(!await p.$('#nx')){errs.push('stuck');return}
 await p.click('#nx')}};
await run('first');console.log(g,'first',n,await p.evaluate(()=>document.querySelector('#n1')?'ok':document.querySelector('#view').innerText.slice(0,300)));await over('end');
await p.click('#n1');for(let k=0;k<60;k++){if(await p.$('#a'))break;const o=await p.waitForSelector('.op,#sd,#a',{timeout:15000}).catch(()=>null);if(!o)break;const id=await p.evaluate(()=>{const l=[...document.querySelectorAll('.msg.me')].length;return scenes()[0].s.filter(x=>x[0]==='y')[l]?.[1]});if(await p.$('.op'))await p.click(`.op[data-o="${id}"]`);await p.waitForSelector('#sd');await p.waitForTimeout(100);await p.click('#sd').catch(()=>{});await p.waitForTimeout(200);}
if(!await p.$('#a')&&await p.evaluate(()=>scenes().length))errs.push('scene did not end');else if(await p.$('#b'))await p.click('#b');await p.evaluate(()=>shut());
const us=await p.evaluate(()=>units().map(u=>u.id));for(const u of us.filter((_,i)=>i%9==+process.env.P)){for(let k=0;k<2;k++){await p.evaluate(u=>go('lesson',{unit:u}),u);await run(u);}}
await p.evaluate(()=>{Object.values(L().i).forEach(r=>{r.b=2;r.nx=0;r.k=7})});await p.evaluate(()=>go('lesson',{review:true}));await run('review');await p.evaluate(()=>go('lesson',{test:'food'}));await run('test');
for(const s of['home','talk','cash','book','prog','group']){await p.evaluate(s=>go(s),s);await p.waitForTimeout(150);await over(s);if(SH)await p.screenshot({path:`x_${g}_${s}.png`})}
await p.evaluate(()=>go('game'));await p.waitForTimeout(300);if(SH)await p.screenshot({path:`x_${g}_game.png`});for(let k=0;k<5;k++){const id=await p.evaluate(()=>{const w=document.querySelector('#cw b').textContent;return [...document.querySelectorAll('.fly')].find(f=>tx(f.dataset.o)===w)?.dataset.o});await p.click(`.fly[data-o="${id}"]`,{force:true});await p.waitForTimeout(420)}
console.log(g,'steps',n,'score',await p.textContent('#sc'),'met',await p.evaluate(()=>metAll().length),errs.slice(0,8));}).map((x,i)=>x.catch(async e=>{console.log(e.message.slice(0,200));const p=b.contexts()[i]?.pages()[0];if(!p)return;await p.screenshot({path:'FAIL_'+G[i]+'.png'});console.log(G[i],e.message.slice(0,150),await p.evaluate(()=>localStorage.getItem('chamelingo-1-lesson')?.slice(0,300)+' | '+document.querySelector('#view').innerText.slice(0,400)));})));await b.close()})()
