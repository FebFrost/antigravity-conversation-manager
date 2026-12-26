;(() => {
 if(isRemoteWindow || window.top!==window) return;
 const {ipcRenderer:ipc,webFrame}=require('electron'), channel='local-projects-v1';
 const listSelector='[data-testid="conversation-list-sidebar"]';
 const host=document.createElement('div');
 host.style.cssText='flex:none;min-width:0;width:100%;-webkit-app-region:no-drag';
 const root=host.attachShadow({mode:'closed'});
 function el(parent,tag,text='',cls=''){
   const e=document.createElement(tag); e.className=cls;e.textContent=text;parent.append(e);return e;
 }
 function btn(parent,label,tip,fn,cls=''){
   const b=el(parent,'button',label,cls);b.title=tip;b.setAttribute('aria-label',tip);b.onclick=fn;return b;
 }
 el(root,'style',`
 :host{display:block;font:13px/1.5 "Segoe UI","Microsoft YaHei",sans-serif;--tint:color-mix(in srgb,currentColor 8%,transparent);--line:color-mix(in srgb,currentColor 15%,transparent);--accent:light-dark(#365fc4,#a5c5ff)}
 *{box-sizing:border-box}button,input{color:inherit;font:inherit}button{background:none;border:0;cursor:pointer;border-radius:6px;padding:4px 7px;flex:none;white-space:nowrap}
 button:hover,label:hover,.active{background:var(--tint)}button:focus-visible,input:focus{outline:2px solid var(--accent);outline-offset:-2px}
 .panel{margin:0}
 .row,label{display:flex;align-items:center;gap:3px;min-width:0}
 .grow{flex:1;min-width:0;text-align:left;overflow:hidden;white-space:nowrap;text-overflow:ellipsis}
 .head{display:flex;align-items:center;gap:8px;padding:6px 10px;font-size:14px;font-weight:500;min-height:32px}
 .tree{margin:0 4px}.tree:empty{display:none}
 select{background:Canvas;color:CanvasText;border:1px solid var(--line);border-radius:8px;padding:7px;font:inherit;max-width:48%}
 .action{padding-top:12px;border-top:1px solid var(--line);gap:8px}.entry{padding:3px 6px;border-radius:7px}.entry:hover{background:var(--tint)}.entry button:hover{background:none}
 input[type=checkbox]{accent-color:#547ce8;cursor:pointer;width:15px;height:15px}
 button:disabled{opacity:.5;cursor:default}.entry small{flex:none}
 .hint{overflow-wrap:anywhere}h3{overflow-wrap:anywhere}.icon{font-size:17px;line-height:20px}
 .tree{max-height:34vh;overflow:auto;scrollbar-width:thin}.count,small{opacity:.65;font-size:11px}
 .folder{color:var(--accent);font-weight:500}.item{padding-left:15px;margin:1px 0}.item button:first-child{font-size:12px}
 .hint{opacity:.68;padding:6px 8px;font-size:12px}
 dialog{background:Canvas;color:CanvasText;width:min(500px,90vw);border:1px solid var(--line);border-radius:15px;padding:20px;box-shadow:0 12px 50px #0003}
 dialog::backdrop{background:#1115}h3{font-size:16px;margin:0 0 14px}
 input[type=text]{width:100%;background:transparent;border:1px solid var(--line);border-radius:8px;padding:8px 10px}
 .choices{max-height:40vh;overflow:auto;margin-top:9px}label{padding:7px 4px;gap:8px;cursor:pointer;border-radius:6px}
 .foot{margin-top:16px;justify-content:flex-end;gap:8px}.foot button{padding:6px 13px}.primary{background:#385ecc;color:white}.primary:hover{background:#294bae}.danger{color:light-dark(#b3261e,#ff988f);margin-right:auto}
 .error{font-size:12px;color:light-dark(#b3261e,#ff988f)}.error:empty{display:none}
 `);
 const panel=el(root,'div','','panel'), head=el(panel,'div','','row'),tree=el(panel,'div','','tree'),error=el(panel,'div','','error'),dlg=el(root,'dialog');
 for(const type of ['keydown','keyup','click','pointerdown'])root.addEventListener(type,e=>e.stopPropagation());
 let data, hidden=false, closed=new Set(), busy=false, selected='';
 function current(){
   return document.querySelector(listSelector+' [data-selected="true"][data-cascade-id]')?.dataset.cascadeId || location.pathname.match(/\/c\/([\w.-]+)/)?.[1] || '';
 }
 function render(){
   head.replaceChildren();tree.replaceChildren();tree.hidden=hidden;
   const manageBtn=btn(head,'对话管理','对话管理',manage,'grow head');
   const icon=document.createElementNS('http://www.w3.org/2000/svg','svg');
   icon.setAttribute('viewBox','0 0 24 24');icon.setAttribute('width','16');icon.setAttribute('height','16');
   const path=document.createElementNS(icon.namespaceURI,'path');
   path.setAttribute('d','M4 4h16a1 1 0 0 1 1 1v11a1 1 0 0 1-1 1H10l-6 4v-4a1 1 0 0 1-1-1V5a1 1 0 0 1 1-1ZM7 9h10M7 13h6');
   path.setAttribute('stroke','currentColor');path.setAttribute('stroke-width','1.6');path.setAttribute('stroke-linejoin','round');path.setAttribute('fill','none');icon.append(path);manageBtn.prepend(icon);
   if(data?.groups.length)btn(head,hidden?'▸':'▾','折叠或展开分组',()=>{hidden=!hidden;render()});
   btn(head,'＋','新建项目',()=>edit(),'icon');
   if(!data)return;
   selected=current();

   for(const p of data.groups){
     const row=el(tree,'div','','row'),fold=closed.has(p.id);
     btn(row,(fold?'▸  ':'▾  ')+p.name,p.name,()=>{fold?closed.delete(p.id):closed.add(p.id);render()},'grow folder');
     el(row,'span',String(p.items.length),'count');
     btn(row,'＋','收纳到「'+p.name+'」',()=>choose(p),'icon');
     btn(row,'···','管理「'+p.name+'」',()=>edit(p));
     if(!fold){
       if(!p.items.length)btn(tree,'＋ 添加对话','添加对话',()=>choose(p),'hint');
       for(const i of p.items){
         const r=el(tree,'div','','row item'+(selected===i.id?' active':''));
         btn(r,i.title,i.title,()=>go(i.id),'grow');
         btn(r,'×','移出项目，保留对话',()=>save(d=>{const g=d.groups.find(x=>x.id===p.id);g.items=g.items.filter(x=>x.id!==i.id)}));
       }
     }
   }
 }
 async function go(id){
   error.textContent='';
   const row=[...document.querySelectorAll(listSelector+' [data-cascade-id]')].find(r=>r.dataset.cascadeId===id);
   const link=row?.querySelector('a[href],button.absolute,[role=link]');
   if(link){link.click();return}
   try{
     if(!/^[\w.-]+$/.test(id))throw Error();
     await webFrame.executeJavaScript('window.__TSR_ROUTER__.navigate({to:"/c/$cascadeId",params:{cascadeId:'+JSON.stringify(id)+'},search:{}}).then(()=>true)');
   }catch{error.textContent='无法打开，请在原列表确认对话仍存在。'}
 }
 async function refresh(){
   try{data=await ipc.invoke(channel);render()}catch{error.textContent='无法读取本地项目，请检查项目文件。'}
 }
 ipc.on(channel,()=>{if(!dlg.open)refresh();else dlg.addEventListener('close',refresh,{once:true})});
 async function save(change){
   if(busy||!data)return;
   busy=true;error.textContent='';
   try{
     const next=structuredClone(data);change(next);
     data=await ipc.invoke(channel,next);
     dlg.close();render();
     if(data.conflict){delete data.conflict;error.textContent='其他窗口已更改项目，请重新操作。'}
   }catch{(dlg.open?dlg.querySelector('.error'):error).textContent='保存失败，请检查项目文件和写入权限。'}
   finally{busy=false}
 }
 function modal(title){
   dlg.replaceChildren();el(dlg,'h3',title);
   const body=el(dlg,'div'),msg=el(dlg,'div','','error'),foot=el(dlg,'div','','row foot');
   if(!dlg.open)dlg.showModal();
   return {body,msg,foot};
 }
 function field(body,placeholder){
   const input=el(body,'input');input.type='text';input.placeholder=placeholder;input.setAttribute('aria-label',placeholder);input.focus();return input;
 }
 function edit(p){
   if(!data)return;
   const {body,msg,foot}=modal(p?'管理项目':'新建项目');
   const input=field(body,'项目名称');input.maxLength=60;input.value=p?.name||'';input.select();
   if(p)btn(foot,'删除项目','删除项目',()=>{
     const m=modal('删除「'+p.name+'」？');
     el(m.body,'div','仅删除项目分组，原来的 '+p.items.length+' 条对话都会保留。');
     btn(m.foot,'取消','取消',()=>dlg.close());
     btn(m.foot,'确认删除','确认删除',()=>save(d=>{d.groups=d.groups.filter(x=>x.id!==p.id)}),'primary');
   },'danger');
   function submit(){
     const name=input.value.trim();
     if(!name||data.groups.some(x=>x.id!==p?.id&&x.name===name)){msg.textContent='请输入不重复的项目名称。';return}
     hidden=false;
     save(d=>{if(p)d.groups.find(x=>x.id===p.id).name=name;
       else d.groups.unshift({id:Array.from(crypto.getRandomValues(new Uint32Array(4))).join('-'),name,items:[]})});
   }
   input.onkeydown=e=>{if(e.key==='Enter'&&!e.isComposing)submit()};
   btn(foot,'取消','取消',()=>dlg.close());btn(foot,p?'保存':'创建',p?'保存':'创建',submit,'primary');
 }
 // Read only IDs and titles from the local sidebar's React provider.
 function titles(){
   let node=document.querySelector('[data-testid="sidebar-navigation-items"], [data-testid="conversation-list-sidebar"]');
   if(!node)return [];
   let f=node[Object.keys(node).find(k=>k.startsWith('__reactFiber$'))];
   for(;f;f=f.return){
     const store=f.memoizedProps?.value?.store||f.memoizedProps?.store;
     const map=store?.getState?.()?.trajectorySummaries?.summaries;
     if(map)return Object.entries(map).filter(([,s])=>s?.summary&&!s.trajectoryMetadata?.parentConversationId&&!s.trajectoryMetadata?.subagentSpec).map(([id,s])=>[id,String(s.summary).slice(0,300)]);
   }
   return [];
 }
 async function choose(p){
   const {body,foot}=modal('收纳到「'+p.name+'」'), input=field(body,'搜索对话标题'), list=el(body,'div','正在读取…','choices');
   const all=new Map(),owners=new Map(),chosen=new Set(),active=current();
   for(const g of data.groups)for(const i of g.items){owners.set(i.id,g);all.set(i.id,i.title)}
   document.querySelectorAll(listSelector+' [data-cascade-id]').forEach(r=>{
     const t=r.querySelector('.truncate.text-left')?.textContent||r.querySelector('[aria-label]')?.getAttribute('aria-label');
     if(t)all.set(r.dataset.cascadeId,t.trim().slice(0,300));
   });
   btn(foot,'取消','取消',()=>dlg.close());
   const ok=btn(foot,'收纳','确认收纳',()=>{
     if(!chosen.size)return;
     closed.delete(p.id);
     save(d=>{for(const g of d.groups)g.items=g.items.filter(i=>!chosen.has(i.id));
       d.groups.find(g=>g.id===p.id).items.unshift(...Array.from(chosen,id=>({id,title:all.get(id)})))});
   },'primary');
   function count(){ok.textContent='收纳 ('+chosen.size+')';ok.disabled=!chosen.size}
   function draw(){
     list.replaceChildren();
     for(const [id,title] of [...all].sort(([a],[b])=>Number(b===active)-Number(a===active))){
       if(!/^[\w.-]{1,128}$/.test(id)||!title||!title.toLowerCase().includes(input.value.trim().toLowerCase()))continue;
       const label=el(list,'label'),box=el(label,'input'),owner=owners.get(id);
       box.type='checkbox';box.disabled=owner===p;box.checked=box.disabled||chosen.has(id);
       box.onchange=()=>{box.checked?chosen.add(id):chosen.delete(id);count()};
       el(label,'span',title,'grow').title=title;
       if(id===active)el(label,'small','当前');
       if(owner)el(label,'small',owner===p?'已收纳':'移自 '+owner.name.slice(0,8)).title=owner.name;
     }
     if(!list.children.length)el(list,'div','没有匹配的对话。可先在原列表打开目标对话。','hint');
     count();
   }
   input.oninput=draw;draw();
   try{for(const [id,t] of await webFrame.executeJavaScript('('+titles.toString()+')()'))all.set(id,t);draw()}catch{}
 }
 const navSelector='[data-testid="sidebar-navigation-items"]';

 function mount(){
   const nav=document.querySelector(navSelector),list=document.querySelector(listSelector);
   if(nav){if(host.parentNode!==nav)nav.append(host)}
   else if(list&&host.parentNode!==list)list.prepend(host);
   else if(!list)host.remove();
 }
 async function manage(){
   if(!data)await refresh();
   if(!data||dlg.open)return;
   const {body,foot,msg}=modal('对话管理');
   const all=new Map(),owners=new Map(),chosen=new Set(),active=current();
   for(const group of data.groups)for(const i of group.items)owners.set(i.id,group);
   const controls=el(body,'div','','row'),input=field(controls,'搜索对话标题');
   input.className='grow';
   const filter=el(controls,'select');filter.setAttribute('aria-label','筛选对话');
   const opt=(s,k,v)=>{el(s,'option',v).value=k};
   opt(filter,'','全部对话');opt(filter,'none','未分组');
   for(const g of data.groups)opt(filter,g.id,g.name);
   const summary=el(body,'div','正在读取…','hint');
   const list=el(body,'div','','choices');
   const action=el(body,'div','','row action');
   const target=el(action,'select');target.setAttribute('aria-label','收纳到');
   opt(target,'new','新建项目');
   for(const g of data.groups)opt(target,g.id,'移至 '+g.name);
   opt(target,'none','移出项目');
   const name=field(action,'新项目名称');name.maxLength=60;name.className='grow';
   target.onchange=()=>{name.hidden=target.value!=='new';count()};
   btn(foot,'关闭','关闭',()=>dlg.close());
   const ok=btn(foot,'收纳','应用更改',commit,'primary');
   function count(){
     const remove=target.value==='none';
     ok.disabled=!chosen.size;
     ok.textContent=(remove?'移出':'收纳')+' ('+chosen.size+')';
   }
   function commit(){
     if(!chosen.size)return;
     let id=target.value;
     const n=name.value.trim();
     if(id==='new'&&(!n||data.groups.some(g=>g.name===n))){msg.textContent='请输入不重复的项目名称。';name.focus();return}
     save(d=>{
       if(id==='new'){
         id=Array.from(crypto.getRandomValues(new Uint32Array(4))).join('-');
         d.groups.unshift({id,name:n,items:[]});
       }
       closed.delete(id);
       for(const g of d.groups)g.items=g.items.filter(i=>!chosen.has(i.id));
       if(id!=='none')d.groups.find(g=>g.id===id).items.unshift(...Array.from(chosen,id=>({id,title:all.get(id)})));
     });
   }
   function draw(){
     list.replaceChildren();
     const query=input.value.trim().toLowerCase();
     for(const [id,title] of [...all].sort(([a],[b])=>Number(b===active)-Number(a===active))){
       const owner=owners.get(id);
       if(!title.toLowerCase().includes(query)||filter.value&&filter.value!==(owner?.id||'none'))continue;
       const row=el(list,'div','','row entry');
       const box=el(row,'input');box.type='checkbox';box.checked=chosen.has(id);
       box.setAttribute('aria-label','选择 '+title);
       box.onchange=()=>{box.checked?chosen.add(id):chosen.delete(id);count()};
       btn(row,title,'打开 '+title,()=>{dlg.close();go(id)},'grow');
       if(id===active)el(row,'small','当前');
       if(owner)el(row,'small',owner.name.slice(0,10)).title=owner.name;
     }
     summary.textContent=list.childElementCount+' 条对话 · 点击标题打开，勾选后批量整理';
     if(!list.childElementCount)el(list,'div',all.size?'没有匹配的对话':'暂未读取到对话，请等列表加载后重试。','hint');
     count();
   }
   input.oninput=draw;filter.onchange=draw;input.focus();count();
   function put(id,t){if(/^[\w.-]{1,128}$/.test(id)&&typeof t==='string'&&t.trim())all.set(id,t.trim().slice(0,300))}
   document.querySelectorAll('[data-testid="conversation-row-sidebar"][data-cascade-id], [data-testid="conversation-list-sidebar"] [data-cascade-id]').forEach(r=>put(r.dataset.cascadeId,r.querySelector('.truncate.text-left')?.textContent||r.querySelector('[aria-label]')?.getAttribute('aria-label')));
   try{for(const [id,t] of await webFrame.executeJavaScript('('+titles.toString()+')()'))put(id,t)}catch{}
   for(const g of data.groups)for(const i of g.items)if(!all.has(i.id))put(i.id,i.title);
   draw();
 }
 function init(){
   mount();render();refresh();
   let waiting=false;
   new MutationObserver(()=>{
     if(waiting||host.isConnected)return;
     waiting=true;setTimeout(()=>{waiting=false;mount()},180);
   }).observe(document.documentElement,{childList:true,subtree:true});
   setInterval(()=>{if(document.hidden)return;mount();if(current()!==selected&&data&&!dlg.open)render()},1200);
 }
 if(document.readyState==='loading')window.addEventListener('DOMContentLoaded',init,{once:true});else init();
})();
