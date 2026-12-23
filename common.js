(function () {
  var mem = {};
  window.PQ = {
    offset: 0,
    now: function () { return Date.now() + PQ.offset; },
    get: function (k) { try { return localStorage.getItem('pq.' + k) || mem[k] || ''; } catch (e) { return mem[k] || ''; } },
    set: function (k, v) { mem[k] = v; try { localStorage.setItem('pq.' + k, v); } catch (e) {} },
    // text/plain keeps this a "simple" request, which Apps Script needs.
    call: async function (body, ms) {
      var c = new AbortController(), t = setTimeout(function () { c.abort(); }, ms || 20000), sent = Date.now();
      try {
        var r = await fetch(window.PQ_API, { method: 'POST', body: JSON.stringify(body), credentials: 'omit', redirect: 'follow',
          headers: { 'Content-Type': 'text/plain;charset=utf-8' }, signal: c.signal });
        var j = await r.json(), st = j.state || j;
        // Keep the best clock estimate: the one from the quickest reply.
        var trip = Date.now() - sent;
        if (st.now && (PQ.trip === undefined || trip <= PQ.trip * 1.2)) { PQ.trip = trip; PQ.offset = st.now + trip / 2 - Date.now(); }
        return j;
      } finally { clearTimeout(t); }
    },
    el: function (tag, attrs) {
      var n = document.createElement(tag), kids = [].slice.call(arguments, 2);
      Object.keys(attrs || {}).forEach(function (k) {
        if (k.slice(0, 2) === 'on') n.addEventListener(k.slice(2), attrs[k]);
        else if (attrs[k] !== null && attrs[k] !== false) n.setAttribute(k, attrs[k] === true ? '' : attrs[k]);
      });
      kids.forEach(function (x) { if (x !== null && x !== undefined) n.append(x); });
      return n;
    },
    sleep: function (ms) { return new Promise(function (r) { setTimeout(r, ms); }); }
  };
})();
