'use strict';
const wardrobe={
 plain:['原味奶蛙',0,'#ed122e','#fff'],cool:['墨镜奶蛙',45,'#182c59','#32e6ff'],noel:['圣诞奶蛙',95,'#108655','#ff5353'],
 pink:['蜜桃奶蛙',135,'#f5629a','#ffbadd'],space:['太空奶蛙',190,'#2668ce','#89ffff'],race:['奶察',240,'#234273','#9bc7ff'],sigma:['西格玛奶蛙',300,'#8c4015','#ffd537']
};
const trophies={flip:'完成双翻',dodge:'躲过肥嘟嘟',escape:'领先不足 5 米后重新拉开到 10 米',form:'完成合体',perfect:'连续 10 次完美闪避',tour:'滑过 3000 米'};
let wallet=Number(get('wallet',0)),owned=new Set(get('owned','plain').split(',')),outfit=get('wear','plain'),badges=new Set(get('badges','').split(',').filter(Boolean));
if(!Object.hasOwn(wardrobe,outfit)||!owned.has(outfit))outfit='plain';
function refreshAccount(){
 const balance=Number(get('wallet',wallet));
 if(Number.isSafeInteger(balance)&&balance>=0)wallet=balance;
 for(const id of get('owned','').split(','))if(Object.hasOwn(wardrobe,id))owned.add(id);
 for(const id of get('badges','').split(','))if(Object.hasOwn(trophies,id))badges.add(id)
}
function earn(k){
 refreshAccount();
 if(badges.has(k))return;
 badges.add(k);g.medals.push(trophies[k]);save('badges',[...badges].join(','))
}
const REVIVE_COST=300;
function settle(){
 refreshAccount();
 // Only bank the coins earned since the previous finish of this run.
 wallet+=g.coins-g.banked;g.banked=g.coins;save('wallet',wallet)
}
$('revive').onclick=()=>{
 if(mode!=='end'||g.finalized)return;
 refreshAccount();
 if(wallet<REVIVE_COST){refreshFunds();return}
 g.revived=true;g.recordUntil=0;g.recorded=true;
 mode='play';wallet-=REVIVE_COST;save('wallet',wallet);
 stopVoice();holding=false;touch=null;
 if(g.chasing){g.gap=g.shownGap=30;g.peril=false}
 else g.lives=1;
 Object.assign(g,{shield:2,reviveUntil:g.t+2,immune:0,shake:0,air:0,fly:0,alt:0,duck:0,flip:false,turnAt:null,
   fuseTime:0,zoom:0,buffer:0,usedHop:false,iceVel:0,pos:g.dir,
   lastHit:'',lastHitT:-10,reason:'',combo:0,mult:1,fx:[],tracks:[],lastFrame:-1});
 historyFrames=[];resume();chime();announce('复活成功 · 保护 2 秒',1.3);
 capture(true);hud();render(g)
};
function wardrobeUI(){
 refreshAccount();
 label('balance',wallet);
 const list=$('closet');list.innerHTML='';
 for(const [key,[name,price,color]] of Object.entries(wardrobe)){
   const b=document.createElement('button'),have=owned.has(key);
   b.innerHTML='<canvas width="160" height="130"></canvas><strong>'+translate(name)+'</strong><small>'+translate(key===outfit?'已穿戴':have?'穿戴':price+' 奶币')+'</small>';
   const c=b.querySelector('canvas').getContext('2d');
   c.translate(80,118);c.scale(.53,.53);
   c.fillStyle=color;c.beginPath();c.roundRect(-116,-16,232,20,10);c.fill();
   dress(c,key,frames[1],0,-12,173,177,false,false);
   b.setAttribute('aria-pressed',String(outfit===key));b.disabled=!have&&wallet<price;
   b.onclick=()=>{
     refreshAccount();
     if(!owned.has(key)){
       if(wallet<price){wardrobeUI();return}
       wallet-=price;owned.add(key);save('owned',[...owned].join(','));save('wallet',wallet)
     }
     outfit=key;save('wear',key);unlock();tone(610,1120,.28);wardrobeUI()
   };
   list.append(b)
 }
 $('badges').innerHTML=Object.entries(trophies).map(([key,name])=>'<span class="'+(badges.has(key)?'got':'')+'">'+(badges.has(key)?'★ ':'☆ ')+translate(name)+'</span>').join('');
}
$('boutique').onclick=()=>{
 mode='store';show('modal',true);for(const id of ['result','how','prefs'])show(id,false);show('store',true);wardrobeUI();
 Promise.allSettled([familyReady,ready,officerReady]).then(()=>{if(mode==='store')wardrobeUI()})
};
$('shopClose').onclick=home;
function renderRoster(){ $('roster').innerHTML=Object.values(pets).map((s,i)=>'<div><b>'+translate(s)+'</b>'+translate(skills[i])+'</div>').join('') }
let historyFrames=[],elapsed=0,slow=false;
function capture(force){
 if(!force&&g.t-g.lastFrame<1/25)return;
 g.lastFrame=g.t;
 const frame={...g,rides:g.rides.slice(),tracks:g.tracks.slice()};
 for(let field of ['items','dropped','fx','pulls'])frame[field]=g[field].map(item=>({...item}));
 historyFrames.push(frame);
 while(historyFrames.length>1&&g.t-historyFrames[0].t>5)historyFrames.shift()
}
function report(ended){
 show('recap',ended);show('watch',ended);show('secondLife',ended);
 if(!ended)return;
 settle();
 if(!g.revived&&wallet<REVIVE_COST)recordScore();
 refreshFunds();
 const joke=g.reason.includes('肥嘟嘟')?'“我的胆子还是太大了。”':g.reason.includes('雪崩')?'“说好的粉雪，怎么是整座山？”':g.reason.includes('木栏')?'“腿短也算事故原因吗？”':'“刚才那段，能剪掉吗？”';
 label('recap',(g.reason||'失去平衡')+'  ·  '+Math.round(g.speed*3.6)+' km/h\n'+g.points+' 分  ·  最长完美连击 '+g.maxCombo+'  ·  甩掉肥嘟嘟 '+g.dodges+' 次\n离队伙伴  '+(g.lost.join('、')||'无')+(g.medals.length?'\n新成就  '+g.medals.join('、'):'')+'\n'+joke);
 label('watch','▶  慢镜重播 · 最后 '+Math.round(historyFrames.at(-1).t-historyFrames[0].t)+' 秒')
}
let replayZoom=0,punchline=false;
function stopReplay(){
 replayZoom=0;
 mode='end';show('cinema',false);show('modal',true);show('stop',true);render(g);hud()
}
function playFrame(dt){
 const start=historyFrames[0].t,duration=historyFrames.at(-1).t-start;
 elapsed+=dt*(slow||duration-elapsed<.54?.25:1);
 replayZoom=.52*clamp(1-(duration-elapsed)/.67);
 if(duration-elapsed<=.05&&!punchline){
   punchline=true;tone(440,68,.32,.23,'sawtooth');tone(128,670,.27,.22,'triangle',.27);tone(610,135,.36,.16,'square',.5)
 }
 if(elapsed>duration+.36){stopReplay();return}
 let live=g;
 try{
   g=historyFrames.find(f=>f.t>=start+elapsed)||historyFrames.at(-1);
   render(g);hud();$('timeline').value=Math.min(1,elapsed/Math.max(.001,duration))
 }finally{g=live}
}
$('watch').onclick=()=>{
 stopVoice();mode='replay';elapsed=0;punchline=false;show('modal',false);show('stop',false);show('cinema',true);playFrame(0)
};
$('quarter').onclick=()=>{slow=!slow;label('quarter',slow?'0.25×':'1×');$('quarter').setAttribute('aria-pressed',String(slow))};
$('done').onclick=stopReplay;
$('timeline').oninput=()=>{elapsed=Number($('timeline').value)*(historyFrames.at(-1).t-historyFrames[0].t);playFrame(0)};


function refreshFunds(){
 $('revive').disabled=wallet<REVIVE_COST;
 label('funds','余额 '+wallet+' 奶币 · '+(wallet<REVIVE_COST?'还差 '+(REVIVE_COST-wallet)+' 枚':g.chasing?'恢复 30 米领先':'恢复 1 颗心')+(g.revived?' · 已复活，本局不计纪录':' · 复活后整局不计纪录'));
}
addEventListener('storage',e=>{
 if(e.key==='nw.'+recordKey()){
   best=Number(get(recordKey(),0));label('best',best);label('top',best)
 }
 if(!['nw.wallet','nw.owned','nw.badges'].includes(e.key))return;
 refreshAccount();
 if(mode==='store')wardrobeUI();
 if((mode==='end'||mode==='replay')&&!g.finalized)refreshFunds()
});
