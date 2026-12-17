// Runs with the system's Node or a verified, temporary Node distribution.
import {chmodSync,copyFileSync,cpSync,existsSync,lstatSync,mkdirSync,mkdtempSync,readFileSync,readdirSync,realpathSync,renameSync,rmSync,writeFileSync} from 'node:fs';
import {spawnSync} from 'node:child_process';
import {createHash} from 'node:crypto';
import {homedir} from 'node:os';
import path from 'node:path';
import {fileURLToPath,pathToFileURL} from 'node:url';

const root=path.dirname(fileURLToPath(import.meta.url));
const guide=path.join(root,'..','開始使用.html');
const windows=process.platform==='win32';
const name='google-flow-cli';
const ownership='.flow-cli-install.json';
const home=homedir();
const prefix=path.join(home,'.google-flow-cli');
const app=path.join(prefix,'cli');
const dependency='flow-local/node_modules/'+name;
const executable=dependency+'/bin/google-flow-cli.js';
const skill=dependency+'/skills/'+name;
const json=file=>JSON.parse(readFileSync(file,'utf8'));
const sha=file=>createHash('sha256').update(readFileSync(file)).digest('hex');
const stat=file=>lstatSync(file,{throwIfNoEntry:false});
const mkdir=dir=>mkdirSync(dir,{mode:0o700,recursive:true});
const fail=message=>{throw new Error(message)};
const platformNode=windows?'node.exe':'node';

function fingerprint(dir){
 const hash=createHash('sha256');
 function visit(rel){
  const abs=path.join(dir,rel);
  for(const leaf of readdirSync(abs).sort()){
   if(!rel&&leaf===ownership)continue;
   const file=path.join(abs,leaf),child=rel?rel+'/'+leaf:leaf;
   const info=lstatSync(file);
   hash.update(child+'\0');
   if(info.isDirectory()){hash.update('d');visit(child)}
   else if(info.isFile())hash.update('f'+sha(file));
   else fail('Unmanaged entry. Kept the original folder: '+file);
  }
 }
 visit('');
 return hash.digest('hex');
}

// A directory is ours only while its contents still match the last installation.
function previous(dir){
 const info=stat(dir);
 if(!info)return null;
 const receipt=path.join(dir,ownership);
 if(info.isDirectory()&&stat(receipt)?.isFile()){
  const old=json(receipt);
  if(old.owner===name&&old.digest===fingerprint(dir))return old;
 }
 fail('Existing or customized folder left untouched. Back it up or rename it before retrying: '+dir);
}

function verifyRelease(release){
 if(!stat(guide)?.isFile()||sha(guide)!==release.guideSha256)fail('Invalid or missing interactive guide. Extract the complete original ZIP again.');
 for(const rel of [release.file,'flow-local/package.json','flow-local/package-lock.json']){
  const file=path.join(root,rel);
  if(!stat(file)?.isFile()||sha(file)!==release.files[rel])fail('Invalid installer file. Extract the original ZIP again: '+rel);
 }
}

function installPackages(stage,release,portable){
 for(const rel of [release.file,'flow-local/package.json','flow-local/package-lock.json']){
  const from=path.join(root,rel),to=path.join(stage,rel);
  mkdir(path.dirname(to));
  copyFileSync(from,to);
  if(sha(to)!==release.files[rel])fail('Installer content changed during setup.');
 }
 const bin=path.dirname(process.execPath);
 const npm=path.resolve(bin,windows?'node_modules/npm/bin/npm-cli.js':'../lib/node_modules/npm/bin/npm-cli.js');
 if(windows&&!existsSync(npm))fail('Node.js is missing npm. Use the full official distribution.');
 const opts=['ci','--prefix','flow-local','--ignore-scripts','--no-bin-links','--no-audit','--no-fund','--no-update-notifier','--prefer-offline','--fetch-retries=1','--fetch-timeout=60000'];
 const args=existsSync(npm)?[process.execPath,npm,...opts]:['npm',...opts];
 console.log('Installing dependencies from npm. Please keep this window open.');
 const run=spawnSync(args[0],args.slice(1),{cwd:stage,stdio:'inherit',windowsHide:true,timeout:300000});
 if(run.error||run.status!==0)fail('npm installation failed. Check your network and available disk space, then retry.');
 const cli=path.join(stage,dependency);
 if(json(path.join(cli,'package.json')).version!==release.version)fail('Version mismatch.');
 const installedGuide=path.join(stage,'start.html');
 copyFileSync(guide,installedGuide);
 if(sha(installedGuide)!==release.guideSha256)fail('Interactive guide changed during setup.');
 const installed=json(path.join(stage,'flow-local/node_modules/.package-lock.json')).packages;
 const expected=json(path.join(stage,'flow-local/package-lock.json')).packages;
 for(const [key,record] of Object.entries(expected)){
  if(!key)continue;
  if(!record.integrity||installed[key]?.integrity!==record.integrity||installed[key]?.version!==record.version)
   fail('Dependency verification failed: '+key);
 }
 let runtime=process.execPath;
 if(portable){
  const dest=path.join(stage,'runtime');
  mkdir(dest);
  runtime=path.join(dest,platformNode);
  copyFileSync(process.execPath,runtime);
  chmodSync(runtime,0o755);
  copyFileSync(path.resolve(bin,windows?'LICENSE':'../LICENSE'),path.join(dest,'LICENSE'));
 }
 const check=spawnSync(runtime,[path.join(stage,executable),'examples','recommend','--query','product','--json'],
  {cwd:stage,encoding:'utf8',timeout:60000,windowsHide:true,env:{...process.env,GOOGLE_FLOW_CLI_HOME:path.join(stage,'check-only')}});
 if(check.status!==0||JSON.parse(check.stdout).recommendation?.id!=='product')fail('The installed CLI could not load its workflow examples.');
 const posixPath=portable?'"$base/runtime/node"':"'"+runtime.replaceAll("'","'\\''")+"'";
 const winPath=portable?'%~dp0runtime\\node.exe':runtime.replaceAll('%','%%');
 const launcher=windows
  ?'@echo off\r\nsetlocal DisableDelayedExpansion\r\n"'+winPath+'" "%~dp0'+executable.replaceAll('/','\\')+'" %*\r\nexit /b %errorlevel%\r\n'
  :'#!/bin/sh\nbase=$(CDPATH= cd -P "$(dirname "$0")" && pwd) || exit 1\nexec '+posixPath+' "$base/'+executable+'" "$@"\n';
 writeFileSync(path.join(stage,name+(windows?'.cmd':'')),launcher,{mode:0o755});
}

function install(){
 const release=json(path.join(root,'release.json'));
 if(!/^\d+\.\d+\.\d+$/.test(release.version)||release.file!==name+'-'+release.version+'.tgz')
  fail('Invalid installation manifest.');
 const portable=process.argv.includes('--portable');
 verifyRelease(release);
 const build=sha(path.join(root,'release.json'))+sha(fileURLToPath(import.meta.url));
 const claude=process.env.CLAUDE_CONFIG_DIR||path.join(home,'.claude');
 if(!path.isAbsolute(claude))fail('CLAUDE_CONFIG_DIR must be absolute.');
 const targets=[app,path.join(home,'.agents','skills',name),path.join(claude,'skills',name)];
 const work=[],committed=[];
 mkdir(prefix);
 const lock=path.join(prefix,'.install-lock');
 try{mkdirSync(lock,{mode:0o700})}catch{fail('Installation folder locked. Check for another install: '+lock)}
 let rollbackFailed=false;
 try{
  // Stage on the same volume as each destination. Nothing live moves before validation.
  const seen=new Set();
  for(const target of targets){
   const parent=path.dirname(target);
   mkdir(parent);
   const key=path.join(realpathSync(parent),path.basename(target));
   if(seen.has(key))continue;
   seen.add(key);
   const old=previous(target);
   work.push({target,old});
  }
  for(const item of work){
   const {target,old}=item;
   const parent=path.dirname(target);
   if(old?.build===build&&(target!==app||existsSync(old.runtime))){
    item.unchanged=true;
    item.dir=target;
    continue;
   }
   const tmp=mkdtempSync(path.join(parent,'.flow-install-'));
   const dir=path.join(tmp,'new');
   Object.assign(item,{tmp,dir,backup:path.join(tmp,'old')});
   if(target===app){
    mkdir(dir);
    installPackages(dir,release,portable);
   }else cpSync(path.join(work[0].dir,skill),dir,{recursive:true,errorOnExist:true,force:false});
   const digest=fingerprint(dir);
   const receipt={owner:name,version:release.version,digest,build};
   if(target===app)receipt.runtime=portable?path.join(app,'runtime',platformNode):process.execPath;
   writeFileSync(path.join(dir,ownership),JSON.stringify(receipt)+'\n',{flag:'wx',mode:0o600});
  }
  for(const item of work){
   const {target,dir,old,backup}=item;
   if(item.unchanged)continue;
   if(previous(target)?.digest!==old?.digest)fail('Installation destination changed: '+target);
   if(old)renameSync(target,backup);
   committed.push(item);
   renameSync(dir,target);
   item.moved=true;
  }
 }catch(error){
  for(const item of committed.reverse()){
   try{
    if(item.moved)renameSync(item.target,item.dir);
    if(item.old)renameSync(item.backup,item.target);
   }catch{rollbackFailed=true;console.error('Recovery files preserved at '+item.tmp)}
  }
  throw error;
 }finally{
  if(!rollbackFailed)for(const {tmp} of work)if(tmp)rmSync(tmp,{recursive:true,force:true,maxRetries:3});
  rmSync(lock,{recursive:true,force:true});
 }
 console.log('\nGoogle Flow CLI '+release.version+' installed. Skill files installed for Codex and Claude Code.');
 console.log(path.join(app,name+(windows?'.cmd':'')));
 console.log('\n開啟新手教學  /  Start here');
 console.log(pathToFileURL(path.join(app,'start.html')).href);
 console.log('\n安裝完成。請 Agent 讀取以上版本的 Skill，繼續你的要求。');
 console.log('第一張圖可試「請用 Google Flow CLI 在新專案製作雨夜電車貓，我親自登入，只生成一張 0 點圖片。」');
}
try{install()}catch(error){
 console.error('Setup failed: '+error.message);
 process.exitCode=1;
}
