// Run with node --test test/direct-image.test.mjs after installing the CLI.
// FLOW_PACKAGE may point at a separate installed google-flow-cli package.
import test from 'node:test';
import assert from 'node:assert/strict';
import {mkdtemp,readFile,readdir,rm,writeFile} from 'node:fs/promises';
import {homedir,tmpdir} from 'node:os';
import {join,resolve} from 'node:path';
import {pathToFileURL} from 'node:url';
import {createRequire} from 'node:module';

const root=resolve(process.env.FLOW_PACKAGE||join(homedir(),'.google-flow-cli/cli/flow-local/node_modules/google-flow-cli'));
const load=name=>import(pathToFileURL(join(root,'src',name+'.js')));
const {archiveUnusedReceipt,continueQueue}=await load('creation');
const {newJob,readJob}=await load('jobs');
const {imageQuote}=await load('images');
const {readyComposer,projectPage}=await load('browser');
const {renameProject}=await load('projects');
const {approve}=await load('quote');
const {chromium}=createRequire(join(root,'package.json'))('playwright');
const project='11111111-1111-4111-8111-111111111111';
const unused={source:'no_http_submission_observed',preparedBy:'flow_web',mode:'image',posts:0,matchingGoogleId:false};

async function folder(t){
  const dir=await mkdtemp(join(tmpdir(),'flow-test-'));
  t.after(()=>rm(dir,{recursive:true,force:true}));
  return dir;
}

test('preserve preflight history and free the exclusive receipt path',async t=>{
  const dir=await folder(t), file=join(dir,'web-http.json');
  assert.equal(await archiveUnusedReceipt(dir,'image'),false);
  await writeFile(file,JSON.stringify(unused));
  assert.equal(await archiveUnusedReceipt(dir,'image'),true);
  const [history]=await readdir(dir);
  assert.match(history,/^web-http\.unused-/);
  assert.deepEqual(JSON.parse(await readFile(join(dir,history))),unused);
  await writeFile(file,'new receipt',{flag:'wx'});
});

test('refuse ambiguous receipts before attempting any browser action',async t=>{
  const dir=await folder(t), file=join(dir,'web-http.json');
  newJob(dir,project,['example']);
  for(const change of [{posts:1},{uncertain:true},{status:200},{mode:'t2v'},{quoteCredits:0},{rejected:true},null]){
    const raw=change?JSON.stringify({...unused,...change}):'{';
    await writeFile(file,raw);
    await assert.rejects(continueQueue({getByRole(){}},'batch run',{job:dir,profile:dir}),{code:'HTTP_UNCONFIRMED'});
    assert.equal(await readFile(file,'utf8'),raw);
    assert.equal(readJob(dir).items[0].state,'waiting');
  }
});

test('a second failed preflight writes its own receipt without sending',async t=>{
  const dir=await folder(t), file=join(dir,'web-http.json');
  newJob(dir,project,['example']);
  await writeFile(file,JSON.stringify(unused));
  const page={getByRole(){},async route(){},async unroute(){},async goto(){throw Error('offline fixture')}};
  await assert.rejects(continueQueue(page,'batch run',{job:dir,profile:dir}),/offline fixture/);
  assert.deepEqual(JSON.parse(await readFile(file)),unused);
  assert.equal(readJob(dir).items[0].state,'waiting');
});

test('nonzero and unknown prices stay blocked',()=>{
  assert.throws(()=>approve(1,0),{code:'OVER_BUDGET'});
  assert.throws(()=>approve(null,0));
});

const settings=`<button aria-label="Settings trigger">Settings</button>
<button aria-label="Aspect ratio: 1:1">1:1</button>
<button aria-label="Select model family">Nano Banana 3</button>
<label><input type="radio" name="count">x1</label>
<a href="#credits">0 credits</a>`;
const tour=`<div>We’ve made some powerful updates to Google Flow!
<button onclick="this.parentElement.remove()">Skip</button></div>`;
const chat=`<button>Agent settings, Standard</button>
<div contenteditable="true" oninput="document.querySelector('li').hidden=false"></div>
<li hidden role="option" onclick="document.body.innerHTML=document.querySelector('template').innerHTML">/image Generate an image directly</li>
<template><textarea aria-label="Describe the image"></textarea>${settings}</template>`;
const classic=`<textarea aria-label="What do you want to create?"></textarea>
<label><input type="radio">Image</label>${settings}`;

async function fixture(t,html){
  const browser=await chromium.launch({executablePath:process.env.GOOGLE_FLOW_CLI_CHROMIUM});
  t.after(()=>browser.close());
  const page=await browser.newPage();
  page.setDefaultTimeout(2000);
  await page.route('**/*',route=>route.fulfill({contentType:'text/html',body:html}));
  await page.goto(projectPage(project));
  return page;
}
for(const [name,html] of [['classic',classic],['direct',tour+chat]]){
  test(name+' editor quotes one image offline',async t=>{
    const page=await fixture(t,html);
    const quote=await imageQuote(page,project,{model:'Nano Banana 3',aspect:'1:1'});
    assert.deepEqual(quote,{credits:0,model:'Nano Banana 3',aspect:'1:1',submitted:false});
    assert.ok(await page.getByRole('radio',{name:'x1'}).isChecked());
  });
}
test('do not erase an existing chat draft',async t=>{
  const page=await fixture(t,chat);
  await page.locator('[contenteditable]').fill('draft');
  await readyComposer(page,{write:false});
  await assert.rejects(readyComposer(page,{image:true}),/empty Flow chat/);
  assert.equal(await page.locator('[contenteditable]').innerText(),'draft');
});
test('project title can remain editable after Enter',async t=>{
  const page=await fixture(t,tour+'<input aria-label="Editable text" value="date">');
  assert.equal((await renameProject(page,project,'First image')).name,'First image');
  assert.equal(await page.getByText('Skip').count(),0);
});
