function allEdits(d) { var out = []; Object.keys(d.devices).forEach(function (n) { d.devices[n].edits.forEach(function (e) { out.push({ device: n, field: e.field, value: e.value, ts: e.ts }); }); }); return out; }
function latestPerField(edits) { var by = {}; edits.forEach(function (e) { if (!by[e.field] || e.ts > by[e.field].ts) by[e.field] = e; }); return by; }
function lastWriteWins(d) {
  var rec = JSON.parse(JSON.stringify(d.base)), best = null;
  Object.keys(d.devices).forEach(function (n) { var es = d.devices[n].edits; if (!es.length) return; var t = Math.max.apply(null, es.map(function (e) { return e.ts; })); if (!best || t > best.t) best = { n: n, t: t }; });
  if (best) d.devices[best.n].edits.forEach(function (e) { rec[e.field] = e.value; });
  return rec;
}
function fieldMerge(d) {
  var rec = JSON.parse(JSON.stringify(d.base)), by = latestPerField(allEdits(d));
  Object.keys(by).forEach(function (f) { rec[f] = by[f].value; });
  return rec;
}
function serverWins(d) {
  var rec = JSON.parse(JSON.stringify(d.base)), srv = d.server || Object.keys(d.devices)[0];
  d.devices[srv].edits.forEach(function (e) { rec[e.field] = e.value; });
  return rec;
}
function lostEdits(d, rec) {
  var edits = allEdits(d), by = latestPerField(edits), lost = [];
  edits.forEach(function (e) {
    var sameField = edits.filter(function (x) { return x.field === e.field; });
    var wasFinalIntent = by[e.field] === e;
    if (wasFinalIntent && rec[e.field] !== e.value) lost.push(e);
  });
  return lost;
}
function compare(d) {
  return [['Whole-record last write wins', lastWriteWins(d)], ['Field-level merge', fieldMerge(d)], ['Server wins', serverWins(d)]].map(function (x) { return { name: x[0], record: x[1], lost: lostEdits(d, x[1]) }; });
}
function run(inputs) {
  var d; try { d = JSON.parse(inputs[0]); } catch (e) { return { error: 'Input must be valid JSON: ' + e.message }; }
  if (!d.base || !d.devices || Object.keys(d.devices).length < 2) return { error: 'Need "base" and at least two devices.' };
  var res = compare(d), fields = Object.keys(d.base);
  return {
    stats: res.map(function (r) { return [r.name, r.lost.length + ' lost']; }),
    table: { head: ['Field', 'Base'].concat(res.map(function (r) { return r.name; })), rows: fields.map(function (f) { return [f, String(d.base[f])].concat(res.map(function (r) { return String(r.record[f]); })); }) },
    items: res.map(function (r) { return { sev: r.lost.length ? 'high' : 'ok', title: r.name + ': ' + (r.lost.length ? r.lost.length + ' edit(s) lost' : 'nothing lost'), text: r.lost.map(function (e) { return e.device + ' set ' + e.field + ' to "' + e.value + '"'; }).join('\n') }; })
  };
}
var SAMPLE_INPUTS = [JSON.stringify({ base: { title: 'Site visit', done: false, notes: 'Bring ladder' }, server: 'phoneA', devices: { phoneA: { edits: [{ field: 'title', value: 'Site visit, Pune', ts: 1000 }, { field: 'done', value: true, ts: 1400 }] }, phoneB: { edits: [{ field: 'notes', value: 'Bring ladder and keys', ts: 1100 }, { field: 'title', value: 'Pune site visit', ts: 1200 }] } } }, null, 1)];
