// the first conversation, straight after the first lesson
const { chromium } = require('playwright');
(async () => {
  const b = await chromium.launch({ args: ['--autoplay-policy=no-user-gesture-required'] }), p = await b.newPage({ viewport: { width: 360, height: 740 } });
  p.on('pageerror', e => console.log('ERR', e.message));
  await p.goto('http://127.0.0.1:8123/');
  await p.evaluate(async () => { micOff = true; S.players = [newPlayer('T', 'pl')]; S.cur = 0; await ensure('pl'); go('scene', { ...scenes()[0], first: 1 }); });
  for (let i = 0; i < 26; i++) {
    await p.waitForTimeout(1000);
    const s = await p.evaluate(() => ({ n: document.querySelectorAll('.msg').length, me: document.querySelectorAll('.msg.me').length, ft: document.querySelector('#ft')?.innerText.replace(/\n/g, '|').slice(0, 90) }));
    if (i % 4 === 0) console.log(JSON.stringify(s));
    await p.evaluate(() => { const l = document.querySelectorAll('.msg.me').length, id = scenes()[0].s.filter(x => x[0] === 'y')[l]?.[1], o = document.querySelector(`.op[data-o="${id}"]`), sd = document.querySelector('#sd'); o ? o.click() : sd && sd.click(); });
    if (await p.$('#a')) { console.log('ended'); break; }
  }
  await b.close();
})();
