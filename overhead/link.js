/* Joins the phone (overhead/) to a big screen (tv/). The two find each other with a 6-digit code over Supabase Realtime,
   the same service the online games use. Picture and sound then go straight from one to the other and are never stored.
   Plain older JavaScript on purpose: TV browsers are often years behind. */
(function () {
  'use strict';
  var ICE = { iceServers: [{ urls: ['stun:stun.l.google.com:19302', 'stun:stun.cloudflare.com:3478'] }] };

  function channel(code, got, state) {
    var C = window.BOARD_CONFIG || {}, topic = 'realtime:overhead-' + code, ws, up = false, ended = false, tries = 0, timer, beat;
    function send(event, payload, to) { ws.send(JSON.stringify({ topic: to || topic, event: event, payload: payload, ref: '2', join_ref: to ? undefined : '1' })); }
    function open() {
      if (ended) return;
      var me = ws = new WebSocket(C.url.replace(/^http/, 'ws') + '/realtime/v1/websocket?apikey=' + encodeURIComponent(C.key) + '&vsn=1.0.0');
      me.onopen = function () { me.send(JSON.stringify({ topic: topic, event: 'phx_join', payload: { config: { broadcast: { ack: false, self: false }, presence: { enabled: false }, private: false } }, ref: '1', join_ref: '1' })); };
      me.onmessage = function (e) {
        var m; try { m = JSON.parse(e.data); } catch (x) { return; }
        if (m.topic !== topic) return;
        if (m.event === 'phx_reply' && m.ref === '1') { if (m.payload && m.payload.status === 'ok') { up = true; tries = 0; state(true); } else me.close(); }
        else if (m.event === 'broadcast' && m.payload && m.payload.payload) got(m.payload.payload);
        else if (m.event === 'phx_error' || m.event === 'phx_close') me.close();
      };
      me.onclose = function () { if (me !== ws) return; up = false; if (!ended) { state(false); timer = setTimeout(open, Math.min(10000, 500 * Math.pow(2, tries++))); } };
    }
    open();
    beat = setInterval(function () { if (ws.readyState === 1) send('heartbeat', {}, 'phoenix'); }, 20000);
    return {
      say: function (m) { if (up && ws.readyState === 1) send('broadcast', { type: 'broadcast', event: 'a', payload: m }); },
      stop: function () { ended = true; clearTimeout(timer); clearInterval(beat); ws.close(); }
    };
  }
  // the description to send once this device has worked out how it can be reached
  function ready(pc) {
    return new Promise(function (ok) {
      function done() { ok(pc.localDescription.sdp); }
      if (pc.iceGatheringState === 'complete') return done();
      var t = setTimeout(done, 2000);
      pc.addEventListener('icegatheringstatechange', function () { if (pc.iceGatheringState === 'complete') { clearTimeout(t); done(); } });
    });
  }
  // calls lost() once if the connection breaks and stays broken
  function watch(pc, joined, lost) {
    var over = false, t;
    function end() { if (!over) { over = true; clearTimeout(t); lost(); } }
    pc.addEventListener('iceconnectionstatechange', function () {
      var s = pc.iceConnectionState; clearTimeout(t);
      if (s === 'connected' || s === 'completed') joined();
      else if (s === 'failed' || s === 'closed') end();
      else if (s === 'disconnected') t = setTimeout(end, 6000);
    });
    return function () { over = true; clearTimeout(t); };
  }

  /* on: stream(MediaStream), lost(), state(online) */
  function screen(code, on) {
    var id = null, pc = null, answer = null, quiet = null;
    function drop() { if (quiet) quiet(); if (pc) pc.close(); pc = quiet = answer = id = null; on.lost(); }
    var ch = channel(code, function (m) {
      if (m.k === 'bye' && m.id === id) return drop();
      if (m.k !== 'offer' || !m.id) return;
      if (id && m.id !== id) return ch.say({ k: 'busy', id: m.id });
      if (id) { if (answer) ch.say({ k: 'answer', id: id, sdp: answer }); return; }
      id = m.id; ch.say({ k: 'found', id: id });
      var mine = pc = new RTCPeerConnection(ICE), stream = new MediaStream(), never = setTimeout(function () { if (pc === mine) drop(); }, 25000);
      mine.ontrack = function (e) { stream.addTrack(e.track); on.stream(stream); };
      quiet = watch(mine, function () { clearTimeout(never); }, function () { if (pc === mine) drop(); });
      mine.setRemoteDescription({ type: 'offer', sdp: m.sdp }).then(function () { return mine.createAnswer(); }).then(function (a) { return mine.setLocalDescription(a); })
        .then(function () { return ready(mine); }).then(function (sdp) { if (pc === mine) { answer = sdp; ch.say({ k: 'answer', id: id, sdp: sdp }); } }).catch(function () { if (pc === mine) drop(); });
    }, on.state);
    return ch;
  }

  /* on: joined(), lost(), failed(why): offline, nobody, busy or blocked */
  function phone(code, stream, on) {
    var id = Array.prototype.map.call(crypto.getRandomValues(new Uint8Array(12)), function (b) { return b.toString(36); }).join(''), sdp = null, online = false, found = false, busy = false, answered = false, joined = false, over = false;
    var pc = new RTCPeerConnection(ICE);
    stream.getTracks().forEach(function (t) { pc.addTrack(t, stream); });
    function knock() { if (sdp && online && !answered) ch.say({ k: 'offer', id: id, sdp: sdp }); }
    function finish() { over = true; clearInterval(again); clearTimeout(limit); quiet(); ch.stop(); pc.close(); }
    function fail() { if (over) return; finish(); on.failed(!online ? 'offline' : found ? 'blocked' : busy ? 'busy' : 'nobody'); }
    var ch = channel(code, function (m) {
      if (m.id !== id || over) return;
      if (m.k === 'found') found = true; else if (m.k === 'busy') busy = true;
      else if (m.k === 'answer' && !answered) { answered = found = true; pc.setRemoteDescription({ type: 'answer', sdp: m.sdp }).catch(fail); }
    }, function (up) { online = up; if (up) knock(); });
    var again = setInterval(knock, 3000), limit = setTimeout(fail, 20000);
    var quiet = watch(pc, function () {
      if (joined || over) return; joined = true; clearTimeout(limit); clearInterval(again);
      pc.getSenders().forEach(function (s) { if (!s.track || s.track.kind !== 'video') return; try { var p = s.getParameters(); if (p.encodings && p.encodings[0]) { p.encodings[0].maxBitrate = 8e6; p.degradationPreference = 'maintain-resolution'; s.setParameters(p).catch(function () {}); } } catch (e) {} });
      on.joined();
    }, function () { if (over) return; if (!joined) return fail(); finish(); on.lost(); });
    pc.createOffer().then(function (o) { return pc.setLocalDescription(o); }).then(function () { return ready(pc); }).then(function (s) { sdp = s; knock(); }).catch(fail);
    return { stop: function () { if (over) return; ch.say({ k: 'bye', id: id }); setTimeout(finish, 200); over = true; } };
  }
  window.OverheadLink = { screen: screen, phone: phone, works: !!(window.RTCPeerConnection && window.WebSocket) };
})();
