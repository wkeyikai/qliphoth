<script setup lang="ts">
import { computed, ref } from 'vue'
import rules from './rules.md?raw'
import { BookOpen, Dice5, Shield, Heart, Backpack, Sparkles, ChevronLeft, ChevronRight, Sun, Moon, RotateCcw, UserRound, Star, Feather, Pencil, HeartPulse, ShieldHalf } from 'lucide-vue-next'
import QliphothShell from './Qliphoth.vue'

type Step = 0 | 1 | 2 | 3 | 4 | 5 | 6
const step = ref<Step>(0)
const view = ref<'creator' | 'sheet' | 'rules'>('sheet')
const qliphothRef = ref<any>(null)
const dark = ref(true)
const name = ref('未命名角色')
const origin = ref('塵民')
const parentA = ref('塵民')
const parentB = ref('荒民')
const mixedTraits = ref<string[]>([])
const domain = ref('兵械')
const ability = ref('')
const stats = ref<Record<string, number | null>>({ 力量: null, 敏銳: null, 體魄: null, 智力: null, 精神: null })
const rollHistory = ref<Record<string, [number, number] | null>>({ 力量: null, 敏銳: null, 體魄: null, 智力: null, 精神: null })
const rerolled = ref(false)
const kit = ref('戰士 Fighter')
const toolKit = ref('開鎖包')
const identity = ref('')
const background = ref('')
const reasonRoll = ref<number | null>(null)
const silver = ref(10)
const tabs = ['出身', '領域', '第一招', '屬性', '裝備', '數值', '收尾']
const origins = ['塵民', '荒民', '契民']
const domains = ['陰影','守護','援助','求生','煉金','裝置','表演','馴獸','兵械','肉搏','射擊','奧術','原始','圖騰','工程']
const kits = ['戰士 Fighter','斥候 Scout','學者 Scholar','修士 Devout','巫者 Cunning','行者 Wayfarer','藝人 Performer','工匠 Artisan']
const toolkits = ['開鎖包','修繕包','煉金包','醫者包','陷阱包','野炊包','採集包','漁獵包','馴獸包','探險包','掘古包','易容包','抄寫包','祭儀包','保養包']
const reasons = ['討生活','在逃','找一樣東西','回不了家','被捲進來','奉命','異鄉人','追獵','守教','求知','挖舊物','家名']
const signed = (n:number) => n >= 0 ? `+${n}` : `${n}`
function rollDie(sides:number){ return Math.floor(Math.random()*sides)+1 }
function rollStat(stat:string){ const a=rollDie(6), b=rollDie(4), pair:[number,number]=[a,b]; rollHistory.value[stat]=pair; stats.value[stat]=Math.abs(a-b) }
function rerollZero(stat:string){ if(origin.value!=='塵民'||rerolled.value||stats.value[stat]!==0)return; rerolled.value=true; rollStat(stat) }
function rollAll(){ for(const s of Object.keys(stats.value)) rollStat(s) }
const abilityCapacity = 1
function parseAbilities(domainName:string){
  const start = rules.indexOf(`### ${domainName}\n`)
  if(start<0)return []
  const next = rules.indexOf('\n### ', start+5)
  const section = rules.slice(start, next<0?rules.length:next)
  const rows = section.split('\n').filter(line=>line.startsWith('|') && !line.includes('---'))
  return rows.slice(1).map(row=>row.split('|').slice(1,-1).map(cell=>cell.trim())).filter(cells=>cells.length>=6).map(cells=>({name:cells[0],cost:Number(cells[1])||1,effect:cells[2],equipment:cells[3],resource:cells[4],cooldown:cells[5]}))
}
const abilities = computed(()=>parseAbilities(domain.value))
const selectedAbility = computed(()=>abilities.value.find(a=>a.name===ability.value))
const constitution = computed(()=>stats.value['體魄'] ?? 0)
const hp = computed(()=>6+constitution.value*4)
const strength = computed(()=>stats.value['力量'] ?? 0)
const armor = computed(()=>kit.value.startsWith('戰士') ? {def:2,arm:2,req:2,name:'鎖子甲'} : kit.value.startsWith('斥候') ? {def:1,arm:1,req:1,name:'皮甲'} : {def:0,arm:0,req:0,name:'無甲'} )
const shield = computed(()=>kit.value.startsWith('戰士') ? {block:2,req:2,name:'圓盾'} : kit.value.startsWith('工匠') ? {block:1,req:1,name:'拳盾'} : {block:0,req:0,name:'無盾'})
const weapon = computed(()=>kit.value.startsWith('戰士')?'長劍或戰斧':kit.value.startsWith('斥候')?'短弓':kit.value.startsWith('學者')?'手杖':kit.value.startsWith('修士')?'釘頭錘':kit.value.startsWith('巫者')?'匕首':kit.value.startsWith('行者')?'短矛':kit.value.startsWith('藝人')?'匕首': '短劍')
const sp = computed(()=>Math.max(0,4-(strength.value<armor.value.req?1:0)-(strength.value<shield.value.req?1:0)))
const defense = computed(()=>armor.value.def)
const armorPenalty = computed(()=>armor.value.def>0)
const stealthPenalty = computed(()=>armor.value.req>=2 && armor.value.def>0)
function createQliphothCharacter(){const character:any={name:name.value,player:'',origin:origin.value==='混血者'?`混血（${parentA.value}＋${parentB.value}）`:origin.value,role:identity.value,org:'',faith:'',bio:background.value,pic:'',lvl:1,xp:0,stat:Object.values(stats.value).map(x=>x??0),traits:origin.value==='混血者'?mixedTraitOptions.value.filter(t=>mixedTraits.value.includes(t.id)).map(t=>t.label):traitsFor(origin.value).map(t=>t.label),stars:{[domain.value]:1},skills:selectedAbility.value?[{n:selectedAbility.value.name,p:selectedAbility.value.resource,k:selectedAbility.value.cost,d:domain.value,f:selectedAbility.value.cooldown,e:selectedAbility.value.effect,t:selectedAbility.value.equipment}]:[],feats:[],used:[],gear:[],kit:kit.value,toolKit:toolKit.value,marks:[],money:[0,silver.value,0],factions:[],ach:[],fame:'無名之輩',journal:[],growth:[{l:1,v:1,n:`${domain.value} I`+(ability.value?` · ${ability.value}`:'')}],rolls:[],hp:6+(stats.value['體魄']??0)*4,temp:0,ap:3,sp:4,r:1,c:1,debt:0,bonus:0,ac:null,ar:null,fail:0,win:0,round:1};return character}
function next(){ if(step.value<6) step.value=(step.value+1) as Step; else {qliphothRef.value?.addCharacter(createQliphothCharacter());view.value='sheet'} }
function prev(){ if(step.value>0) step.value=(step.value-1) as Step }
function startCreator(){step.value=0;name.value='未命名角色';origin.value='塵民';parentA.value='塵民';parentB.value='荒民';mixedTraits.value=[];domain.value='兵械';ability.value='';stats.value={力量:null,敏銳:null,體魄:null,智力:null,精神:null};rollHistory.value={力量:null,敏銳:null,體魄:null,智力:null,精神:null};rerolled.value=false;kit.value='戰士 Fighter';toolKit.value='開鎖包';identity.value='';background.value='';reasonRoll.value=null;silver.value=10;view.value='creator'}
function randomReason(){reasonRoll.value=rollDie(12); identity.value=reasonRoll.value?['傭兵、押貨人、打手','逃犯、逃兵、逃婚的人','尋親者、配方獵人、失憶者','流民、被逐的教友、棄族者','工匠、行商、信差','教會差使、燭台信使、渡鴉眼線','渡海者、遠客、自稱的舊世界人','賞金獵人、獵殼學徒、復仇者','修士、朝聖者、教會調查員','學者、抄寫員、符紋讀者','掘墓人、遺物販子、拾荒者','沒落貴族、私生子、被逐的長子'][reasonRoll.value-1]:'' }
function sectionForOrigin(o:string){const start=rules.indexOf(`### ${o}（`); if(start<0)return ''; const end=rules.indexOf('\n### ',start+5); return rules.slice(start,end<0?rules.length:end)}
const originSection = computed(()=>sectionForOrigin(origin.value))
function traitsFor(o:string){const lines=sectionForOrigin(o).split('\n').filter(x=>x.startsWith('- '));return lines.flatMap(line=>line.replace(/^- /,'').split(/；(?=[^；：]{1,10}：)/).map(part=>({label:part.split('：')[0],detail:part.split('：').slice(1).join('：')}))).filter(x=>x.label)}
const originNarrative = computed(()=>originSection.value.split('\n').filter(line=>!line.startsWith('- ')).join('\n'))
function traitsForCharacter(character:any){const selected=character?.traits||[];const mixed=String(character?.origin||'').match(/混血（([^＋]+)＋([^）]+)）/);const sources=mixed?[mixed[1],mixed[2]]:[character?.origin||''];const available=sources.flatMap((source:string)=>traitsFor(source));if(!mixed)return available;const found=available.filter((trait:any)=>selected.includes(trait.label));return found.length?found:selected.map((label:string)=>({label,detail:''}))}
const mixedTraitOptions = computed(()=>[...traitsFor(parentA.value),...traitsFor(parentB.value)].map((t,i)=>({...t,id:`${i}-${t.label}`})))
function toggleMixedTrait(id:string){if(mixedTraits.value.includes(id))mixedTraits.value=mixedTraits.value.filter(x=>x!==id);else if(mixedTraits.value.length<2)mixedTraits.value=[...mixedTraits.value,id]}
function htmlEscape(s:string){return s.replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;')}
function inlineMd(s:string){return htmlEscape(s).replace(/\*\*(.*?)\*\*/g,'<strong>$1</strong>').replace(/`([^`]+)`/g,'<code>$1</code>').replace(/\*(.*?)\*/g,'<em>$1</em>')}
function markdownToHtml(md:string){
 const lines=md.split(/\r?\n/); let out=''; let inTable=false; let inList=false; let listType='ul'; let inQuote=false
 const closeList=()=>{if(inList){out+=`</${listType}>`;inList=false}}
 const closeTable=()=>{if(inTable){out+='</tbody></table>';inTable=false}}
 const closeQuote=()=>{if(inQuote){out+='</blockquote>';inQuote=false}}
 for(let i=0;i<lines.length;i++){
  const line=lines[i]; const trimmed=line.trim()
  if(trimmed.startsWith('|')){
   closeList();closeQuote(); const cells=trimmed.split('|').slice(1,-1).map(x=>x.trim()); if(cells.every(x=>/^:?-{3,}:?$/.test(x)))continue
   if(!inTable){out+='<table><tbody>';inTable=true;out+='<tr>'+cells.map(c=>`<th>${inlineMd(c)}</th>`).join('')+'</tr>'}else out+='<tr>'+cells.map(c=>`<td>${inlineMd(c)}</td>`).join('')+'</tr>'
   continue
  } else closeTable()
  if(!trimmed){closeList();closeQuote();continue}
  if(trimmed.startsWith('>')){closeList();if(!inQuote){out+='<blockquote>';inQuote=true}out+=`<p>${inlineMd(trimmed.replace(/^>\s?/,''))}</p>`;continue}else closeQuote()
  const h=trimmed.match(/^(#{1,4})\s+(.*)$/);if(h){closeList();const n=h[1].length;out+=`<h${n}>${inlineMd(h[2])}</h${n}>`;continue}
  if(/^---+$/.test(trimmed)){closeList();out+='<hr>';continue}
  const ul=trimmed.match(/^[-*]\s+(.*)$/);const ol=trimmed.match(/^\d+\.\s+(.*)$/)
  if(ul||ol){const typ=ul?'ul':'ol';if(!inList||listType!==typ){closeList();listType=typ;out+=`<${typ}>`;inList=true}out+=`<li>${inlineMd((ul||ol)![1])}</li>`;continue}
  closeList(); if(trimmed.startsWith('>'))continue;out+=`<p>${inlineMd(trimmed)}</p>`
 }
 closeList();closeTable();closeQuote();return out
}
const rulesHtml = computed(()=>markdownToHtml(rules))
</script>

<template>
<QliphothShell ref="qliphothRef" v-model:person-view="view" @create-character="startCreator">
<template #person="{character:qPerson,stats:qComputed,editProfile:qEditProfile,editGear,setTab}">
<div class="q-person-slot">
<div class="app-shell" :class="{light:!dark}">
 <header class="topbar"><div class="brand"><div class="brand-mark">殼</div><div><strong>殼・角色工坊</strong><small>自建桌專用 · Character Creator</small></div></div><nav class="main-nav"><button :class="{active:view==='creator'}" @click="startCreator">創角流程</button><button :class="{active:view==='sheet'}" @click="view='sheet'">角色卡</button><button :class="{active:view==='rules'}" @click="view='rules'"><BookOpen :size="15"/> 完整規則</button></nav><button class="icon-btn" @click="dark=!dark"><Sun v-if="dark"/><Moon v-else/></button></header>
 <section class="character-banner">
  <div class="banner-seal" aria-hidden="true"><span>殼</span><i>✦</i></div>
  <div class="banner-copy"><span class="banner-kicker">冒險者角色簿　／　 CHARACTER RECORD</span><h2>{{name}}</h2><p>Lv. 1 <b>{{origin}}</b><span>｜</span>{{domain}} 領域{{ability ? ` · ${ability}` : ''}}</p></div>
  <div class="banner-art" aria-hidden="true"><div class="rune rune-one">✧</div><div class="rune rune-two">ᛟ</div><div class="rune rune-three">✦</div><div class="banner-orbit"></div><div class="banner-orbit orbit-inner"></div></div>
  <div class="banner-edition">QLIPHOTH <span>／　新角色</span></div>
 </section>
 <main class="content">
  <template v-if="view==='creator'">
   <div class="page-heading"><div><div class="eyebrow">CHARACTER CREATION · LEVEL 1</div><h1>創造你的角色</h1><p>依照《殼》完整創角附件，循序完成七個步驟。</p></div><div class="progress-count">{{step+1}} <span>/ 7</span></div></div>
   <div class="stepper"><button v-for="(label,i) in tabs" :key="label" :class="{active:step===i,done:step>i}" @click="step = i as Step"><span>{{step>i?'✓':i+1}}</span>{{label}}</button></div>
   <section class="panel step-panel">
    <template v-if="step===0"><div class="panel-title"><div><h2>第一步・選擇出身</h2><p>純血出身取得本族 2 條特徵；混血從雙親合計 4 條中任選 2 條。</p></div></div><div class="choice-grid">
     <button v-for="o in [...origins,'混血者']" :key="o" class="choice-card" :class="{selected:origin===o|| (o==='混血者'&&origin==='混血者')}" @click="origin=o"><b>{{o}}</b><small>{{o==='塵民'?'塑造之民 · 守獄者':o==='荒民'?'自然之民 · 獄外者':o==='契民'?'原罪之民 · 知情者':'雜亂之民 · 無籍者'}}</small></button></div>
     <div v-if="origin==='混血者'" class="sub-panel"><label>雙親一<select v-model="parentA" @change="mixedTraits=[]"><option v-for="o in origins" :key="o" :disabled="o===parentB">{{o}}</option></select></label><label>雙親二<select v-model="parentB" @change="mixedTraits=[]"><option v-for="o in origins" :key="o" :disabled="o===parentA">{{o}}</option></select></label><p>雙親不可相同。從雙親合計的四項特徵中任選兩項（{{mixedTraits.length}} / 2）。</p><div class="trait-options"><button v-for="t in mixedTraitOptions" :key="t.id" :class="{selected:mixedTraits.includes(t.id)}" @click="toggleMixedTrait(t.id)"><b>{{t.label}}</b><small>{{t.detail}}</small></button></div></div><div v-else class="pure-traits"><div class="origin-detail" v-html="markdownToHtml(originNarrative)"/><div class="trait-options"><button v-for="t in traitsFor(origin)" :key="t.label" type="button" class="trait-option selected" aria-pressed="true"><b>{{t.label}}</b><small>{{t.detail}}</small></button></div></div><div class="notice">火花是困在物質裡的一點神性殘光。出身特徵寫在能力頁的「出身」段，一輩子不變。</div>
    </template>
    <template v-else-if="step===1"><div class="panel-title"><div><h2>第二步・選擇領域</h2><p>第 1 級有 1 點專精點，選一個領域點到 I。相關檢定額外 +1；施法檢定不加。</p></div></div><div class="domain-grid"><button v-for="d in domains" :key="d" :class="{selected:domain===d}" @click="domain=d;ability=''"><b>{{d}}</b><small>{{d==='陰影'?'隱匿、伏擊、情報戰':d==='守護'?'掩護、承傷、撐住戰線':d==='援助'?'急救、狀態處理、士氣':d==='求生'?'追蹤、耐候、補給':d==='煉金'?'藥劑、煙霧、毒素':d==='裝置'?'陷阱、機關、警報':d==='表演'?'聲音、節奏、情緒操控':d==='馴獸'?'動物、坐騎、協同行動':d==='兵械'?'近戰武器技巧、破防':d==='肉搏'?'近身纏鬥、摔投、壓制':d==='射擊'?'瞄準、彈道、遠程壓制':d==='奧術'?'元素法術、傳送、符印':d==='原始'?'藤蔓、孢子、天候':d==='圖騰'?'獸靈、亡魂、祭儀':'發條、維修、戰場工事'}}</small></button></div><div class="notice">深淵是第十六個領域，只能在遊戲裡吞下殼的碎片取得，創角選不到。</div></template>
    <template v-else-if="step===2"><div class="panel-title"><div><h2>第三步・學習第一招</h2><p>第 1 級能力容量為 1，只能學一招費用 1 的能力。武器自帶招式不佔容量。</p></div><span class="capacity">容量 {{abilityCapacity}} / 1</span></div><div class="ability-list"><button v-for="a in abilities" :key="a.name" class="ability-option" :class="{selected:ability===a.name}" @click="ability=a.name"><div class="ability-head"><b>{{a.name}}</b><span>費用 {{a.cost}} · {{a.resource}} · {{a.cooldown}}</span></div><p>{{a.effect}}</p><small>適用：{{a.equipment||'無特殊裝備要求'}}</small></button></div><p v-if="!abilities.length" class="muted">這個領域沒有讀取到能力資料，請至完整規則手冊查看。</p></template>
    <template v-else-if="step===3"><div class="panel-title"><div><h2>第四步・擲出你的屬性</h2><p>每項擲 D6 與 D4，取大減小；依序填入五項屬性，不配點、不換位置。</p></div><button class="outline-btn" @click="rollAll"><Dice5/> 全部擲骰</button></div><div class="stat-roll-grid"><div v-for="stat in Object.keys(stats)" :key="stat" class="roll-card"><span>{{stat}}</span><strong>{{stats[stat]===null?'—':signed(stats[stat]!)}}</strong><small v-if="rollHistory[stat]">D6 {{rollHistory[stat]![0]}} − D4 {{rollHistory[stat]![1]}} → {{stats[stat]}}</small><small v-else>尚未擲骰</small><div class="roll-actions"><button @click="rollStat(stat)"><Dice5 :size="14"/> 擲骰</button><button v-if="origin==='塵民'&&stats[stat]===0&&!rerolled" @click="rerollZero(stat)">重擲 +0</button></div></div></div><div class="notice">塵民〈準繩〉：擲出 +0 的那一項可重擲一次，整張角色卡只有一次，採第二次結果。+0 也是有效屬性。</div></template>
    <template v-else-if="step===4"><div class="panel-title"><div><h2>第五步・領取起始裝備</h2><p>選一套起始套裝、一種工具包，另有零用 10 銀。先看力量是否足以使用。</p></div></div><div class="form-grid"><label>起始套裝<select v-model="kit"><option v-for="k in kits" :key="k">{{k}}</option></select></label><label>工具包<select v-model="toolKit"><option v-for="k in toolkits" :key="k">{{k}}</option></select></label></div><div class="equipment-summary"><div><Backpack/><b>{{kit}}</b><small>打和穿：主武器、服裝／防具及雜項</small></div><div><Sparkles/><b>{{toolKit}}</b><small>戰鬥外用途工具組合</small></div></div><label class="money-field">零用銀幣 <input type="number" min="0" v-model.number="silver"/> 銀</label><div class="notice">套裝與工具包內每件物品都要分開記錄。背包容量：微小 8、小件 4、中件 2、大件 1；穿戴與手持中的裝備不佔格。各套裝明細請見完整規則。</div></template>
    <template v-else-if="step===5"><div class="panel-title"><div><h2>第六步・計算角色數值</h2><p>依照屬性與裝備自動計算；屬性尚未擲骰的欄位暫以 +0 計。</p></div></div><div class="calculated-grid"><div><span>生命值 HP</span><b><Heart/> {{hp}}</b><small>6 + 體魄 × 4</small></div><div><span>防禦</span><b><Shield/> {{defense}}</b><small>{{armor.name}}</small></div><div><span>護甲</span><b>{{armor.arm}}</b><small>物理傷害減免</small></div><div><span>格擋</span><b>{{shield.block}}</b><small>{{shield.name}}；花 R 使用</small></div><div><span>行動點 AP</span><b>3</b><small>每回合</small></div><div><span>移動點 SP</span><b>{{sp}}</b><small>基礎 4；力量不足扣減</small></div><div><span>反應 R</span><b>1</b><small>每輪</small></div><div><span>武器</span><b>{{weapon}}</b><small>力量 +{{strength}}</small></div></div><div class="notice"><b>裝備需求提醒：</b>力量 {{strength}}；{{armor.name}}需求 +{{armor.req}}，{{shield.name}}需求 +{{shield.req}}。{{strength<armor.req?'防具力量不足，SP −1。':''}}{{strength<shield.req?'盾牌力量不足，SP −1。':''}}{{armorPenalty?'穿甲會有施法劣勢。':''}}{{stealthPenalty?'中型防具另有潛行劣勢。':''}}武器力量不足時，該武器攻擊檢定劣勢。計算公式詳見規則手冊。</div><div class="stat-mini"><span v-for="(v,k) in stats" :key="k">{{k}} {{signed(v??0)}}</span></div></template>
    <template v-else><div class="panel-title"><div><h2>第七步・收尾，上路</h2><p>取個名字。身份與背景選填；可以擲 D12 決定上路理由。</p></div></div><label class="wide-field">角色名稱<input v-model="name" placeholder="替角色取個名字"/></label><div class="reason-box"><button class="outline-btn" @click="randomReason"><Dice5/> 擲 D12 上路理由</button><div v-if="reasonRoll" class="reason-result"><b>{{reasonRoll}} · {{reasons[reasonRoll-1]}}</b><p>{{identity}}</p></div></div><label class="wide-field">身份（選填）<input v-model="identity" placeholder="例如：傭兵、抄寫員、流民……"/></label><label class="wide-field">背景第一句：你為什麼上路？<textarea v-model="background" rows="3" placeholder="寫一句讓 GM 一眼看出鉤子在哪的話……"/></label><div class="notice">上路理由只有敘事用途，不提供任何數值加成。寫完和 GM 對一下：這件事在第一場會不會被碰到。</div></template>
   </section>
   <div class="wizard-footer"><button class="outline-btn" :disabled="step===0" @click="prev"><ChevronLeft/> 上一步</button><span>第 {{step+1}} 步，共 7 步</span><button class="primary-btn" @click="next">{{step===6?'完成創角，查看角色卡':'下一步'}} <ChevronRight/></button></div>
  </template>
  <template v-else-if="view==='sheet'">
   <div class="character-sheet-grid">
    <div class="character-sheet-column">
     <section class="q-card"><div class="q-card-head"><h2><UserRound/>人物資料</h2><button class="q-icon-button" aria-label="編輯人物資料" @click="qEditProfile"><Pencil/></button></div>
      <div class="q-row"><b>玩家名稱</b><span>{{qPerson.player||'—'}}</span></div><div class="q-row"><b>角色名稱</b><span>{{qPerson.name||'未命名角色'}}</span></div><div class="q-row"><b>出身</b><span>{{qPerson.origin||'—'}}</span></div><div class="q-row"><b>身分</b><span>{{qPerson.role||'—'}}</span></div><div class="q-row"><b>組織</b><span>{{qPerson.org||'—'}}</span></div><div class="q-row"><b>信仰</b><span>{{qPerson.faith||'—'}}</span></div><p class="character-sheet-bio">{{qPerson.bio||'尚未填寫角色背景。'}}</p>
     </section>
     <section class="q-card"><div class="q-card-head"><h2><Star/>專精領域</h2></div><div v-for="(value,key) in qPerson.stars" :key="key" class="q-row"><b>{{key}}</b><span class="q-stars">{{'◆'.repeat(Number(value))}}{{'◇'.repeat(Math.max(0,4-Number(value)))}}</span></div><p v-if="!Object.keys(qPerson.stars).length" class="q-muted">尚未投入專精點。</p></section>
     <section class="q-card"><div class="q-card-head"><h2><HeartPulse/>戰鬥數值</h2></div><div class="character-vitals"><div><span>生命值 HP</span><b>{{qPerson.hp}}<small> / {{qComputed.hp}}</small></b></div><div><span>防禦</span><b>{{qComputed.ac}}</b></div><div><span>護甲</span><b>{{qComputed.ar}}</b></div><div><span>格擋</span><b>{{qComputed.block}}</b></div></div></section>
     <section class="q-card"><div class="q-card-head"><h2><ShieldHalf/>五項屬性</h2><span>能力加值</span></div><div class="character-attributes"><div v-for="(value,index) in qPerson.stat" :key="index"><span>{{['力量','敏銳','體魄','智力','精神'][index]}}</span><b>{{signed(value)}}</b></div></div></section>
    </div>
    <div class="character-sheet-column">
     <section class="q-card"><div class="q-card-head"><h2><Feather/>出身特徵</h2></div><div v-for="trait in traitsForCharacter(qPerson)" :key="trait.label" class="character-trait"><b>{{trait.label}}</b><p v-if="trait.detail">{{trait.detail}}</p></div><p v-if="!qPerson.traits?.length" class="q-muted">尚未設定出身特徵。</p></section>
     <section class="q-card"><div class="q-card-head"><h2><Shield/>已裝備</h2><button class="q-link" @click="setTab(4)">管理　›</button></div><div v-for="(gear,index) in qPerson.gear" :key="`${gear.n}-${index}`" class="character-equipped"><span class="character-equipped-icon"><Shield/></span><div><b>{{gear.n}}</b><small>{{[gear.slot,gear.cat,gear.size,gear.q,gear.note].filter(Boolean).join(' · ')}}</small></div><button class="character-edit" :aria-label="`編輯${gear.n}`" @click="editGear(index)"><Pencil/></button></div><p v-if="!qPerson.gear.length" class="q-muted">目前沒有裝備。</p></section>
     <section class="q-card"><div class="q-card-head"><h2><Sparkles/>能力與通貨</h2></div><div class="q-row"><b>已學能力</b><span>{{qPerson.skills.map((x:any)=>x.n).join('、')||'—'}}</span></div><div class="q-row"><b>通貨</b><span>{{qPerson.money[0]}} 金 · {{qPerson.money[1]}} 銀 · {{qPerson.money[2]}} 銅</span></div></section>
    </div>
   </div>
  </template>
  <template v-else><div class="page-heading"><div><div class="eyebrow">REFERENCE · COMPLETE RULEBOOK</div><h1>《殼》完整創角附件</h1><p>依照你提供的文件整理呈現，包含創角七步、出身、領域能力、裝備、計算、瀕死與 GM 提示。</p></div><button class="outline-btn" @click="view='creator'">返回創角</button></div><article class="rules-content" v-html="rulesHtml"></article></template>
  <footer>《殼》自建桌角色工坊 · 規則內容依據使用者提供的完整創角附件</footer>
 </main>
</div>
</div>
</template>
</QliphothShell>
</template>
