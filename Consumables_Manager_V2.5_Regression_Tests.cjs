const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict'),crypto=require('node:crypto');
// Run with Node.js from the folder containing the HTML file; no npm dependencies.
const path=require('node:path');
const html=fs.readFileSync(path.join(__dirname,'Consumables_Manager_V2.5.html'),'utf8');
const scripts=[...html.matchAll(/<script\b[^>]*>([\s\S]*?)<\/script>/gi)].map(m=>m[1]);
const els=new Map(),events=new Map(),store=new Map();
const element=id=>{if(!els.has(id))els.set(id,{id,value:'',innerHTML:'',textContent:'',disabled:false,open:false,classList:{add(){},remove(){},toggle(){}},dataset:{},style:{},focus(){},select(){},close(){this.open=false},showModal(){this.open=true},addEventListener(){},reportValidity(){return true},dispatchEvent(){},setAttribute(){}});return els.get(id)};
const document={getElementById:element,addEventListener:(name,fn,capture)=>{if(!events.has(name))events.set(name,[]);events.get(name).push({fn,capture})},documentElement:{dataset:{}},body:element('body')};
const window={addEventListener(){},scrollTo(){},confirm(){return false},showSaveFilePicker(){throw Error('Do not use Save File dialog')},showOpenFilePicker(){},showDirectoryPicker(){}};
const context=vm.createContext({console,document,window,navigator:{},crypto:crypto.webcrypto,TextEncoder,TextDecoder,Uint8Array,Uint32Array,Int8Array,Int32Array,Int16Array,Uint16Array,Float64Array,Float32Array,ArrayBuffer,DataView,WebAssembly,atob,btoa,performance,Blob,File,Event,DOMException,Map,Set,Date,JSON,Math,Number,String,Promise,setTimeout,clearTimeout,setInterval:()=>0,requestAnimationFrame:cb=>cb(),localStorage:{getItem:k=>store.get(k)||null,setItem:(k,v)=>store.set(k,v)},process,require,module:{exports:{}},__dirname:'/tmp',globalThis:undefined});
delete context.globalThis;
const run=code=>vm.runInContext(code,context);
(async()=>{
run(scripts[0]);run(scripts[1]);run(scripts[2].slice(0,scripts[2].lastIndexOf("$('themeBtn').addEventListener")));
await run('initSqlJs({wasmBinary:fromBase64(ECM_SQLITE_WASM)}).then(v=>{SQL=v})');
assert.equal(run("newDatabaseName('test')"),'test.sqlite');assert.equal(run("newDatabaseName('test.sqlite')"),'test.sqlite');
for(const n of ['../x','CON','a/b','a\\b','a:foo','a\x01','a.'])assert.throws(()=>run('newDatabaseName('+JSON.stringify(n)+')'));
for(const [input,result] of [['0032',32],['0',0],['2.5',2.5],['.5',.5],['x5',NaN],['1e2',NaN],['2.5555',NaN]])assert.equal(run('movementQty('+JSON.stringify(input)+')'),result);
console.log('Filename and decimal quantity validators passed');
run("db=blank();db.initialised=true;sampleData(db);db.settings.users=[{id:'user',name:'Test',role:'admin',active:true,salt:'00000000000000000000000000000000',hash:'0'.repeat(64),rounds:PIN_ROUNDS}];db.settings.staff=['Test'];db.settings.operator='Test';sessionUserId='user';db.items[0].barcodes.push('0032','36000291500');db.items[1].barcodes.push('5')");
const snap=()=>JSON.parse(run('JSON.stringify({n:db.movements.length,stock:db.items[0].stock,revision:db.revision})'));
const baseline=snap();
const bytes=run('encodeSQLite(db)');assert(bytes.length>0);
const decoded=run('decodeSQLite(encodeSQLite(db))');assert.equal(decoded.items.length,10);console.log('SQLite WASM encode/decode V2.4 schema round trip passed');
// Simulate directory handles (including real zero-byte entry, directory and nonempty file).
const entries=new Map();
function file(name,bytes){return {name,kind:'file',getFile:async()=>new Blob([bytes]),isSameEntry:async h=>h===entries.get(name)}}
entries.set('Test.sqlite',file('Test.sqlite',Uint8Array.from([4,5,6])));entries.set('Test_2.sqlite',file('Test_2.sqlite',new Uint8Array(0)));entries.set('Test_3.sqlite',{kind:'directory'});
context.mockFolder={getFileHandle:async(name,{create})=>{if(entries.has(name)){const h=entries.get(name);if(h.kind==='directory')throw new DOMException('directory','TypeMismatchError');return h}if(!create)throw new DOMException('not found','NotFoundError');const h=file(name,new Uint8Array(0));entries.set(name,h);return h;}};
let chosen=await run("unusedDatabaseHandle(mockFolder,'Test.sqlite')");assert.equal(chosen.name,'Test_4.sqlite');assert.equal((await entries.get('Test.sqlite').getFile()).size,3);assert.equal((await entries.get('Test_2.sqlite').getFile()).size,0);console.log('Creation skips existing files (including zero bytes) and folders');
const keydown=events.get('keydown').find(x=>!x.capture).fn;
const submit=events.get('submit').find(x=>!x.capture).fn;
function enter(raw){const t=element('scanQty');t.value=raw;t.closest=()=>({id:'movementForm'});let prevented=false;keydown({key:'Enter',target:t,preventDefault(){prevented=true}});assert(prevented);}
run("page='in';scan={id:db.items[0].id,value:db.items[0].code,qty:'1',error:'',destination:'',note:''}");
enter('36000291500');assert.deepEqual(snap(),baseline);assert.equal(run('scan.id===db.items[0].id'),true);
enter('5');assert.equal(run('scan.id===db.items[1].id'),true);assert.deepEqual(snap(),baseline);
enter('32');assert.deepEqual(snap(),baseline);enter('09999999999');assert.equal(run('scan.id'),null);
run("page='count';scan={id:db.items[0].id,qty:'',error:'',destination:'',note:''}");enter('0032');assert.equal(run('scan.id===db.items[0].id'),true);enter('0');assert.deepEqual(snap(),baseline);
submit({target:{id:'movementForm'},preventDefault(){}});assert.deepEqual(snap(),baseline);console.log('Simulated scan event handler: short, long, leading-zero, unrecognised codes, zero and implicit submit cannot write');
run("page='in';scan={id:db.items[0].id,qty:'2.5',error:'',destination:'',note:''};$('scanQty').value='2.5';commit=async(fn)=>{fn(db);db.revision++};resetScan=()=>{}");
await run('finalizeMovement()');assert.equal(snap().stock,baseline.stock+2.5);assert.equal(snap().n,baseline.n+1);
run("$('scanQty').value='36000291500'");await run('finalizeMovement()');assert.equal(snap().n,baseline.n+1);
run("page='count';$('scanQty').value='0'");await run('finalizeMovement()');assert.equal(snap().stock,0);console.log('Explicit receipt and zero stocktake write; huge quantity cancellation prevents save');
run("page='history';db.movements=Array.from({length:8000},(_,n)=>({id:'TEST'+n,itemId:db.items[0].id,code:db.items[0].code,description:db.items[0].description,unit:db.items[0].unit,type:'COUNT',before:0,after:0,delta:0,when:new Date().toISOString(),operator:'Test',note:'',destination:'',reverses:null}));historyPageIndex=0");
let t=performance.now();run('drawHistory()');console.log('8000 history rows draw logic in ms:',Math.round(performance.now()-t));assert.equal(run('historyRows.length'),8000);assert.equal((element('historyTable').innerHTML.match(/<tr>/g)||[]).length,101);
run('historyPageIndex=1;drawHistory()');assert.match(element('historyPager').innerHTML,/Page 2 of 80/);assert.match(element('historyFoot').textContent,/Showing 101–200 of 8000/);run("historyFilter.q='No match';drawHistory()");assert.equal(run('historyPageIndex'),0);assert.equal(run('historyRows.length'),0);console.log('History: page sizes, full filtered list and page clamp passed');
run("failedLogins=3;retryAfter=Date.now()+30000;savePINRetry();failedLogins=0;retryAfter=0;readPINRetry()");assert.equal(run('failedLogins'),3);assert.equal(run('retryAfter>Date.now()'),true);console.log('PIN cooldown storage restoration passed');

// Restore a valid database snapshot, exercise the real createDatabase + writeChecked path.
// Directory and file handles model the browser API; no operating-system picker is invoked.
run("db=blank();db.initialised=true;sampleData(db);db.settings.users=[{id:'user',name:'Test',role:'admin',active:true,salt:'0'.repeat(32),hash:'0'.repeat(64),rounds:PIN_ROUNDS}];db.settings.staff=['Test'];db.settings.operator='Test';sessionUserId='user';updateStorageUI=()=>{}");
const files=new Map();
function writableFile(name,initial){let current=Uint8Array.from(initial);const h={name,kind:'file',getFile:async()=>new Blob([current]),isSameEntry:async other=>other===h,createWritable:async()=>{let draft;return {write:async bytes=>{draft=Uint8Array.from(bytes)},close:async()=>{current=draft},abort:async()=>{}}}};files.set(name,h);return h}
const live=writableFile('ECM_Database.sqlite',[1,2,3,4]),empty=writableFile('ECM_Database_2.sqlite',[]);files.set('ECM_Database_3.sqlite',{kind:'directory'});
const folder={getFileHandle:async(name,{create})=>{if(files.has(name)){if(files.get(name).kind==='directory')throw new DOMException('directory','TypeMismatchError');return files.get(name)}if(!create)throw new DOMException('not found','NotFoundError');return writableFile(name,[])}};
context.window.showDirectoryPicker=async()=>folder;context.live=live;
run('fileHandle=live;connectFile=async(h,b,next)=>{fileHandle=h;savedBytes=b;db=next};');
await run("createDatabase(blank(),'ECM_Database')");
assert.equal(run('fileHandle.name'),'ECM_Database_4.sqlite');
assert.deepEqual(new Uint8Array(await (await live.getFile()).arrayBuffer()),Uint8Array.from([1,2,3,4]));assert.equal((await empty.getFile()).size,0);
assert.equal(run('decodeSQLite(savedBytes).items.length'),0);console.log('Full new-database creation path verified: real SQLite bytes, collision protection and verified writes (mock handles)');
run("const restoreTest=blank();sampleData(restoreTest);restoreTest.initialised=true");
const existingRestore=writableFile('ECM_Restored.sqlite',[9,8,7]);
await run("createDatabase(restoreTest,'ECM_Restored.sqlite')");
assert.equal(run('fileHandle.name'),'ECM_Restored_2.sqlite');assert.deepEqual(new Uint8Array(await (await existingRestore.getFile()).arrayBuffer()),Uint8Array.from([9,8,7]));assert.equal(run('decodeSQLite(savedBytes).items.length'),10);
console.log('Full restored-database creation path verified; existing file preserved');
run("db.settings.users=[{id:'user',name:'Test',role:'admin',active:true,salt:'0'.repeat(32),hash:'0'.repeat(64),rounds:PIN_ROUNDS}];sessionUserId='user';page='inventory';let testToast='';toast=(message)=>{testToast=message}");
run("loadCSV(new File(['description,minimun\\nCSV test,4'],'bad.csv',{type:'text/csv'}))");await new Promise(r=>setTimeout(r,30));assert.match(run('testToast'),/Unknown CSV column heading\(s\): minimun/);assert.equal(run("db.items.some(i=>i.description==='CSV test')"),false);console.log('CSV unknown column rejected before insertion');
run("page='suppliers';let modalSaved=0;modalSave=()=>{modalSaved++}");
const supplierField=element('sCompany');supplierField.tagName='INPUT';supplierField.type='text';supplierField.closest=()=>({id:'supplierForm',reportValidity:()=>true});keydown({key:'Enter',target:supplierField,preventDefault(){}});await new Promise(r=>setTimeout(r,0));assert.equal(run('modalSaved'),1);console.log('Supplier Enter dispatches save exactly once');
run("page='users';modalSaved=0;modalSave=()=>{modalSaved++}");
const userField=element('userPin');userField.tagName='INPUT';userField.type='password';userField.closest=()=>({id:'userForm',reportValidity:()=>true});let preventUser=false;keydown({key:'Enter',target:userField,preventDefault(){preventUser=true}});await new Promise(r=>setTimeout(r,0));assert.equal(preventUser,true);assert.equal(run('modalSaved'),1);console.log('User dialog Enter dispatches save exactly once');
run("db.settings.users[0].role='workshop';page='out'");assert.equal(run("hasCap('out')"),true);assert.equal(run("hasCap('manage')"),false);assert.doesNotThrow(()=>run("requireAction('confirmMovement')"));assert.throws(()=>run("requireAction('newDemo')"));console.log('Workshop user can confirm stock out, cannot create a database');

console.log('ALL VM TESTS PASSED');
})().catch(e=>{console.error(e);process.exitCode=1})
