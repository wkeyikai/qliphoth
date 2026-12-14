'use strict';
const $=s=>document.querySelector(s),pop=$('#pop'),main=$('#main'),key='qliphoth.characters.v1'
const attrs=['力量','敏銳','體魄','智力','精神'],symbols=['BicepsFlexed','Eye','HeartPulse','Brain','Flame'],sizes=['微小','小件','中件','大件'],slots=['背包','主手','副手','雙手','頭部','胸部','腰部','手部','腳部','背部','頸部','烙印','收納盒','坐騎'],ds=DB.domains.map(x=>x[0]),races=['塵民','荒民','契民','混血'],qualities=['粗製','一般','精良','卓越','史詩','遺物']
const rooms=['殼','殼與藏室','塔外','書房','石像與藏書','地下室','石拱廊']
const names=['總覽','人物','聲望','能力','道具','成長','日誌','速查'],navicons=['LayoutDashboard','UserRound','Crown','Sparkles','Backpack','Sprout','BookOpen','Search'],stack=['快速入門','完整創角','環境與狀態','道具總表']
const h=v=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c])),clamp=(n,max,min=0)=>Math.max(min,Math.min(max,Math.floor(+n||0))),join=(a,f)=>a.map(f).join(''),die=s=>1+Math.floor(Math.random()*s),sign=n=>n>0?'+'+n:String(n),sum=a=>a.reduce((s,n)=>s+n,0),clone=x=>JSON.parse(JSON.stringify(x))
const I=(name,size=19)=>name?`<svg aria-hidden="true" width="${size}" height="${size}" viewBox="0 0 24 24">${icons[name]}</svg>`:''
const btn=(a,t='',ic='',cls='',title='')=>`<button type="button" data-a="${h(a)}" class="${cls}" ${title?`title="${h(title)}" aria-label="${h(title)}"`:''}>${I(ic)}${t}</button>`
const inpt=(label,k,v='',type='text',props='')=>`<label>${label}${type==='area'?`<textarea name="${k}" rows="4" ${props}>${h(v)}</textarea>`:`<input name="${k}" type="${type}" value="${h(v)}" ${props}>`}</label>`
const num=(t,k,v,max=999,min=0)=>inpt(t,k,v,'number',`required min="${min}" max="${max}"`)
const sel=(t,k,arr,v)=>`<label>${t}<select name="${k}">${join(arr,x=>`<option ${x==v?'selected':''}>${h(x)}</option>`)}</select></label>`
const box=(title,ic,body,side='',cls='')=>`<section class="box ${cls}"><div class="head"><h2>${I(ic,21)}${title}</h2>${side}</div>${body}</section>`
const row=(title,small='',side='',ic='')=>`<div class="row">${ic?`<i>${I(ic,21)}</i>`:''}<div class="grow"><strong>${h(title)}</strong>${small?`<small>${h(small)}</small>`:''}</div>${side}</div>`
const badge=t=>`<span class="tag">${h(t)}</span>`,add=(a,t='新增')=>btn(a,t,'Plus','link'),edit=a=>btn(a,'','Pencil','quiet','編輯'),empty=s=>`<p class="hint">${s}</p>`
let timer
function toast(s){let node=$('#toast');(pop.open?pop:document.body).append(node);$('#toast').textContent=s;$('#toast').classList.add('show');clearTimeout(timer);timer=setTimeout(()=>$('#toast').classList.remove('show'),3100)}
const item=(n,size='微小',slot='背包',qty=1,type='',note='',q='一般')=>({n,size,slot,qty:+qty,type,note,q})
function blank(){return {name:'',player:'',origin:'',role:'',org:'',faith:'',bio:'',pic:'',lvl:1,xp:0,stat:[0,0,0,0,0],traits:[],stars:{},skills:[],feats:[],used:[],gear:[],marks:[],money:[0,10,0],factions:[],ach:[],fame:'無名之輩',journal:[],growth:[],rolls:[],hp:6,temp:0,ap:3,sp:4,r:1,c:1,debt:0,bonus:0,ac:null,ar:null,fail:0,win:0,round:1}}
function sample(){
 const j=DB.sheet[6]
 return {...blank(),name:'哈拉爾',origin:'混血（荒民＋契民）',role:'冒險者',bio:DB.sheet[1][5][2],lvl:2,xp:1,stat:[4,2,3,2,1],traits:['蠻血','原罪印記'],stars:{兵械:1},skills:[{n:'蠻力破壞',p:'2 AP',k:1,d:'兵械',f:'隨意',e:'角色卡範例未列出完整效果，可在編輯中補充。'},clone(DB.skills.find(x=>x.n==='換位步'))],feats:[{n:'踢擊',d:'力量',e:'角色卡範例的力量專長。'}],gear:[item('飛斧','小件','主手',1,'投擲','1 板塊 · 攻擊 +1 · 1D4 +1'),item('毛皮甲','大件','胸部',1,'防具'),item('長劍','中件','背包',1,'近戰'),item('水壺','微小','背包',1,'消耗品')],marks:[{n:'中毒',t:'DC 10'},{n:'鼓舞',t:'3 回合'},{n:'狂暴',t:'特殊'}],money:[1,15,85],factions:[{n:'聖教會',v:-5},{n:'持燭會',v:9}],ach:[{n:'交棒',v:2},{n:'淨火止息',v:5}],fame:'街談巷議',growth:[{l:1,v:1,n:'武藝技能 1 星'},{l:2,v:1,n:'獲得力量專長【踢擊】'}],journal:[{ch:j[0][0],n:j[1][1],place:j[3][1],date:j[4][1],state:'待續',body:j.slice(7,10).map(x=>x.at(-1)).join('\n'),path:j.slice(13,16).map(x=>(x[0]==='True'?'☑ ':'☐ ')+x[1]).join('\n'),after:j.slice(17).map(x=>x[1]).join('\n')}],hp:8,temp:3,bonus:-5,ac:3,ar:2,debt:2}
}
let data={cards:[sample()],active:0},local=true,tab=0
try{let v=JSON.parse(localStorage.getItem(key));if(v?.cards?.[v.active])data=v}catch{local=false}
let P=data.cards[data.active]
function save(){try{localStorage.setItem(key,JSON.stringify(data));local=true}catch{local=false;toast('無法寫入本機，請匯出 JSON 備份。')}
$('#saved').innerHTML=I(local?'CircleCheck':'TriangleAlert',15)+(local?'已儲存在此瀏覽器':'尚未儲存，請匯出')}
const equipped=x=>slots.slice(1,12).includes(x.slot),has=(n,p=P)=>p.marks.some(x=>x.n===n),feat=(n,p=P)=>p.feats.some(x=>x.n===n)
function stats(p=P){
 const worn=p.gear.filter(equipped),ch=worn.find(x=>x.slot==='胸部')?.n,armor=DB.armor.find(x=>x[0]===ch),block=({'拳盾':1,'圓盾':2,'紋章盾':2,'塔盾':3})[worn.find(x=>x.slot==='副手')?.n]||0
 const req=Math.max(+armor?.[4]||0,...worn.map(x=>DB.parts.find(t=>t[0]===x.n&&t[1]===x.slot)?.[2]||0)),str=p.stat[0]+Number(feat('披掛',p))+Number(worn.some(x=>x.n==='束腰')),base=5+p.lvl+p.stat[2]*4+(feat('命硬',p)?p.lvl:0)
 return {base,hp:Math.max(1,base+p.bonus)+p.temp,ac:p.ac??(+armor?.[2]||0),ar:p.ar??(+armor?.[3]||0),block,req,sp:4-(req>str)-(block>str),ap:3+Number(feat('背水一戰',p)&&p.hp<=(base+p.bonus)/2),r:feat('身經百戰',p)?2:1}
}
const cap=()=>sum(P.skills.map(x=>x.k))
function gearMoves(){return P.gear.filter(equipped).flatMap(y=>DB.extra.filter(x=>x[0]===y.n||x[0]==='盾牌（家族共通）'&&y.slot==='副手'&&stats().block).filter((x,i,a)=>a.findIndex(t=>t[1]===x[1])===i).map(([,n,e,p,f])=>({n,e,p,f:f||(p==='特性'?'常駐':'隨意'),d:y.n,k:0})))}
const moves=()=>[...P.skills,...gearMoves()]
function normalize(){
 if(has('鼓舞')&&has('沮喪'))P.marks=P.marks.filter(x=>!['鼓舞','沮喪'].includes(x.n))
 if(has('狂暴'))P.marks=P.marks.filter(x=>x.n!=='恐慌')
 let z=stats();for(let k of ['hp','ap','sp','r'])P[k]=clamp(P[k],z[k]);P.used=P.used.filter(n=>moves().some(x=>x.n===n))}
function modal(title,body,wide=false){
 document.body.append($('#toast'));pop.innerHTML=`<div class="head modalhead"><h2>${title}</h2>${btn('close','','X','quiet','關閉')}</div><div class="inside">${body}</div>`
 pop.className=wide?'wide':'';if(!pop.open)pop.showModal();pop.scrollTop=0
}
function form(title,html,fn,ok='儲存',extra='',wide=false){
 modal(title,`<form>${html}<div class="actions end">${extra}${btn('close','取消','','outline')}<button class="gold" type="submit">${ok}</button></div></form>`,wide)
 $('dialog form').onsubmit=e=>{e.preventDefault();const v=Object.fromEntries(new FormData(e.target));for(let i of e.target.querySelectorAll('[type=number]'))v[i.name]=i.value===''?null:+i.value;if(fn(v)===false)return;finish()}
}
function finish(msg){document.body.append($('#toast'));pop.close();render();if(msg)toast(msg)}
function go(t){tab=+t;finish();window.scrollTo(0,0)}
const taps=(key,val,limit)=>btn('change:'+key+':-1','','Minus','square','減少 '+key.toUpperCase())+`<b>${val} <em>/ ${limit}</em></b>`+btn('change:'+key+':1','','Plus','square','增加 '+key.toUpperCase())
function health(){
 const z=stats(),pct=P.hp/z.hp*100
 return box('生命與行動','HeartPulse',`<div class="hp"><div class="line"><strong>${I('Heart',20)}生命值 <em>HP</em></strong><div class="counter">${taps('hp',P.hp,z.hp)}</div></div>
 <button class="track" data-a="health" aria-label="調整生命值"><span style="width:${pct}%"></span></button>
 <div class="line"><small>基礎 ${z.hp-P.temp}　<span>臨時 +${P.temp}</span></small>${btn('health','調整生命','Pencil','link')}</div></div>
 ${P.hp===0?`<div class="warning">${P.fail>=3?'角色已死亡':`瀕死　成功 ${P.win} / 3　標記 ${P.fail} / 3 ${btn('dying','瀕死檢定','Dices','outline')}`}</div>`:''}
 <div class="resources">${join(['ap','sp','r'],(k,i)=>`<div class="pool ${k}"><strong>${I(['Zap','Footprints','Wind'][i],17)}${['行動','移動','反應'][i]} <em>${k.toUpperCase()}</em></strong><div class="counter">${taps(k,P[k],z[k])}</div><div class="pips">${join(Array.from({length:z[k]}),(_,j)=>`<span class="${j<P[k]?'lit':''}"></span>`)}</div></div>`)}</div>`,btn('round','下一回合','RefreshCw','outline'))
}
function attributes(p=P,preview=false){return `<div class="attrs">${join(attrs,(n,i)=>`<button ${preview?'type="button" disabled':`data-a="roll:${i}"`}>${I(symbols[i],26)}${n}<b>+${p.stat[i]}</b></button>`)}</div>`}
function defense(p=P){
 let z=stats(p)
 return `<div class="def">${join(['防禦','護甲','格擋'],(n,i)=>`<div>${I(['Shield','ShieldHalf','ShieldPlus'][i],29)}<b>${[z.ac,z.ar,z.block][i]}</b><small>${n}${[' AC',' AR',''][i]}</small></div>`)}</div>`
}
function statusPanel(){return box('狀態標記','Layers',`<div class="chips">${join(P.marks,(x,i)=>`<button data-a="mark:${i}" class="chip ${x.n==='中毒'?'poison':x.n==='狂暴'?'fury':DB.statuses.find(y=>y.n===x.n)?.t.includes('減益')?'bad':'good'}">${I(({中毒:'Skull',狂暴:'Flame',鼓舞:'Sparkles'})[x.n]||'CircleDot',16)}${h(x.n)}${x.t?`<span>${h(x.t)}</span>`:''}</button>`)||empty('目前沒有狀態標記')}</div>`,add('mark','新增狀態'))}
function moveRow(x,i){return row(x.n,x.d+'　'+x.f,badge(x.p)+btn('move:'+i,P.used.includes(x.n)?'已用':'','ChevronRight','quiet','查看 '+x.n),x.k?'Sparkles':'Swords')}
function weaponInfo(x){
 const w=DB.weapons.find(r=>r[0]===x.n)
 if(!w)return x.slot+' · '+x.q
 let j=['輕型','中型','重型'].indexOf(w[3]),bonus=P.stat[['弓','弩','投石索'].includes(w[2])?1:0]
 return w[5]+' · 攻擊 +'+bonus+' · 1D'+(4+2*j)+(j>P.stat[0]+Number(feat('披掛'))+Number(P.gear.some(y=>equipped(y)&&y.n==='束腰'))?' · 力量不足，攻擊劣勢':'')
}
function overview(){
 return `<div class="dash">${health()}${box('戰鬥數值','Swords',defense()+`<div class="under">${btn('action','透支標記　'+P.debt,'Hourglass','quiet')}${btn('action','C　'+P.c,'Focus','quiet')}</div>`,edit('combat'))}
 ${box('基本屬性','Gem',attributes(),'<small>點選屬性擲骰</small>') }
 ${statusPanel()}
 ${box('常用能力','Sparkles',join(moves().slice(0,4),moveRow)||empty('到能力頁學習招式。'),btn('nav:3','全部能力','ChevronRight','link'))}
 ${box('手持裝備','Axe',join(P.gear.map((x,i)=>[x,i]).filter(([x])=>['主手','副手','雙手'].includes(x.slot)),([x,i])=>row(x.n,x.note||weaponInfo(x),edit('gear:'+i),'Sword'))||empty('雙手空著。'),btn('nav:4','道具','ChevronRight','link'))}</div>`
}
function render(){
 normalize()
 $('#tools').innerHTML=btn('cards','<span>角色管理</span>','Users','outline','角色管理')+btn('roll','<span>擲骰</span>','Dices','gold','擲骰')+btn('more','','Ellipsis','quiet','更多選項')
 setScene()
 $('#banner .hero').innerHTML=`<button data-a="portrait" aria-label="更換頭像" class="portrait"><img alt="" src="${P.pic||ART}"><i>✦</i></button><div class="intro"><div class="subtitle"><span>冒險者角色簿</span></div><h1>${h(P.name)}${edit('profile')}</h1><div class="byline"><b>Lv. ${P.lvl}</b><span>${h(P.origin)}</span>${P.role?`<span>${h(P.role)}</span>`:''}</div></div><button class="view-scene" data-a="scene:${sceneAt()}" aria-label="瀏覽空塔場景" title="瀏覽 Joey 的 3D 場景">${I('Images',17)}<span>${rooms[sceneAt()]}</span><em>0${sceneAt()+1} / 07</em></button>`
 $('#tabs').innerHTML=join(names,(n,i)=>btn('nav:'+i,n,navicons[i],tab===i?'active':''))
 main.innerHTML=[overview,person,reputation,abilities,inventory,growth,logs,library][tab]()
 if(tab===7)libraryInit()
 save()
}

const columns=(a,b)=>`<div class="cols"><div>${a}</div><div>${b}</div></div>`
function person(){
 return columns(box('人物資料','UserRound',join(['player','name','origin','role','org','faith'],(k,i)=>row(['玩家名稱','角色名稱','出身','身分','組織','信仰'][i],'',`<span>${h(P[k]||'—')}</span>`))+`<p class="story">${h(P.bio)}</p>`,edit('profile'))+box('專精領域','Star',stars(),edit('stars')),box('出身特徵','Feather',join(P.traits,n=>row(n,DB.traits[n]))||empty('尚未設定'),edit('profile'))+box('已裝備','Shield',gearlist(true),btn('nav:4','管理','ChevronRight','link')))
}
function stars(){return join(Object.entries(P.stars),([k,v])=>row(k,'',`<span class="stars">${'◆'.repeat(v)}${'◇'.repeat(4-v)}</span>`))||empty('尚未投入專精點')}
function reputation(){
 const title=v=>v<=-8?'敵視':v<=-5?'厭惡':v<=-2?'懷疑':v<2?'中立':v<5?'接納':v<8?'歡迎':'崇拜'
 return columns(box('勢力聲譽','Landmark',join(P.factions,(x,i)=>row(x.n,title(x.v),badge(sign(x.v))+edit('factions:'+i),'Landmark'))||empty('還沒有認識的勢力。'),add('factions','新增勢力'))+box('評價對照','Compass',join([-8,-5,-2,0,2,5,8],v=>badge(sign(v)+' '+title(v)))),box('目前威望','Crown',row(P.fame,'依特殊成就加總',badge(sum(P.ach.map(x=>x.v))+' 點')),edit('fame'))+box('特殊成就','Trophy',join(P.ach,(x,i)=>row(x.n,'',badge(sign(x.v))+edit('ach:'+i)))||empty('尚無成就紀錄。'),add('ach')))
}
function abilities(){
 return columns(box('領域能力','Sparkles',`<p>已用容量　${cap()} / ${P.lvl}</p>`+join(P.skills,moveRow)+btn('custom','自訂能力','Plus','outline'),add('learn','學習能力'))+box('裝備隨附','Axe',join(gearMoves(),(x,i)=>moveRow(x,i+P.skills.length))||empty('目前沒有隨附能力。')),box('專精領域','Star',stars(),edit('stars'))+box('屬性專長','Gem',join(P.feats,(x,i)=>row(x.n+' · '+x.d,x.e,btn('del:feats:'+i,'','Trash2','quiet','移除專長')))||empty('第 2 級可挑選一項專長。'),add('feat','選擇專長'))+box('基本屬性','BicepsFlexed',attributes(),edit('stat')))
}
function gearlist(on){
 return join(P.gear,(x,i)=>equipped(x)===on?row(x.n+(x.qty>1?' ×'+x.qty:''),[x.slot,x.type,x.size,on&&x.q,x.note].filter(Boolean).join(' · '),edit('gear:'+i),on?'Shield':'Package'):'')||empty(on?'還沒有穿戴裝備。':'背包是空的。')
}
function bag(p){
 const plus=Number(p.gear.some(x=>x.n==='背包'&&x.slot==='背部'))+Number(p.skills.some(x=>x.n==='行囊大師')),max=[8,4,2,1].map(x=>x+plus),filled=[0,0,0,0]
 let extra=0
 for(let i=0;i<4;i++){
 let count=sum(p.gear.filter(x=>x.slot==='背包'&&x.size===sizes[i]).map(x=>x.qty))+extra
 filled[i]=Math.min(max[i],count);extra=count-filled[i]
 }
 return `<div class="bag">${join(sizes,(n,i)=>`<div>${n}<b>${filled[i]} / ${max[i]}</b></div>`)}</div>${extra?`<p class="warning">尚有 ${extra} 件無法裝入，請調整行李。</p>`:empty('小件可往大格放。已穿戴、手持和專用收納不佔格。')}`
}
function inventory(){
 return columns(box('背包','Backpack',bag(P)+gearlist(false),add('gear','新增道具'))+box('通貨','Gem',join(['金幣','銀幣','銅幣'],(n,i)=>badge(n+'　'+P.money[i])),edit('money')),box('穿戴與手持','Shield',gearlist(true),add('gear','新增裝備'))+statusPanel()+box('道具索引','Search',btn('catalog','查找道具並加入背包','Search','outline')))
}
function growth(){
 return columns(box('升級紀錄','Sprout',join(Array.from({length:20}),(_,i)=>{const g=P.growth.find(x=>x.l===i+1);return row('Lv. '+(i+1),g?g.n:'',g?badge('HP '+sign(g.v))+edit('reward:'+i):add('reward:'+i,'紀錄'))}),btn('level','升級','ArrowRight','gold')),box('角色成長','Star',row('目前等級','經驗標記　'+P.xp,badge('Lv. '+P.lvl))+attributes(),edit('stat'))+box('空塔版升級','BookOpen',`<p>第 2 級選一項屬性專長。第 3 級獲得 1 點專精點及任一屬性 +1。每級生命 +1，能力容量等於等級。</p><p>第 4 至 20 級可依 GM 裁定手動調整等級、獎勵與專精。紀錄欄只供記錄。</p>`+btn('original:5','查看原表的 D20 規則','ScrollText','outline')))
}
function logs(){
 return box('冒險日誌','NotebookPen',join(P.journal,(x,i)=>`<article><small>${h(x.ch)}</small><div class="line"><h2>${h(x.n)}</h2>${edit('log:'+i)}</div><div class="chips">${[x.place,x.date,x.state].filter(Boolean).map(badge).join('')}</div>${join(['body','path','after'],(k,j)=>x[k]?`<h3>${['我記得那天…','分歧點','後續'][j]}</h3><p class="story">${h(x[k])}</p>`:'')}</article>`)||empty('寫下你第一次上路的故事。'),add('log','新增日誌'))
}
let book=0,query='',chapter=1
function library(){
 return box('規則速查','BookOpenText',`<input id="q" type="search" aria-label="搜尋四冊" placeholder="搜尋四冊規則、能力、道具與狀態…" value="${h(query)}"><div class="chips buttons">${join(stack,(n,i)=>btn('book:'+i,n,'',book===i&&!query?'gold':'outline'))}</div><div id="ref"></div>`,btn('original:1','原始角色卡','ScrollText','link'))
}
function highlight(q){
 const root=$('.read'),walker=document.createTreeWalker(root,NodeFilter.SHOW_TEXT),texts=[]
 while(walker.nextNode())texts.push(walker.currentNode)
 for(const n of texts){
 const idx=n.data.toLowerCase().indexOf(q.toLowerCase());if(idx<0)continue
 const m=document.createElement('mark'),s=n.splitText(idx);s.splitText(q.length);m.textContent=s.data;s.replaceWith(m)
 }
 const first=root.querySelector('td:first-child mark')||root.querySelector('mark')
 if(first)first.scrollIntoView({block:'center',inline:'center'})
}
function libraryInit(){
 const refresh=()=>{
 const q=query.trim().toLowerCase(),ref=$('#ref')
 if(!q){let b=DB.books[book];ref.innerHTML=`<label>章節<select id="chap">${join(b,([t,,major],i)=>`<option value="${i}" ${i===chapter?'selected':''}>${major?'':'　'}${h(t)}</option>`)}</select></label><section class="read"><h2>${h(b[chapter][0])}</h2>${b[chapter][1]||empty('請選擇下一節閱讀。')}</section><div class="line">${chapter?btn('chapter:-1','上一節','ChevronLeft','outline'):'<span></span>'}${chapter<b.length-1?btn('chapter:1','下一節','ChevronRight','outline'):''}</div>`
 let contents=$('.read')
 if(!b[chapter][1]||contents.querySelector('th:nth-child(2)')?.textContent==='頁'){
 let idx=chapter+1
 if(!b[chapter][1]){while(idx<b.length&&!b[idx][2]&&!b[idx][0].endsWith('類'))idx++}
 else {contents.querySelector('.scroll').remove();idx=b.length}
 let list=b.map(([title,,major],i)=>({title,major,i})).filter(x=>x.i>chapter&&x.i<idx&&(!b[chapter][1]||x.major))
 contents.querySelector('.hint')?.remove()
 contents.insertAdjacentHTML('beforeend',join(list,({title,i})=>btn('book:'+book+':'+i,h(title),'ChevronRight','result')))
 }
 $('#chap').onchange=e=>{chapter=+e.target.value;refresh()};return}
 const results=[]
 DB.books.forEach((b,i)=>b.forEach(([t,body],j)=>{
 let content=body.replace(/<[^>]+>/g,' ').replace(/\s+/g,' '),k=content.toLowerCase().indexOf(q)
 if(k>=0||t.toLowerCase().includes(q))results.push({i,j,t,k,content,rank:t.includes(q)?0:content.indexOf(' '+q+' ')>=0?1:2})
 }))
 ref.innerHTML=empty('搜尋結果共 '+results.length+' 節')+join(results.sort((a,b)=>a.rank-b.rank),({i,j,t,k,content})=>`<button class="result" data-a="book:${i}:${j}"><em>${stack[i]}</em> ${h(t)}<small>${h(content.slice(Math.max(0,k-45),k+100))}</small></button>`)
 }
 $('#q').oninput=e=>{query=e.target.value;refresh()};refresh()
}
function source(i){
 const titles=['封面',...names.slice(1)]
 modal('原始角色卡',`<div class="chips">${join(titles,(n,j)=>btn('original:'+j,n,'',j===i?'gold':'outline'))}</div>`+empty('Excel 範例原文，省略空白格與圖像佔位。新角色採《空塔版》規則。')+join(DB.sheet[i],r=>`<p>${h(r.filter(x=>!x.includes('佔位圖')).join('　'))}</p>`)+(i===7?empty('原表此頁空白。'):''),true)
}
function picker(title,list,kind,filter){
 modal(title,`<div class="filters"><input id="find" type="search" placeholder="輸入名稱或效果" aria-label="搜尋">${sel('','category',['全部分類',...new Set(list.map(x=>x.d||x.type).filter(Boolean))],filter)}</div><div id="results"></div>`,true)
 const show=()=>{let f=$('#find').value.trim().toLowerCase(),cat=$('select[name=category]').value
 $('#results').innerHTML=join(list.map((x,i)=>({x,i})).sort((a,b)=>Number(b.x.n.includes(f))-Number(a.x.n.includes(f))),({x,i})=>(cat==='全部分類'||cat===(x.d||x.type))&&Object.values(x).join(' ').toLowerCase().includes(f)?`<details><summary>${h(x.n)}<small>${h([x.d||x.type,x.s&&'I'.repeat(x.s),x.k&&'費用 '+x.k,x.p].filter(Boolean).join(' · '))}</small></summary><p>${h(x.e||x.desc)}</p>${x.f?empty(h(x.t+' ／ '+x.f)):''}${btn(kind+':'+i,'選擇','Plus','gold')}</details>`:'')||empty('沒有符合條件的項目。')}
 $('#find').oninput=$('select[name=category]').onchange=show;show()
}
function healthEdit(){
 let z=stats()
 form('調整生命',`<p>基礎生命 ${z.hp-P.temp}，另有臨時生命 ${P.temp}。傷害請填扣除護甲後的數值。</p><div class="grid">${num('目前 HP','hp',P.hp,9999)}${num('臨時上限','temp',P.temp)}${num('受到傷害','damage',0)}${num('獲得治療','heal',0)}${num('瀕死成功','win',P.win,3)}${num('瀕死標記','fail',P.fail,3)}</div>`,v=>{Object.assign(P,{temp:v.temp,win:v.win,fail:v.fail});setHp(v.hp+v.heal-v.damage,v.damage>0)})
}
function setMark(n,t=''){if(!has(n))P.marks.push({n,t})}
function setHp(n,hurt=false){
 if(!P.hp&&hurt)P.fail=Math.min(3,P.fail+1)
 let old=P.hp
 P.hp=clamp(n,stats().hp)
 if(P.hp){if(!old)setMark('倒地');P.fail=P.win=0;if(n>old&&P.stabilized){P.marks=P.marks.filter(x=>x.n!=='癱瘓');P.stabilized=false}}
}
function check(d,mod,mode,dc){
 let rolls=[die(d)];if(mode!=='普通')rolls.push(die(d))
 const nat=mode==='劣勢'?Math.min(...rolls):Math.max(...rolls),total=nat+mod,crit=d===12&&[1,12].includes(nat)
 const success=crit?nat===12:total>dc
 return {total,success,label:crit?(success?'大成功':'大失敗'):dc===null?'':success?'成功':'失敗',desc:'D'+d+'〔'+rolls.join('、')+'〕 '+(mod>=0?'+ ':'− ')+Math.abs(mod)+' = '+total+(dc===null?'':'　DC '+dc)}
}
function roller(i){
 const adj=Number(has('鼓舞'))-Number(has('沮喪')),stat=attrs[i],n=stat||'自由擲骰'
 modal(n,`<form id="dice"><div class="grid">${sel('骰子','die',['D4','D6','D8','D10','D12','D20'],'D12') }${sel('方式','mode',['普通','優勢','劣勢'])}${num('總加值','mod',stat?P.stat[i]+adj:0,100,-100)}${inpt('難度 DC（選填）','dc','','number','placeholder="不判定"')}</div>${empty(stat?'已計入屬性 '+sign(P.stat[i])+' 和士氣 '+sign(adj)+'。領域加值與其他效果請自行調整。':'D12 檢定須超過 DC，骰面 12 必成，1 必敗。')}<button class="gold full">${I('Dices')}擲骰</button></form><div id="answer" role="status"></div><h3>最近紀錄</h3><div id="history"></div>`)
 const history=()=>$('#history').innerHTML=join(P.rolls.slice(0,8),x=>row(x.n,x.desc,badge(x.label||x.total)))||empty('還沒有擲骰紀錄。')
 history()
 $('#dice').onsubmit=e=>{e.preventDefault();let v=Object.fromEntries(new FormData(e.target)),r=check(+v.die.slice(1),+v.mod,v.mode,v.dc===''?null:+v.dc)
 P.rolls.unshift({...r,n:n+' · '+v.mode});P.rolls=P.rolls.slice(0,30);save();history();$('#answer').innerHTML=`<div class="answer"><b>${r.total}</b>${r.label}<small>${h(r.desc)}</small></div>`}
}

let W,step
function start(){step=0;W={...blank(),origin:'塵民',parents:0,domain:'陰影',kit:0,set:1,instrument:0,axe:'長劍',donkey:false};wizard()}
const ancestry=['塵民＋荒民','塵民＋契民','荒民＋契民']
function equipStart(){
 let arr=[]
 for(let [n,q,t,s,how] of DB.sets[W.set].items){
 let slot=how.startsWith('背包')?'背包':how.includes('雙手')&&!how.includes('主手')?'雙手':how.includes('主手')?'主手':how.includes('副手')?'副手':how.includes('腰或背')?'腰部':how.startsWith('穿')?how.slice(2):how.startsWith('收')?'收納盒':how.startsWith('刺')?'烙印':'背包'
 if(n.includes('或'))n=W.axe
 if(n.startsWith('樂器')){const r=DB.instruments[W.instrument];n=r[0];s=r[3]}
 if(how.startsWith('拿一把')){arr.push(item(n,s,'主手',1,t));q=2}
 arr.push(item(n,s,slot,q,t))
 }
 if(W.kit===8&&W.donkey)arr.push(item('驢','—','坐騎',1,'坐騎'))
 else for(let [n,q,t,s] of DB.kits[W.kit].items)arr.push(item(n,s,n==='卷軸盒'&&!arr.some(x=>x.slot==='腰部')?'腰部':'背包',q,t))
 W.gear=arr
}
function wizard(){
 const steps=['選出身','點領域','學能力','定屬性','領裝備','算數值','取名字'],pick=(n,a,on,desc)=>btn(a,`<b>${h(n)} ${on?'✓':''}</b><small>${h(desc)}</small>`,'','result '+(on?'selected':'')),traits=Object.keys(DB.traits)
 let body=''
 if(step===0){
 let m=W.origin==='混血',t=m?ancestry[W.parents].split('＋'):[W.origin],opts=t.flatMap(n=>traits.slice(races.indexOf(n)*2,races.indexOf(n)*2+2))
 if(!m)W.traits=opts
 body=`<div class="chips">${join(races,(n,i)=>btn('race:'+i,n,'',n===W.origin?'gold':'outline'))}</div>`+(m?sel('雙親','parents',ancestry,ancestry[W.parents])+empty('從雙親的四項特徵中挑兩項。'):'')+join(opts,n=>m?pick(n,'trait:'+traits.indexOf(n),W.traits.includes(n),DB.traits[n]):row(n,DB.traits[n]))
 }
 if(step===1)body=empty('第 1 級有 1 點專精點。選一個領域升至 I 星。')+`<div class="grid">${join(DB.domains,([n,t],i)=>pick(n,'domain:'+i,W.domain===n,t))}</div>`
 if(step===2)body=empty(W.domain+' I　選一招費用為 1 的能力。')+join(DB.skills,(x,i)=>x.d===W.domain&&x.s===1&&x.k===1?pick(x.n+'　'+x.p+' · '+x.f,'first:'+i,W.skills[0]?.n===x.n,x.e+'　適用 '+x.t):'')
 if(step===3)body=empty('依序取 D6 與 D4 的差值。也可以輸入桌上擲出的結果。')+(!W.dice?btn('rollstats','擲五組屬性','Dices','gold'):'')+`<div class="grid">${join(attrs,(n,i)=>`<div>${num(n+(W.dice?'　'+W.dice[i].join(' 與 '):''),'a'+i,W.stat[i],5)}${W.dice&&!W.stat[i]&&!W.rerolled&&W.traits.includes('準繩')?btn('reroll:'+i,'準繩重擲','Dices','link'):''}</div>`)}</div>`
 if(step===4){
 const set=DB.sets[W.set],kit=DB.kits[W.kit]
 equipStart()
 body=empty('力量 +'+W.stat[0]+'　領一套裝備、一種工具包與 10 銀。')+sel('起始套裝','set',DB.sets.map(x=>x.name),set.name)+empty('推薦 '+set.rec)+(W.set===0?sel('主手','axe',['長劍','戰斧'],W.axe):W.set===6?sel('樂器','instrument',DB.instruments.map(x=>x[0]),DB.instruments[W.instrument][0]):'')+sel('工具包','kit',DB.kits.map(x=>x.name),kit.name)+(W.kit===8?sel('馴獸包選項','donkey',['工具','驢'],W.donkey?'驢':'工具'):'')+empty(kit.hint)+`<div class="chips">${join(W.gear,x=>badge(x.n+' ×'+x.qty))}</div>`+bag(W)
 }
 if(step===5){
 let z=stats(W);W.hp=z.hp;W.sp=z.sp
 body=attributes(W,true)+row('生命值 HP','5 ＋ 等級 ＋ 體魄 × 4',badge(W.hp))+defense(W)+row('每回合','',badge('AP 3')+badge('SP '+W.sp)+badge('R 1'))+empty([z.ac?'穿甲施法劣勢。':'',z.req>=2?'中型以上潛行劣勢。':'',z.sp<4?'力量不足，移動點已扣 '+(4-z.sp)+'。':'',W.stat[0]<1&&[0,3].includes(W.set)?'主手攻擊劣勢。':''].join(' '))+row(W.domain+' I',W.skills[0].n)
 }
 if(step===6)body=inpt('角色名稱','name',W.name,'text','required maxlength="48"')+inpt('玩家名稱','player',W.player)+inpt('身分','role',W.role)+inpt('上路理由與背景','bio',W.bio,'area')+btn('reason','擲 D12 找上路理由','Dices','outline')
 modal(`創角　${step+1} / 7　${steps[step]}`,`<div class="progress"><span style="width:${(step+1)*100/7}%"></span></div><form id="wizard">${body}<div class="actions end">${step?btn('back','上一步','ChevronLeft','outline'):''}<button type="submit" class="gold">${step===6?'建立角色':'下一步'}${I('ChevronRight')}</button></div></form>`,true)
 $('#wizard').onchange=e=>{
 let k=e.target.name,v=e.target.selectedIndex
 if(['parents','kit','set','instrument','axe','donkey'].includes(k)){W[k]=k==='axe'?e.target.value:k==='donkey'?!!v:v;if(k==='parents')W.traits=[];wizard()}
 }
 $('#wizard').onsubmit=e=>{e.preventDefault()
 if(step===0&&W.traits.length!==2)return toast('請選 2 項特徵')
 if(step===2&&!W.skills.length)return toast('請選擇一招能力')
 let v=Object.fromEntries(new FormData(e.target))
 if(step===3)W.stat=attrs.map((_,i)=>+v['a'+i])
 if(step===6){
 if(!v.name.trim())return toast('請填寫角色名稱')
 let p=Object.fromEntries(Object.keys(blank()).map(k=>[k,W[k]]))
 Object.assign(p,v);if(p.origin==='混血')p.origin+='（'+ancestry[W.parents]+'）'
 let n=3*(Number(p.traits.includes('文明基石'))-Number(p.traits.includes('原罪印記')))
 p.factions=[{n:'教會',v:n},{n:'異端教派',v:-n}];p.stars={[W.domain]:1};p.growth=[{l:1,v:1,n:W.domain+' I · '+p.skills[0].n}]
 return insert(p)
 }
 step++;wizard()
 }
}
function insert(p){data.cards.push(p);selectCard(data.cards.length-1)}
function selectCard(i){data.active=i;P=data.cards[i];go(0)}
const req='required maxlength="80" pattern=".*\\S.*"'
function collection(k,i,html,fn,title='編輯',ok='儲存'){
 const isNew=!Number.isInteger(i)
 form(title,html,v=>{let obj=fn?fn(v):v;if(obj===false)return false;if(isNew)P[k].push(obj);else P[k][i]=obj},ok,isNew?'':btn('del:'+k+':'+i,'刪除','Trash2','danger'))
}
function gearEdit(i,catalogItem){
 let x=P.gear[i]||catalogItem||item('')
 collection('gear',i,inpt('道具名稱','n',x.n,'text',req)+`<div class="grid">${sel('放置位置','slot',slots,x.slot)}${sel('尺寸','size',[...sizes,'—','請選擇'],x.size)}${num('數量','qty',x.qty,999,1)}${sel('品質','q',qualities,x.q)}</div>`+inpt('類別','type',x.type)+inpt('效果與備註','note',x.note,'area')+(!P.gear[i]?btn('catalog','查道具總表','Search','link'):'')+empty('穿戴時同一部位的舊裝備會移回背包。'),v=>{
 if(v.size==='請選擇'||v.slot==='背包'&&!sizes.includes(v.size)){toast('請指定背包尺寸');return false}
 if(equipped(v)){
 if(v.qty!==1){toast('每個部位只能裝備一件，請先將數量設為 1。');return false}
 P.gear.forEach((y,j)=>{if(i!==j&&(v.slot===y.slot||[v.slot,y.slot].includes('雙手')&&[v.slot,y.slot].some(s=>['主手','副手'].includes(s)))){y.slot='背包';if(y.size==='—')y.size='微小'}})
 }
 return v},P.gear[i]?'編輯道具':'新增道具')
}
function markEdit(i){
 let x=P.marks[i]||{},names=DB.statuses.map(x=>x.n).filter(n=>!['無法察覺','瀕死'].includes(n)).concat(['疲勞','自訂'])
 collection('marks',i,sel('狀態','n',names,names.includes(x.n)?x.n:x.n?'自訂':'中毒')+`<div id="effect"></div>`+inpt('時效、層數或 DC','t',x.t)+inpt('備註','note',x.note,'area'),v=>{
 if(v.n==='自訂')v.n=v.custom.trim()
 if(P.marks.some((m,j)=>j!==i&&m.n===v.n)){toast('已標記，請直接編輯該狀態');return false}
 if(v.n==='恐慌'&&has('狂暴')){toast('狂暴期間免疫恐慌');return false}
 return v},x.n?'狀態詳情':'新增狀態')
 const field=$('dialog select')
 field.onchange=()=>{let m=DB.statuses.find(y=>y.n===field.value);$('#effect').innerHTML=m?empty(h(m.t))+`<p>${h(m.e)}</p>`:field.value==='疲勞'?empty('所有 AP 花費 +1，不能再突破上限。'):inpt('自訂狀態名稱','custom',x.n,'text',req)}
 field.onchange()
}
function level(){
 if(P.lvl>=20)return toast('已達角色卡第 20 級')
 if(P.lvl>2)return action('stat')
 if(P.lvl===1)return picker('升至第 2 級 · 選一項專長',DB.feats,'levelFeat')
 form('升至第 3 級',sel('投入 1 點專精','domain',ds)+sel('屬性 +1','stat',attrs.filter((_,i)=>P.stat[i]<5))+empty('HP +1，能力容量增至 3。'),v=>{
 if((P.stars[v.domain]||0)>=4||!v.stat){toast('請選擇還能提升的項目');return false}
 const prev=stats().hp;P.stars[v.domain]=(P.stars[v.domain]||0)+1;P.stat[attrs.indexOf(v.stat)]++;upgrade(prev,v.domain+' +1、'+v.stat+' +1')
 },'確認升級')
}
function upgrade(prev,n){P.lvl++;let inc=stats().hp-prev;if(P.hp)P.hp+=inc;P.growth=P.growth.filter(x=>x.l!==P.lvl);P.growth.push({l:P.lvl,v:inc,n})}
function manage(){
 modal('角色管理',join(data.cards,(x,i)=>row(x.name,x.origin+' · Lv. '+x.lvl,i===data.active?badge('使用中'):btn('card:'+i,'切換','','outline'),'UserRound'))+`<div class="chips buttons">${btn('new','建立角色','UserRoundPlus','gold')}${btn('export','匯出此角色','Download','outline')}${btn('import','匯入 JSON','Upload','outline')}${btn('remove','刪除此角色','Trash2','danger')}</div>`+empty('每個角色會分開儲存在這個瀏覽器。更換裝置或清除資料前，請先逐一匯出備份。匯入會新增一份角色。'))
}
function backup(){
 const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([JSON.stringify({qliphoth:1,character:P},null,2)],{type:'application/json'}));a.download='殼-'+P.name+'.json';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),3000)
}
$('#file').onchange=async e=>{
 const f=e.target.files[0];e.target.value='';if(!f)return
 try{
 if(f.size>4000000)throw 0
 let o=JSON.parse(await f.text()),p=o.character
 if(o.qliphoth!==1||!p||!p.name||p.pic&&!/^data:image\/jpeg;base64,[a-z0-9+/=]+$/i.test(p.pic))throw 0
 for(let [k,x] of Object.entries(blank())){
 const v=p[k]
 if(Array.isArray(x)?!Array.isArray(v):x===null?v!==null&&!Number.isInteger(v):typeof v!==typeof x||v===null)throw 0
 }
 if(![...p.traits,...p.used].every(x=>typeof x==='string')||p.stat.length!==5||p.money.length!==3||p.lvl<1||p.lvl>20||![...p.stat,...p.money].every(Number.isInteger)||!Object.values(p.stars).every(v=>Number.isInteger(v)&&v>=0&&v<=4))throw 0
 for(let k of ['gear','skills','feats','marks','ach','factions','journal','growth','rolls'])for(let v of p[k])if(typeof v?.n!=='string'||Object.values(v).some(y=>!['string','number','boolean'].includes(typeof y)))throw 0
 if(p.skills.some(x=>!Number.isInteger(x.k))||p.gear.some(x=>!Number.isInteger(x.qty))||[...p.ach,...p.factions].some(x=>!Number.isInteger(x.v))||p.growth.some(x=>!Number.isInteger(x.v)))throw 0
 if(p.skills.some(x=>typeof x.f!=='string')||Array.isArray(p.stars)||Object.keys(p.stars).some(n=>!ds.includes(n))||p.stat.some(n=>n<0||n>5)||p.gear.some(x=>!slots.includes(x.slot)||x.qty<1)||p.lvl%1)throw 0
 insert(p);toast('已新增匯入的角色')
 }catch{toast('無法讀取，請選擇本角色簿匯出的 JSON。')}
}
$('#photo').onchange=async e=>{
 const f=e.target.files[0];e.target.value='';if(!f)return
 try{let img=await createImageBitmap(f),c=document.createElement('canvas'),s=Math.min(img.width,img.height);c.width=c.height=480;c.getContext('2d').drawImage(img,(img.width-s)/2,(img.height-s)/2,s,s,0,0,480,480);P.pic=c.toDataURL('image/jpeg',.88);finish()}catch{toast('請選擇 PNG、JPEG 或 WebP 圖片')}
}

function action(a){
 const [op,id,arg]=a.split(':'),i=Number(id),z=stats()
 switch(op){
 case 'close':return pop.close()
 case 'scene':return gallery(i)
 case 'cover':return modal('角色簿封面',`<div class="cover" style="background-image:linear-gradient(90deg,#080913df,transparent 80%),linear-gradient(0deg,#080913b0,transparent 70%),url('${SCENES[0]}')"><div class="logo">${$('.logo').innerHTML}</div><h2>冒險日誌</h2><p>${h(P.name)}　／　${h(P.player||'未填玩家名稱')}</p><div class="chips">${btn('nav:0','角色總覽','LayoutDashboard','gold')}${btn('nav:6','冒險日誌','BookOpen','outline')}${btn('profile','編輯人物','Pencil','outline')}${btn('scene:0','空塔場景','Images','outline')}</div></div>`,true)
 case 'nav':return go(i)
 case 'cards':return manage()
 case 'card':return selectCard(i)
 case 'new':return start()
 case 'export':return backup()
 case 'import':return $('#file').click()
 case 'remove':return form('刪除角色',empty('確定刪除「'+h(P.name)+'」及全部紀錄？刪除後無法復原。'+(data.cards.length===1?'這是最後一個角色，刪除後會載入初始範例。':'')),()=>{data.cards.splice(data.active,1);if(!data.cards.length)data.cards=[sample()];selectCard(0)},'確定刪除')
 case 'save':return manage()
 case 'more':return modal('角色工具',`<div class="menu">${join([['new','建立角色','UserRoundPlus'],['rest','短休與長休','Moon'],['export','匯出角色 JSON','Download'],['import','匯入角色 JSON','Upload'],['original:1','查看 Excel 範例','BookOpen'],['help','使用說明','CircleHelp']],x=>btn(...x,'outline'))}</div>`)
 case 'help':return modal('使用說明',`<p>開啟「角色管理」可建立角色或匯入存檔。初始角色哈拉爾取自舊版 Excel，示意頭像可自行更換。為保留範例生命 8 / 17、AC 3 與 AR 2，戰鬥數值保留手動修正，編輯後可改用自動計算。</p><p>點屬性擲 D12，點招式標記冷卻。回合切換會重置行動、移動與反應，並扣除透支。每日招式需要長休。</p><p>裝備自動計算以胸甲與盾牌為主。特殊效果、條件加值、傷害、持續回合與獎勵由玩家依 GM 裁定手動管理。可在「速查」查閱四冊。</p><p>資料只存在此瀏覽器，請定期匯出 JSON。</p>`)
 case 'portrait':return modal('角色頭像',`<div class="chips">${btn('upload','選擇圖片','Camera','gold')}${btn('resetpic','使用預設頭像','RefreshCw','outline')}</div>`)
 case 'upload':return $('#photo').click()
 case 'resetpic':P.pic='';break
 case 'race':W.origin=races[i];W.traits=[];return wizard()
 case 'trait':{let n=Object.keys(DB.traits)[i];if(W.traits.includes(n))W.traits=W.traits.filter(x=>x!==n);else if(W.traits.length<2)W.traits.push(n);else return toast('已選兩項，請先取消其中一項');return wizard()}
 case 'domain':W.domain=ds[i];W.skills=[];W.set=Math.max(0,DB.sets.findIndex(x=>x.rec.includes(W.domain)));W.kit=Math.max(0,DB.kits.findIndex(x=>x.rec.includes(W.domain)));return wizard()
 case 'first':W.skills=[clone(DB.skills[i])];return wizard()
 case 'rollstats':W.dice=attrs.map(()=>[die(6),die(4)]);W.stat=W.dice.map(([a,b])=>Math.abs(a-b));return wizard()
 case 'reroll':W.rerolled=true;W.dice[i]=[die(6),die(4)];W.stat[i]=Math.abs(W.dice[i][0]-W.dice[i][1]);return wizard()
 case 'reason':{let r=DB.reasons[die(12)-1];$('dialog [name=role]').value=r[2].split('、')[0];$('dialog [name=bio]').value=r[1]+'。';return}
 case 'back':if(step===6)Object.assign(W,Object.fromEntries(new FormData($('#wizard'))));step--;return wizard()
 case 'roll':return roller(i)
 case 'change':if(id==='hp')setHp(P.hp+(+arg),+arg<0);else P[id]=clamp(P[id]+(+arg),z[id]);break
 case 'health':return healthEdit()
 case 'dying':{
 let r=check(12,P.stat[2],'普通',6+P.fail);if(r.success)P.win++;else P.fail++
 if(P.win===3){setHp(1);setMark('癱瘓');P.stabilized=true}
 P.rolls.unshift({...r,n:'瀕死檢定'});return finish(r.desc+' '+r.label)}
 case 'round':P.round++;P.ap=Math.max(0,z.ap-P.debt);P.sp=z.sp;P.r=z.r;P.debt=0;P.used=P.used.filter(n=>moves().some(x=>x.n===n&&x.f.includes('每日')));return finish('第 '+P.round+' 回合　AP '+P.ap+' · SP '+P.sp+' · R '+P.r)
 case 'rest':return form('休息',sel('休息方式','t',['短休','長休'])+empty('短休解除疲勞。長休另恢復每日招式，需要屋頂。休息本身不會回血。'),v=>{P.marks=P.marks.filter(x=>x.n!=='疲勞');if(v.t==='長休')P.used=[]},'完成休息')
 case 'action':return form('行動紀錄',num('透支標記（下回合扣除 AP）','debt',P.debt)+num('C','c',P.c)+num('目前回合','round',P.round,999,1),v=>Object.assign(P,v))
 case 'combat':return form('戰鬥數值',empty('生命上限為 5 ＋ 等級 ＋ 體魄 × 4，再加專長、手動修正和臨時生命。')+num('生命修正（含正負值）','bonus',P.bonus,999,-z.base+1)+empty('防禦與護甲留空時依胸甲計算，格擋只計副手盾牌。')+inpt('防禦 AC','ac',P.ac,'number','min="0" placeholder="自動"')+inpt('護甲 AR','ar',P.ar,'number','min="0" placeholder="自動"'),v=>Object.assign(P,v))
 case 'profile':return form('人物資料',`<div class="grid">${join(['name','player','origin','role','org','faith'],(k,j)=>inpt(['角色名稱','玩家名稱','出身','身分','組織','信仰'][j],k,P[k],'text',j?'':req))}</div>`+inpt('出身特徵（以頓號分隔）','traits',P.traits.join('、'))+inpt('簡介與背景','bio',P.bio,'area'),v=>Object.assign(P,v,{traits:v.traits.split('、').filter(Boolean)}))
 case 'stat':return form('等級與屬性',`<div class="grid">${num('等級','lvl',P.lvl,20,1)}${num('經驗標記','xp',P.xp)}${join(attrs,(n,j)=>num(n,'a'+j,P.stat[j],5))}</div>`+empty('手動修正不會發放升級獎勵。'),v=>{if(v.lvl<cap())return toast('請先移除超出容量的能力'),false;P.lvl=v.lvl;P.xp=v.xp;P.stat=attrs.map((_,j)=>v['a'+j])})
 case 'stars':return form('分配專精點',empty('每個領域上限 4 星，依實際獲得的點數填寫。')+`<div class="grid">${join(ds,(n,j)=>num(n,'s'+j,P.stars[n]||0,4))}</div>`,v=>P.stars=Object.fromEntries(ds.map((n,j)=>[n,v['s'+j]]).filter(x=>x[1])))
 case 'fame':return form('威望級別',inpt('級別名稱','fame',P.fame),v=>P.fame=v.fame)
 case 'ach':case 'factions':{let x=P[op][i],b=op==='ach';return collection(op,i,inpt('名稱','n',x?.n,'text',req)+num(b?'威望點':'評價（±10）','v',x?.v||0,b?999:10,b?0:-10),null,b?'特殊成就':'已知勢力')}
 case 'feat':return picker('選擇專長',DB.feats,'levelFeat')
 case 'levelFeat':{
 const x=DB.feats[i]
 if(P.feats.some(t=>t.n===x.n)||P.feats.filter(t=>t.d===x.d).length>=P.stat[attrs.indexOf(x.d)])return toast('專長已習得或超出該屬性上限')
 const prev=z.hp;P.feats.push(clone(x));if($('#pop h2').textContent.startsWith('升至'))upgrade(prev,'專長 · '+x.n);break}
 case 'level':return level()
 case 'reward':{let j=P.growth.findIndex(x=>x.l===i+1),x=P.growth[j];return collection('growth',j<0?NaN:j,num('生命提升','v',x?.v??1)+inpt('升級獎勵','n',x?.n,'area','required'),v=>({...v,l:i+1}),'等級 '+(i+1)+' 紀錄')}
 case 'learn':return picker('領域能力 · 剩餘容量 '+(P.lvl-cap()),DB.skills,'learned',Object.keys(P.stars)[0])
 case 'learned':{let x=DB.skills[i];if(P.skills.some(t=>t.n===x.n))return toast('已習得此能力');if((P.stars[x.d]||0)<x.s)return toast('需要 '+x.d+' '+'I'.repeat(x.s));if(cap()+x.k>P.lvl)return toast('能力容量不足');P.skills.push(clone(x));break}
 case 'custom':{let x=P.skills[i];return collection('skills',i,inpt('能力名稱','n',x?.n,'text',req)+sel('領域','d',ds,x?.d)+num('費用','k',x?.k??1,20)+inpt('資源','p',x?.p||'1 AP')+sel('冷卻','f',['隨意','每日','常駐'],x?.f)+inpt('效果','e',x?.e,'area'),v=>{if(cap()+v.k-(x?.k||0)>P.lvl){toast('能力容量不足');return false}return v},'編輯能力')}
 case 'move':{let x=moves()[i];return modal(h(x.n),badge(x.d)+badge(x.p)+badge(x.f)+`<p>${h(x.e)}</p>`+(x.t?empty('適用 '+h(x.t)):'')+empty('標記用來追蹤冷卻，請依實際消耗自行扣除資源。')+`<div class="chips">${x.f.includes('常駐')?'':btn('use:'+i,P.used.includes(x.n)?'取消已用':'標記已用','Check','gold')}${i<P.skills.length?btn('custom:'+i,'編輯','Pencil','outline'):''}</div>`)}
 case 'use':{let n=moves()[i].n;if(P.used.includes(n))P.used=P.used.filter(t=>t!==n);else P.used.push(n);break}
 case 'gear':return gearEdit(i)
 case 'catalog':return picker('道具總表',DB.catalog,'take')
 case 'take':{let x=DB.catalog[i];return gearEdit(NaN,item(x.n,sizes.includes(x.size)?x.size:x.type==='材料'||x.type==='彈藥'?'微小':'請選擇','背包',1,x.type,x.desc))}
 case 'money':return form('通貨',join(['金幣','銀幣','銅幣'],(n,j)=>num(n,'m'+j,P.money[j],99999999)),v=>P.money=Object.values(v))
 case 'mark':return markEdit(i)
 case 'log':{let x=P.journal[i]||{};return collection('journal',i,inpt('章節','ch',x.ch)+inpt('事件','n',x.n,'text',req)+inpt('地點','place',x.place)+inpt('日期','date',x.date)+sel('狀態','state',['待續','通關','失敗'],x.state)+inpt('我記得那天…','body',x.body,'area')+inpt('分歧點','path',x.path,'area')+inpt('後續','after',x.after,'area'),null,'冒險日誌')}
 case 'del':return form('確認刪除',empty('要移除「'+h(P[id][+arg].n)+'」嗎？'),()=>P[id].splice(+arg,1),'移除')
 case 'original':return source(i)
 case 'book':{let q=query.trim();book=i;query='';chapter=arg===undefined?(i===0?1:0):+arg;render();main.scrollIntoView();if(q&&arg!==undefined)highlight(q);return}
 case 'chapter':chapter+=i;render();return main.scrollIntoView()
 }
 finish()
}
document.addEventListener('click',e=>{let b=e.target.closest('[data-a]');if(b)action(b.dataset.a)})
render()


function sceneAt(){return [0,1,2,3,5,4,6,3][tab]}
function setScene(){
 const root=$('#landscape'),i=sceneAt()
 if(root.dataset.scene===String(i))return
 root.dataset.scene=i
 root.innerHTML=`<img fetchpriority="high" alt="" src="${SCENES[i]}" class="scene scene-${i}"><div class="veil"></div>`
}
function gallery(i){
 const prev=(i+6)%7,next=(i+1)%7,alreadyOpen=pop.open&&pop.classList.contains('gallery')
 if(!alreadyOpen){
   modal('空塔場景',`<div id="stage"></div><div class="thumbnails">${join(SCENES,(url,j)=>`<button type="button" data-a="scene:${j}" aria-label="${rooms[j]}"><img src="${url}" alt=""></button>`)}</div>`)
   pop.classList.add('gallery')
 }
 $('#stage').innerHTML=`<div class="artwork"><img alt="${rooms[i]}，Joey 的空塔 3D 場景" src="${SCENES[i]}"></div><div class="legend">${btn('scene:'+prev,'','ChevronLeft','square','上一張')}<div><b>${rooms[i]}</b><small>3D 場景設計　Joey</small></div><span>0${i+1} / 07</span>${btn('scene:'+next,'','ChevronRight','square','下一張')}</div>`
 pop.querySelectorAll('.thumbnails button').forEach((b,j)=>b.setAttribute('aria-pressed',String(i===j)))
 pop.onkeydown=e=>{if(pop.classList.contains('gallery')&&['ArrowLeft','ArrowRight'].includes(e.key)){e.preventDefault();gallery(e.key==='ArrowRight'?next:prev)}}
 let x0=0,y0=0
 const area=$('.artwork')
 area.ontouchstart=e=>{x0=e.touches[0].clientX;y0=e.touches[0].clientY}
 area.ontouchend=e=>{const dx=e.changedTouches[0].clientX-x0,dy=e.changedTouches[0].clientY-y0;if(Math.abs(dx)>48&&Math.abs(dx)>Math.abs(dy)*1.5)gallery(dx<0?next:prev)}
}

