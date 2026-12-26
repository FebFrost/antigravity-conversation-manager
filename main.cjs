;(() => {
  const {app,ipcMain}=require('electron'), fs=require('node:fs'), path=require('node:path');
  const hub=require('./utils'), channel='local-projects-v1';
  const valid=s=>typeof s==='string' && /^[\w.-]{1,128}$/.test(s);
  function check(d){
    if(!Number.isSafeInteger(d.rev)||!Array.isArray(d.groups)) throw Error('Invalid data');
    const validColor=c=>!c||typeof c==='string'&&/^#[a-f0-9]{6}$/i.test(c);
    if(d.colors&&Object.entries(d.colors).some(([id,c])=>!valid(id)||!validColor(c)))throw Error('Invalid color');
    const ids=new Set(), names=new Set();
    for(const p of d.groups){
      if(!valid(p.id)||typeof p.name!=='string'||!p.name.trim()||p.name.length>60||names.has(p.name)||!Array.isArray(p.items)) throw Error('Invalid project');
      if(!validColor(p.color)||p.directory!==undefined&&(typeof p.directory!=='string'||p.directory.length>32767))throw Error('Invalid settings');
      names.add(p.name);
      for(const item of p.items){
        if(!valid(item.id)||ids.has(item.id)||typeof item.title!=='string'||item.title.length>300) throw Error('Invalid conversation');
        ids.add(item.id);
      }
    }
    return d;
  }
  ipcMain.handle(channel+':directory',async(event,dir)=>{
    if(!hub.isLocalHubTopFrame(event))throw Error('Local hub required');
    if(typeof dir!=='string'||!path.isAbsolute(dir)||!await fs.promises.stat(dir).then(s=>s.isDirectory()).catch(()=>false))throw Error('Invalid directory');
    return {uri:require('node:url').pathToFileURL(dir).href,name:path.basename(dir)||'Workspace'};
  });
  ipcMain.handle(channel,(event,next)=>{
    if(!hub.isLocalHubTopFrame(event)) throw Error('Local hub required');
    const file=path.join(app.getPath('userData'),'local-projects-v1.json');
    const data=fs.existsSync(file)?check(JSON.parse(fs.readFileSync(file,'utf8'))):{rev:0,groups:[]};
    if(!next) return data;
    if(check(next).rev!==data.rev) return {...data,conflict:true};
    next.rev++;
    const tmp=file+'.'+require('node:crypto').randomUUID()+'.tmp';
    fs.writeFileSync(tmp,JSON.stringify(next,null,2),{flag:'wx'});
    fs.renameSync(tmp,file);
    for(const w of hub.getLocalHubWindows()){
      const c=hub.getHubWebContents(w);
      if(c && c!==event.sender && !c.isDestroyed()) c.send(channel);
    }
    return next;
  });
})();
