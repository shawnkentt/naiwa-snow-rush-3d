'use strict';
const zones=['晴雪山麓','蓝冰湖','雪松峡谷','晚霞小镇','极光山口','白风暴'];
const pets={dog:'奶狗',egg:'奶蛋',cat:'奶猫',bunny:'奶兔',hen:'奶鸡',mouse:'奶鼠',bean:'奶豆',fish:'奶鱼',puff:'奶屁'};
const DOG_INTERVAL=60;
const skills=['每 60 秒增加 20% 笑气','能挡两次撞击','吸附邻道奶币','空中再跳一次','按住上滑或跳跃键滑翔','奶币翻倍','缩小身体和碰撞范围','冰面提速，换道更稳','上场时笑气 +20%'];
const hazards={mini:'小 GG Bond',giant:'巨型雪球',rear:'失控车',jump:'木栏',duck:'横杆',man:'雪人',dudu:'肥嘟嘟',deer:'驯鹿',car:'雪地车',ball:'滚雪球',cable:'低空缆车',pine:'倒松',hole:'碎冰',pit:'断崖'};
const vault=new Set(['jump','pine','hole','pit']),moving=new Set(['deer','car','cable','dudu']);
const riding=k=>g.rides.includes(k);
const pick=a=>a[Math.floor(randomTrack()*a.length)];
function shuffle(list){let out=[];while(list.length)out.push(...list.splice(Math.floor(randomTrack()*list.length),1));return out}
function expedition(){
 return {seed:0,stage:0,petBag:[],dogAt:0,eggHp:0,usedHop:false,hopBase:0,iceVel:0,
  fusion:'',fuseTime:0,zoom:0,combo:0,maxCombo:0,perfects:0,points:0,mult:1,
  peril:false,scream:0,beat:0,closeCalls:0,lost:[],lastHit:'',lastHitT:-10,reason:'',rearAt:1100,duduVoice:-30,dodges:0,
  medals:[],banked:0,lastFrame:-1,duckAt:-2,jumpAt:-2,moveAt:-2,fromLane:0}
}
function zoneAt(d){
 if(courseIndex>=0)return courseIndex;
 const n=Math.floor(d/500);
 return n<6?n:Math.floor(Math.abs(Math.sin(n*43.771+g.seed)*4731)%6)
}
function newPet(){
 if(!g.petBag.length)g.petBag=shuffle([shuffle(['dog','hen','egg']),shuffle(['cat','mouse','bean']),shuffle(['puff','bunny','fish'])]).flat();
 let j=g.petBag.findIndex(k=>!riding(k));return g.petBag.splice(Math.max(0,j),1)[0]
}
function hazardType(z,i,type,weave){
 if(z<340||type==='ramp')return type;
 if(!weave&&z>=g.rearAt){
   g.rearAt=z+(g.tuning.slalom?230:320)+randomTrack()*100;
   return 'rear'
 }
 if(z>=g.duduAt){
   const spacing=g.tuning.slalom?(z>1600?110:175):(z>2000?145:235);
   g.duduAt=z+spacing+randomTrack()*95;return 'dudu'
 }
 if(weave)return pick(['deer','car','ball']);
 const pool=[['deer','ball'],['hole','hole','pit','deer'],['pine','pine','ball','deer'],['car','car','cable','pit'],['cable','pit','deer','ball'],['ball','pit','hole','pine']][zoneAt(z)];
 return i%3===1||randomTrack()<Math.min(.54,z/4400)?pick(z>1700?[...pool,'cable','ball','pine','car','deer','pit','hole']:pool):type
}
function specialRow(k,z,v,route){
 let safe=route??pick([-1,0,1]),blocked=[-1,0,1].filter(n=>n!==safe);
 const put=(type,lane,extra={})=>g.items.push({k:type,z,x:lane,...extra});
 if(moving.has(k)){
   let to=pick(blocked),from=to===0?pick([-1,1]):0;
   const other=blocked.find(n=>n!==to);
   if(from===other||g.tuning.slalom&&safe!==0)from=safe;
   // Start outside the lanes so a lock on the original lane still travels.
   if(k==='dudu')from=g.dir===0?(from<0?-1.94:1.94):-1.94*g.dir;
   put(k,to,{from,to,x:from});
   if(route!==undefined)put(pick(['man','ball']),other);
   else if(z>(g.tuning.slalom?500:1000))put(pick(['man','jump','duck','ball']),other);
 }else{
   if(k==='pit')safe=pick([-1,1]);
   for(let l of [-1,0,1])if(l!==safe)put(k,l);
   if(k==='pit'&&z>1200){
     const next=-safe;
     for(let l of [-1,0,1])if(l!==next)put('pit',l,{z:z+v*.84});
     trail(z-9,safe,3);trail(z+v*.63,next,3);return next
   }
 }
 const first=g.items.length;trail(z-9,safe,4);
 if(moving.has(k))for(let j=first;j<g.items.length;j++)g.items[j].guide=z;
 return safe
}
// Mark the destination first. The crossing is finished before the board enters the collision slab.
function moveObjects(){
 for(const o of g.items){
   if(o.gone)continue;
   if(o.k==='rear'){
     const eta=(o.z-g.d)/courseSpeed(o.z);
     if(!o.locked&&eta<=1.28){
       o.quote=Math.floor(Math.random()*carLines.length);
       o.x=g.dir;o.locked=true;
       for(const delay of [0,.23])for(const hz of [335,422])tone(hz,hz*.96,.20,.062,'square',delay)
     }
     continue
   }
   if(o.to===undefined)continue;
   const left=(o.z-g.d)/courseSpeed(o.z);
   if(!o.locked&&left<=1.48){
     o.locked=true;
     const target=g.dir;
     const blocked=g.items.some(b=>b!==o&&!b.follow&&b.z===o.z&&OBSTACLES.has(b.k)&&b.x===target);
     // Keep the second blocker fixed. Redirect only into an available lane.
     if(o.k==='dudu'&&target!==o.to){
       const exit=o.to;
       for(const b of g.items){
         if(b!==o&&b.z===o.z&&b.x===target&&OBSTACLES.has(b.k))b.x=exit;
         if(b.guide===o.z&&b.x===target)b.x=exit
       }
       o.to=target
     }else if(!blocked&&target!==o.to){
       const exit=o.to;o.to=target;
       for(const coin of g.items)if(coin.guide===o.z||coin.follow&&coin.z===o.z&&coin.x===target)coin.x=exit
     }
   }
   const f=clamp((1.48-left)/1.12);
   o.x=o.from+(o.to-o.from)*f*f*(3-2*f);
   if(o.k==='dudu'&&!o.called&&left<2.25){
     o.called=true;
     if(g.t-g.duduVoice>13){say('dudu');g.duduVoice=g.t}
   }
 }
}
function pressure(){
 if(g.gap<5)g.peril=true;
 if(g.peril&&g.gap>=10){
   g.peril=false;g.closeCalls++;const bonus=score(500);earn('escape');announce('绝境反击  +'+bonus,1.1);chime()
 }
 if(g.gap<1&&g.t>=g.scream){g.scream=g.t+6;laugh('air',true);tone(530,1600,.38,.13,'triangle')}
 if(g.gap>=30||g.t<g.beat)return;
 const critical=g.gap<5;
 g.beat=g.t+(critical?.30:g.gap<15?.58:.9);
 tone(critical?110:78,36,.28,critical?.22:.14,'sine');
 if(g.gap<15)tone(96,43,.16,.10,'sine',.14);
 if(critical)tone([220,330,440,330][Math.floor(g.t*3)%4],132,.23,.055,'triangle')
}
function fuse(){
 if(g.fuseTime)return;
 const trio=(...keys)=>keys.every(riding);
 let name=trio('puff','bunny')?'洲际弹道奶蛙':trio('dog','hen','egg')?'奶家战机':trio('cat','mouse','bean')?'超级吸金':g.rides.length===3?'奶家集结 · 笑气 +20%':'';
 if(!name)return;
 g.fusion=name;g.fuseTime=5;g.zoom=.75;score(600);
 if(name==='超级吸金')g.magnet=8;
 else if(name==='奶家战机'||name==='洲际弹道奶蛙')activate('fly');
 else addJoy(g.charge/5);
 earn('form');chime();burst(35,'gold',.6);announce(name+'！',1.5)
}
let holding=false;
function tickExtras(dt){
 let stage=zoneAt(g.d);
 if(g.stage!==stage){g.stage=stage;announce(zones[stage],1.15)}
 if(g.d>=3000)earn('tour');
 for(const k of ['fuseTime','zoom'])g[k]=Math.max(0,g[k]-dt);
 if(riding('dog')&&g.t>=g.dogAt&&!g.fly){
   g.dogAt=g.t+DOG_INTERVAL;announce('奶狗助笑 +20%',.75);addJoy(g.charge/5);burst(16,'gold')
 }
 if(stage===1&&!riding('fish')&&!g.fly&&!g.air){
   g.iceVel+=((g.dir-g.pos)*235-24*g.iceVel)*dt;
   g.pos=clamp(g.pos+clamp(g.iceVel,-6.3,6.3)*dt,-1,1)
 }else{
   g.iceVel=0;g.pos+=clamp(g.dir-g.pos,-dt*6.65,dt*6.65)
 }
 const wind=climate(g);
 if(wind.gain&&wind.type===3&&!g.fly)g.pos=clamp(g.pos+(g.seed%2?1:-1)*dt*wind.gain*2.5,-1,1);
 moveObjects()
}
function passed(o){
 if(o.struck!==undefined||g.fly||g.shield||g.immune||g.flip)return;
 const x=o.to??o.x,dist=Math.abs(x-g.pos);
 if(o.k==='dudu'&&dist>.55){g.dodges++;earn('dodge')}
 const late=dist<.51&&(vault.has(o.k)?g.t-g.jumpAt<.34:(o.k==='duck'||o.k==='cable')&&g.t-g.duckAt<.30);
 const skim=Math.abs(x-g.fromLane)<.5&&g.t-g.moveAt<.28&&dist>.5;
 if((!late&&!skim)||o.z===g.scoredRow)return;
 g.scoredRow=o.z;g.combo++;g.maxCombo=Math.max(g.maxCombo,g.combo);g.perfects++;
 score(100*g.mult);escapeBy(2.5);burst(10,'gold',.48);tone(780,1520,.24);
 if(g.combo===10)earn('perfect');
 addJoy(5);
 if(g.combo%50===0){
   addJoy(g.charge);announce(g.combo+' 次连续完美闪避 · 笑气已满',1.15)
 }else announce('完美 ×'+g.combo,.55)
}
