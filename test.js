const T=require('../mktest.js')(__dirname);const {ctx}=T;
const d=JSON.parse(ctx.SAMPLE_INPUTS[0]);
T.eq('all edits collected',ctx.allEdits(d).length,4);
T.eq('latest per field picks the newest',ctx.latestPerField(ctx.allEdits(d)).title.value,'Pune site visit');
// whole record last write wins: phoneA has the newest edit (1400), so all of phoneA's edits win, phoneB's are dropped
const lww=ctx.lastWriteWins(d);
T.eq('LWW keeps the winner device edits',[lww.title,lww.done],['Site visit, Pune',true]);
T.eq('LWW drops the other device notes edit',lww.notes,'Bring ladder');
// field merge keeps the newest edit of each field
const fm=ctx.fieldMerge(d);
T.eq('field merge: newest title',fm.title,'Pune site visit');T.eq('field merge keeps both devices',[fm.done,fm.notes],[true,'Bring ladder and keys']);
// server wins applies only the server device
const sw=ctx.serverWins(d);
T.eq('server wins: server title',sw.title,'Site visit, Pune');T.eq('server wins: other device notes dropped',sw.notes,'Bring ladder');
// base is never mutated
T.eq('base untouched',d.base.title,'Site visit');
// lost edits
const res=ctx.compare(d);
T.eq('three strategies',res.length,3);
T.eq('field merge loses nothing',res[1].lost.length,0);
T.eq('LWW loses the notes edit and the newer title',res[0].lost.map(e=>e.field).sort(),['notes','title']);
T.eq('server wins loses the same intent',res[2].lost.map(e=>e.field).sort(),['notes','title']);
// non-conflicting edits on one device only
const one={base:{a:1,b:2},devices:{x:{edits:[{field:'a',value:9,ts:5}]},y:{edits:[]}}};
T.eq('a single editing device loses nothing in any strategy',ctx.compare(one).map(r=>r.lost.length),[0,0,0]);
// two devices, different fields, LWW still loses one
const two={base:{a:1,b:2},devices:{x:{edits:[{field:'a',value:9,ts:5}]},y:{edits:[{field:'b',value:8,ts:7}]}}};
T.eq('LWW loses a non-conflicting edit',ctx.compare(two)[0].lost.length,1);T.eq('field merge keeps both',ctx.compare(two)[1].lost.length,0);
T.eq('field merge result',ctx.fieldMerge(two),{a:9,b:8});
// default server is the first device
T.eq('default server',ctx.serverWins({base:{a:1},devices:{x:{edits:[{field:'a',value:5,ts:1}]},y:{edits:[]}}}).a,5);
// run output
const out=ctx.run(ctx.SAMPLE_INPUTS);T.eq('three stats',out.stats.length,3);T.eq('table has a row per field',out.table.rows.length,3);T.eq('table columns',out.table.head.length,5);
T.eq('first item flags lost edits',out.items[0].sev,'high');T.eq('field merge item is ok',out.items[1].sev,'ok');
T.truthy('bad json',ctx.run(['{x']).error.indexOf('valid JSON')>-1);T.truthy('needs two devices',ctx.run([JSON.stringify({base:{},devices:{a:{edits:[]}}})]).error.indexOf('two devices')>-1);
T.done();
