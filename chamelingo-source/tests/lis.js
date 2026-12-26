// the Listen and Photo screens with a pretend microphone and a test sign: node lis.js listen|photo
const { chromium } = require('playwright');
(async () => {
  const b = await chromium.launch({ args: ['--use-fake-ui-for-media-stream', '--use-fake-device-for-media-stream', '--use-file-for-fake-audio-capture=/tmp/mic.wav%noloop', '--autoplay-policy=no-user-gesture-required'] });
  const c = await b.newContext({ viewport: { width: 390, height: 844 }, locale: 'en-GB' }), p = await c.newPage();
  p.on('pageerror', e => console.log('ERR', e.message));
  await p.addInitScript(() => { window.LINGO_HOST = location.origin + '/hf/'; });
  await p.goto('http://localhost:8200/');
  await p.evaluate(m => { S.players = [newPlayer('Ana', 'es')]; S.cur = 0; P().skin = 'studio'; trySkin = null; P().ear = 'tiny'; P().tm = m; go('talk'); }, process.argv[2]);
  if (process.argv[2] === 'listen') {
    await p.click('#ls');
    for (let i = 0; i < 14; i++) { await p.waitForTimeout(3000); if (i % 3 === 0) console.log(await p.textContent('#lm')); if ((await p.$$('.heard')).length > 1) break; }
    await p.screenshot({ path: '/tmp/s_l1.png' }); console.log(await p.innerText('#lg2'));
  } else {
    await p.setInputFiles('input[type=file]', '/root/app/eng/t/es.jpg');
    await p.waitForFunction(() => document.querySelector('.pl') || /didn|No words/.test(document.querySelector('#ps')?.textContent), null, { timeout: 40000 });
    await p.screenshot({ path: '/tmp/s_p1.png' }); console.log(await p.textContent('#ps'));
    await p.click('#gm');
    await p.waitForFunction(() => document.querySelector('.pl .q') || /didn’t load/.test(document.querySelector("#ps").textContent), null, { timeout: 50000 });
    await p.evaluate(() => { document.querySelector('#view').scrollTop = 9999; });
    await p.screenshot({ path: '/tmp/s_p2.png' }); console.log(await p.innerText('#pr'));
  }
  await b.close();
})().catch(e => { console.log('FAIL', e.message.slice(0, 300)); process.exit(); });
