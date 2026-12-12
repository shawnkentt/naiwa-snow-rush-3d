'use strict';
const get=(k,d)=>{try{return localStorage.getItem('nw.'+k)??d}catch{return d}},save=(k,v)=>{try{localStorage.setItem('nw.'+k,v)}catch{}};
let mode='home',g,best=Number(get('best',0)),muted=get('muted','0')==='1',ac,output,voice,lastVoice=-5;
let chaseMode=get("mode","avalanche")==="avalanche";
const levels={
 easy:{title:'轻松',speed:.90,interval:1.37,first:100,spacing:175,lateGain:.14,desc:'起步稍慢，留出换道时间。坐骑和道具至少间隔 175 米。'},
 normal:{title:'标准',speed:1.10,interval:1.14,first:135,spacing:235,lateGain:.22,desc:'后半程连续换道、跳跃和下蹲。坐骑和道具至少间隔 235 米。'},
 hard:{title:'极限',startKmh:170,speed:1.46,interval:.82,first:200,spacing:360,lateGain:.30,
   lead:32,charge:180,firstRival:450,rampEvery:10,buildUp:400,slalom:true,
   desc:'170 km/h 起步，全程加速。180 点笑气可释放冲击波，坐骑和道具至少间隔 360 米。'}
};
const tracks=['free','slope','lake','forest','town','aurora','storm'];
let courseIndex=Math.max(0,tracks.indexOf(get('course','free')))-1;
const courseId=()=>tracks[courseIndex+1];
let difficulty=get('level','normal');
if(!Object.hasOwn(levels,difficulty))difficulty='normal';
const recordKey=()=> 'ranked.'+(courseIndex>=0?courseId()+'.':'')+(chaseMode?'chaseBest':'best')+(difficulty==='normal'?'':'.'+difficulty);
function selectLevel(level){
 difficulty=level;save('level',level);
 for(let key of Object.keys(levels))$(key).setAttribute('aria-pressed',String(key===level));
 selectMode(chaseMode)
}
function selectMode(chase){
 chaseMode=chase;
 save('mode',chase?'avalanche':'classic');
 best=Number(get(recordKey(),0));label('badge',levels[difficulty].title);
 $('best').textContent=best;
 $('classic').setAttribute('aria-pressed',String(!chase));
 $('avalanche').setAttribute('aria-pressed',String(chase))
}
$('classic').onclick=()=>selectMode(false);
$('avalanche').onclick=()=>selectMode(true);
selectLevel(difficulty);
const clips={},audioData={},decoded={};
let wind,filter;
function initWind(){
 let b=ac.createBuffer(1,ac.sampleRate*3,ac.sampleRate),data=b.getChannelData(0);
 for(let j=0;j<data.length;j++)data[j]=Math.random()*2-1;
 let src=ac.createBufferSource();src.buffer=b;src.loop=true;
 filter=ac.createBiquadFilter();filter.type='lowpass';filter.frequency.value=400;
 wind=ac.createGain();wind.gain.value=0;
 src.connect(filter).connect(wind).connect(output);src.start()
}
function breeze(){
 if(!wind)return;
 const active=mode==='play',near=active&&g.chasing?1-g.gap/50:0;
 let rate=active?g.speed/25:0;
 wind.gain.setTargetAtTime(active?.14*rate+.35*near:0,ac.currentTime,.07);
 filter.frequency.setTargetAtTime(active?170+rate*440+(g.air||g.fly?490:0):120,ac.currentTime,.11);
}
for(let name of ['jump','duck','air','gaga','gajiao','dudu','niulai']){
 audioData[name]=fetch(name+'.wav').then(x=>x.arrayBuffer());
}
audioData.theme=fetch('strong.mp3').then(x=>x.arrayBuffer());
audioData.background=fetch('bgm.mp3?v=1222k').then(x=>x.arrayBuffer()).catch(()=>null);
let backgroundSource,backgroundGain,backgroundLevel=-1;
function syncBackground(){
 if(!ac||!clips.background)return;
 const audible=!muted&&!document.hidden&&(mode==='home'||mode==='play');
 if(!backgroundSource){
   if(!audible)return;
   backgroundSource=ac.createBufferSource();backgroundSource.buffer=clips.background;backgroundSource.loop=true;
   backgroundGain=ac.createGain();backgroundGain.gain.value=0;
   backgroundSource.connect(backgroundGain).connect(output);backgroundSource.start()
 }
 const level=audible?(typeof themeSource!=='undefined'&&themeSource ? 0.04 : 0.25):0;
 if(level!==backgroundLevel){
   backgroundLevel=level;backgroundGain.gain.setTargetAtTime(level,ac.currentTime,.085)
 }
}
document.addEventListener('click',e=>{if(e.isTrusted&&mode==='home'&&!muted)unlock()},true);
function unlock(){
 if(!ac){
 const AC=window.AudioContext||window.webkitAudioContext;if(!AC)return;
 ac=new AC;output=ac.createGain();output.connect(ac.destination);output.gain.value=muted?0:.8;
 initWind();
 for(let name in audioData)decoded[name]=audioData[name].then(b=>ac.decodeAudioData(b)).then(b=>{
   // The entrance recording peaks at -19 dBFS. Apply +14 dB to both preview and gameplay.
   if(name==='theme')for(let c=0;c<b.numberOfChannels;c++){
     const samples=b.getChannelData(c);
     for(let i=0;i<samples.length;i++)samples[i]*=5
   }
   // Raise the spoken phrase while gently limiting its loudest peaks.
   if(name==='niulai')for(let c=0;c<b.numberOfChannels;c++){
     const samples=b.getChannelData(c);
     for(let i=0;i<samples.length;i++)samples[i]=.97*Math.tanh(2.6*samples[i])
   }
   return clips[name]=b
 }).catch(()=>{});
 }
 if(ac.state!=='running')ac.resume().catch(()=>{})
}
let reservedUntil=0,queued=null,previewId=0;
function say(name){
 if(!ac||muted||!clips[name])return;
 let wait=reservedUntil-ac.currentTime;
 if(wait>0){
   clearTimeout(queued);
   queued=setTimeout(()=>{if(mode==='play')say(name)},wait*1000+20);
   return
 }
 laugh(name,true);reservedUntil=ac.currentTime+clips[name].duration
}
function laugh(name,force=false){
 if(ac&&ac.currentTime<reservedUntil)return;
 if(!ac||muted||(!force&&ac.currentTime-lastVoice<1.12))return;
 if(!clips[name])return;
 clearLaugh();if(voice){voice.onended=null;voice.stop()}lastVoice=ac.currentTime;voice=ac.createBufferSource();voice.buffer=clips[name];
 let amp=ac.createGain();amp.gain.value=name==='niulai'?.72:themeSource?.14:.58;voice.connect(amp).connect(output);voice.start();
 if(['air','jump','duck'].includes(name)){
   if(mode==='play')g.laughUntil=g.t+clips[name].duration;
   if(mode==='home'&&laughPose){
     $('art').classList.add('laughing')
   }
   if(mode==='end'&&laughPose)resultFace(laughPose);
   voice.onended=clearLaugh
 }
}
function tone(f,to,len,vol=.09,type='sine',delay=0){
 if(!ac||muted)return;
 const a=ac.createOscillator(),v=ac.createGain(),t=ac.currentTime+delay;a.type=type;a.frequency.setValueAtTime(f,t);a.frequency.exponentialRampToValueAtTime(to,t+len);v.gain.setValueAtTime(.0001,t);v.gain.exponentialRampToValueAtTime(vol,t+.012);v.gain.exponentialRampToValueAtTime(.0001,t+len);a.connect(v).connect(output);a.start(t);a.stop(t+len+.015)
}
function chime(){[523,659,784,1047].forEach((f,i)=>tone(f,f,.26,.12,'sine',i*.076))}
function muteUI(){
 $('volume').querySelector('use').setAttribute('href',muted?'#mute':'#sound');
 $('volume').setAttribute('aria-label',translate(muted?'开启声音':'关闭声音'));if(output)output.gain.value=muted?0:.8;
}
muteUI();
$('volume').onclick=()=>{unlock();muted=!muted;if(muted)stopVoice();syncTheme();save('muted',+muted);muteUI();if(!muted)tone(590,890,.2)};
const TUTORIAL_END=10, FLIGHT_TIME=5, MAGNET_TIME=6, CHARGE=140, WAVE_RANGE=60, RAMP_TIME=.84;
const OBSTACLES=new Set(Object.keys(hazards));
const isPower=k=>k==='fly'||k==='magnet';
function init(){
 const tuning=levels[difficulty], lead=tuning.lead??40;
 return {...expedition(),tuning,duduAt:tuning.firstRival??690,charge:tuning.charge??CHARGE,rewardAt:tuning.first,rewardIndex:0,previous:null,rides:[],peak:0,rebound:0,dropped:[],fly:0,magnet:0,launchAlt:0,shield:0,pulls:[],chasing:chaseMode,gap:lead,shownGap:lead,turnAt:null,turns:0,doubles:0,land:0,tracks:[],warn:0,t:0,d:0,speed:tuning.startKmh?tuning.startKmh/3.6:12,pos:0,dir:0,face:1,duck:0,air:0,duration:1,flip:false,alt:0,
 coins:0,lives:3,immune:0,laughUntil:0,joy:0,shake:0,items:[],next:43,row:0,last:0,fx:[],message:'',until:0,buffer:0}
}
function add(k,z,x,h=.295){g.items.push({k,z,x,h})}
function trail(z,lane,count,spacing=3.3){for(let j=0;j<count;j++)add('coin',z+j*spacing,lane)}
// Keep the existing pace through 4 km, then keep gaining speed at the same rate.
function lateProgress(d){return clamp((d-1000)/3000)}
function courseSpeed(d){
 // Extreme starts fast and gains speed three times as fast as Standard's late-game curve.
 if(g.tuning.startKmh){
   const standard=levels.normal;
   return g.tuning.startKmh/3.6+3*standard.speed*26*standard.lateGain*Math.max(0,d)/3000;
 }
 const speedProgress=Math.max(0,(d-1000)/3000);
 return g.tuning.speed*Math.min(26,12+d*.017)*(1+g.tuning.lateGain*speedProgress)
}
function runSpeed(){
 return courseSpeed(g.d)*(g.stage===1&&riding('fish')?1.14:g.fuseTime&&g.fly?1.29:1)
}
// All pickups share one distance budget. Reserve jumps and landings for tricks.
function placeReward(z,gap,type,lane){
 const at=z+gap*.5;
 if(type==='ramp'||at<g.rewardAt)return;
 const n=g.rewardIndex++;
 const kind=n%2?(n%4===1?'magnet':'fly'):newPet();
 const side=lane===0?(randomTrack()<.5?-1:1):0;
 add(kind,at,side);
 g.rewardAt=at+g.tuning.spacing*(1+randomTrack()*.22)
}
function populate(){
 const first=g.items.length;
 while(g.next<g.d+112){
 if(eventRow(g.next))continue;
 let z=g.next,i=g.row++,v=courseSpeed(z),lane=g.last;
 const progress=clamp((z-80)/(g.tuning.buildUp??620));
 const initial=2.25-(g.tuning.speed-.9)*1.25;
 const seconds=initial+(g.tuning.interval-initial)*progress;
 // Normal rows approach sooner, but preserve the timed gaps for special sequences below.
 let gap=Math.max(22,v*seconds*(1-(g.tuning.slalom?.06:.10)*lateProgress(z)));
 let type=i<4?['jump','duck','man','ramp'][i]:i%(g.tuning.rampEvery??8)===3?'ramp':
   ['jump','duck','man','mix','man','mix','duck','jump'][Math.floor(randomTrack()*8)];
 // In extreme mode, link three rows with a marked route from one edge to the other.
 const weave=g.tuning.slalom&&i>=26&&i%10>=6&&i%10<=8;
 type=hazardType(z,i,type,weave);
 if(type===g.previous&&['jump','duck','man','mix'].includes(type))type=type==='mix'?'man':'mix';
 g.previous=type;
 const lanes=[-1,0,1];
 if(type==='rear'){
   add('rear',z,lane);
   gap=Math.max(gap,v*1.45)
 }else if(hazards[type]&&!['jump','duck','man'].includes(type)){
   if(weave&&i%10===6)g.entrySide=lane===0?pick([-1,1]):-lane;
   lane=specialRow(type,z,v,weave?g.entrySide*(7-i%10):undefined);
   if(type==='pit'&&z>1200)gap=Math.max(gap,v*1.96);
 }else if(type==='ramp'){
 add('ramp',z,lane);
 for(let j=0;j<7;j++){let p=(j+1)/8;add('coin',z-2.35+Math.min(v*RAMP_TIME,26)*p,lane,.3+4*p*(1-p)*1.35)}
 gap=Math.max(gap,Math.min(v*RAMP_TIME,26)+v*.68)
 }else if(type==='man'){
 let old=lane;lane=i===2?-1:lanes.filter(a=>a!==old)[Math.floor(randomTrack()*2)];add('man',z,old);
 if(i>=2)add('man',z,lanes.find(a=>a!==lane&&a!==old));
 trail(z-Math.min(gap*.47,12),lane,5)
 }else if(type==='mix'){
 let p=Math.floor(randomTrack()*3);lanes.forEach((l,n)=>add(['man','jump','duck'][(p+n)%3],z,l));
 lane=lanes[(4-p)%3];trail(z-11,lane,3)
 }else{
 // Deliberately open the first two gates, independent of the random seed.
 if(i===0)add('jump',z,0);
 else if(i===1){add('duck',z,0);add('duck',z+12,1)}
 else for(let l of lanes)add(type,z,l);
 if(type==='jump'){for(let j=-2;j<3;j++)add('coin',z+j*.18*v,lane,.29+.79*(1-(j*.36)**2))}
 else trail(z-8,lane,5,4)
 }
 if(type!=='rear'&&(type!=='pit'||z<=1200))placeReward(z,gap,type,lane);
 g.last=lane;g.next+=gap;
 }
 coverCourse(first);g.items=g.items.filter(o=>!o.skip);g.items.sort((a,b)=>a.z-b.z)
}
function show(id,yes){$(id).hidden=!yes}
function scene(home){
 for(let id of ['lobby','sky','record','info','settings'])show(id,home);
 for(let id of ['hud','stop'])show(id,!home);
 show('modal',false);show('store',false);show('cinema',false);show('boutique',home)
}
function start(){
 if($('start').disabled)return;
 if(mode==='end')recordScore();
 unlock();stopVoice();historyFrames=[];holding=false;g=init();beginTrack();mode='play';scene(false);show('hearts',!g.chasing);show('chase',g.chasing);
 if(g.chasing)announce('别让雪崩追上你！',1.85);chime();trail(7,0,5);populate();hud();render(g);last=performance.now()
}
function resultFace(pose){
 const c=$('avatar').getContext('2d');c.clearRect(0,0,260,260);
 if(pose)c.drawImage(pose,-2,5,274,290)
}
function clearLaugh(){
 if(g)g.laughUntil=0;
 $('art').classList.remove('laughing');
 if(mode==='end')resultFace(frames[4])
}
function stopVoice(){
 clearLaugh();
 previewId++;clearTimeout(queued);reservedUntil=0;
 if(voice){voice.onended=null;voice.stop();voice=null}
 lastVoice=-5;
 for(const btn of ['hearBoss','hearFlight','hearCrash','hearDudu','hearNiu'])$(btn).classList?.remove?.('playing')
}
function panel(ended){stopTheme();touch=null;holding=false;
 stopVoice();mode=ended?'end':'pause';let m=Math.floor(g.d),pb=!g.revived&&m>best;

 breeze();
 label('outcome',ended?(pb?'新纪录！':g.chasing?'被雪崩追上了':'奶蛙摔倒了'):'休息一下');
 label('summary',(g.revived?'已复活 · 不计纪录　':'')+g.tuning.title+'难度 · 最多叠乘 '+g.peak+' 层');
 label('tricks',(g.chasing?'雪崩追逐':'经典模式')+'  ·  翻转 '+g.turns+' 圈  ·  双翻 '+g.doubles+' 次');
 $('stat').textContent=m+' m';$('sum').textContent=g.coins;$('top').textContent=best;
 label('again',ended?'再来一局':'继续游戏');
 report(ended);
 let c=$('avatar').getContext('2d');c.clearRect(0,0,260,260);
 let f=frames[ended?4:3];if(f)c.drawImage(f,ended?-2:0,ended?5:11,274,290);
 show('prefs',false);show('modal',true);show('result',true);show('how',false);
 if(ended&&pb){chime();queued=setTimeout(()=>{if(mode==='end')laugh('air',true)},1900)}
}
function resume(){unlock();mode='play';syncTheme();hud();show('modal',false);last=performance.now()}
function home(){if(mode==='end')recordScore();if(mode==='pause')settle();mode='home';selectMode(chaseMode);breeze();stopVoice();scene(true);ctx.clearRect(0,0,W,H)}
$('back').onclick=home;$('again').onclick=()=>mode==='pause'?resume():start();
$('stop').onclick=()=>{if(mode==='play')panel(false)};
$('info').onclick=()=>{mode='how';show('prefs',false);show('modal',true);show('result',false);show('how',true)};
$('close').onclick=$('learn').onclick=home;
$('start').onclick=start;
$('settings').onclick=()=>{
 mode='prefs';
 show('how',false);show('result',false);show('prefs',true);show('modal',true)
};
$('apply').onclick=$('prefClose').onclick=home;
for(const name in levels){$(name).title=levels[name].desc;$(name).onclick=()=>selectLevel(name)}
for(const [key,file] of Object.entries({hearBoss:'theme',hearNiu:'niulai',hearFlight:'gaga',hearCrash:'gajiao',hearDudu:'dudu'})){
 $(key).onclick=async()=>{
   unlock();stopVoice();const id=previewId;
   if(muted){muted=false;save('muted',0);muteUI()}
   await decoded[file];
   if(mode!=='prefs'||id!==previewId||!clips[file])return;
   laugh(file,true);$(key).classList.add('playing');
   voice.onended=()=>$(key).classList.remove('playing')
 }
}

function announce(msg,n){g.message=msg;g.until=g.t+n}
function burst(num,col='white',up=0){
 for(let j=0;j<num;j++){
 let life=.22+Math.random()*.35;
 g.fx.push({x:W*.5+g.pos*L+(Math.random()-.5)*P*.68,y:feet-g.alt*P-up*P,
 vx:(Math.random()-.5)*P*(up?3.3:2.3),vy:P*(Math.random()*(up?2:.8)-(up?2:.52)),life,max:life,r:P*(.016+Math.random()*.085),col})
 }}
function jump(big=false){
 g.hopBase=0;g.jumpAt=g.t;
 g.turnAt=null;g.duck=0;g.buffer=0;g.flip=big;g.duration=big?Math.min(RAMP_TIME,26/g.speed):1.04;g.air=g.duration;burst(18);
 tone(big?290:240,big?1380:660,.24,.08);if(big&&g.t>=(g.nextRampVoice??0)&&!muted&&ac){
   if(clips.gaga)say('gaga');
   else{
     const run=g,id=previewId;
     decoded.gaga?.then(()=>{if(g===run&&mode==='play'&&id===previewId&&g.flip)say('gaga')})
   }
   g.nextRampVoice=g.t+20
 }else laugh(big?'air':'jump',big);
 if(big&&g.t<TUTORIAL_END)announce('再上滑一次 · 双翻！',Math.min(.92,TUTORIAL_END-g.t))
}
function action(a){
 if(mode!=='play')return;unlock();
 if(a==='left'||a==='right'){
 if(g.dir!==(a==='left'?-1:1)){g.moveAt=g.t;g.fromLane=g.pos}
 g.face=a==='left'?-1:1;g.dir=clamp(g.dir+g.face,-1,1);tone(260,90,.15,.05,'triangle');burst(7)
 }else if(g.fly&&a!=='down')return;
 else if(a==='up'){
 if(!g.air)jump();
 else if(g.flip&&g.turnAt===null&&g.air>.32){
   g.turnAt=g.air;announce('双翻！',g.air);burst(12,'gold',.28);
   tone(420,1440,.32,.10)
 }else if(!g.flip&&riding('bunny')&&!g.usedHop){
   let base=g.alt;jump();g.usedHop=true;g.hopBase=base;announce('二段跳',.45)
 }else if(!g.flip&&g.air<.18)g.buffer=.2
 }else{
 g.dropUntil=g.t+.18;
 if(g.air||g.fly){
   if(g.flip)g.until=g.t;
   g.fly=0;g.turnAt=null;g.hopBase=0;g.land=.30;holding=false;
   burst(18,'white',.06)
 }
 g.air=0;g.alt=0;g.flip=false;g.buffer=0;g.duckAt=g.t;g.usedHop=false;g.duck=.92;burst(12);tone(310,75,.18,.11);laugh('duck')
 }
}

function escapeBy(m){
 if(g.chasing)g.gap=Math.min(50,g.gap+m)
}
function land(){
 g.land=.30;g.usedHop=false;burst(g.flip?36:15);
 if(g.flip){
 const double=g.turnAt!==null,bonus=double?12:6;
 g.turns+=double?2:1;g.mult=Math.min(5,g.mult+(double?2:1));score((double?150:60)*g.mult);
 if(double){earn('flip');g.doubles++;credit(3);burst(18,'gold',.4);chime()}
 let gain=Math.min(50-g.gap,bonus);escapeBy(bonus);
 announce((double?'双翻落地  +3 奶币':'稳稳落地')+(g.chasing&&gain>=1?'  +'+Math.floor(gain)+' m':''),.93);
 g.flip=false;g.turnAt=null;
 }
 tone(136,55,.20,.12,'triangle');if(g.buffer>0)jump()
}
function collect(){
 escapeBy(.48);
 burst(5,'gold',.5);
 let f=790*Math.pow(2,[0,2,4,7,9,12][g.coins%6]/12);tone(f,f,.15,.105);tone(f*1.5,f*1.5,.14,.052,'sine',.045);
 credit(riding('mouse')?2:1)
}
function credit(n){
 g.coins+=n;score(n*10*g.mult);
 addJoy(n)
}
function score(base){g.points+=base;return base}
function addJoy(n){
 if(g.joy>=g.charge)return;
 g.joy=Math.min(g.charge,g.joy+n);
 if(g.joy===g.charge){chime();announce('笑气已满 · 点击释放',1.2)}
}
function mount(k){
 if(g.rides.length===3||riding(k)){
   credit(3);burst(12,'gold',.52);tone(870,1560,.27);
   if(!g.flip)announce('伙伴奖励  +3 奶币',.65);return
 }
 g.rides.unshift(k);g.peak=Math.max(g.peak,g.rides.length);g.rebound=.32;
 if(k==='egg')g.eggHp=2;
 if(k==='dog')g.dogAt=g.t+DOG_INTERVAL;
 if(k==='puff'){addJoy(g.charge/5);tone(120,32,.4,.15,'triangle')}
 burst(14,'gold',.32);tone(460,640,.21);tone(650,970,.19,.08,'sine',.1);
 if(!g.flip)announce(pets[k]+' · '+(k==='hen'?'长按滑翔':skills[Object.keys(pets).indexOf(k)]),1.1);
 fuse()
}
function hit(k='man'){
 if(g.immune||g.flip||g.fly||g.shield)return;
 g.lastHit=hazards[k];g.lastHitT=g.t;g.combo=0;g.mult=1;
 if(g.rides.length){
   if(g.rides[0]==='egg'&&--g.eggHp>0){
     g.shield=.72;g.shake=.16;burst(16);tone(350,120,.28);announce('奶蛋裂开了 · 还能挡一次',.88);return
   }
   let k=g.rides.shift();g.lost.push(pets[k]);g.shield=.72;g.shake=.19;g.rebound=.32;
   g.dropped.push({k,x:g.pos,age:0,alt:g.alt,side:g.pos>0?-1:1});
   burst(24);tone(310,90,.28,.13,'triangle');say('gajiao');announce(pets[k]+'挡了一下！',.85);return
 }
 g.immune=.86;g.shake=.38;if(g.chasing)g.gap=Math.max(0,g.gap-13);else g.lives--;burst(25);tone(175,47,.36,.23,'triangle');
 if(g.lives===0||g.gap<=0){g.reason=g.lastHit+(g.chasing?' · 雪崩追上':'');finish();return}
 else announce(g.chasing?'雪崩逼近  −13 m':'撞到了！  −1 ♥',.78);
 say('gajiao')
}
let burialTime=0;
const reducedBurialMotion=matchMedia('(prefers-reduced-motion: reduce)');
function finish(){
 g.shownGap=g.gap;capture(true);hud();
 if(g.chasing&&g.gap<=0){
   touch=null;holding=false;burialTime=0;mode='buried';breeze();return
 }
 render(g);panel(true)
}
function advanceBurial(dt){
 const reduced=reducedBurialMotion.matches;
 burialTime+=dt;
 const progress=clamp(burialTime/(reduced ? .28 : .92));
 render(g);
 if(progress>=1){panel(true);return}
 drawBurial(progress,reduced)
}
// The avalanche matches normal skiing. Only a collision can shrink the lead.
function escapeSpeed(){
 return (g.fly?2:0)+(g.stage===1&&riding('fish')?1.4:0)
}
function pursuit(dt){
 if(g.t<g.reviveUntil)return;
 escapeBy(escapeSpeed()*dt);
 pressure();
 g.shownGap+=(g.gap-g.shownGap)*Math.min(1,dt*6);
 if(g.gap<=0){g.reason='雪崩吞没'+(g.t-g.lastHitT<2?' · 刚撞上'+g.lastHit:'');finish();return}
 if(g.gap<10&&g.t>=g.warn){g.warn=g.t+1.4;tone(185,135,.28,.1,'triangle')}
}
function activate(k,pickup=false){
 if(k==='magnet'){
   g.magnet=MAGNET_TIME;
   tone(380,900,.2);tone(650,1250,.24,.11,'sine',.12);
   burst(14,'#dd4fff',.35);
 }else{
   g.launchAlt=g.alt;g.fly=FLIGHT_TIME;g.air=0;g.turnAt=null;
   g.flip=false;g.buffer=0;g.duck=0;
   tone(225,1440,.53,.13,'triangle');if(pickup){stopVoice();say('niulai');announce('牛来！',.85)}else say('gaga');burst(20,'#8fefff',.24)
 }
}
function soar(dt){
 g.fly=Math.max(0,g.fly-dt);
 let u=clamp((FLIGHT_TIME-g.fly)/.47),v=clamp(g.fly/.66);
 u=u*u*(3-2*u);v=v*v*(3-2*v);
 const cruise=Math.min(1.85,H*.317/P);
 g.alt=(g.launchAlt*(1-u)+u*(cruise+.05*Math.sin(g.t*5)))*v;
 if(!g.fly){g.shield=.92;land()}
}
function pull(o,z){
 const range=Math.max(8,g.speed*.42);
 if(z>range||z<-.6)return;
 const flight=Math.max(.10,z/g.speed);
 g.pulls.push({lane:o.x,dist:z,h:o.h,age:0,duration:flight});
 o.gone=true
}
function updatePulls(dt){
 for(const item of g.pulls){
   item.age+=dt;
   if(item.age>=item.duration)collect()
 }
 g.pulls=g.pulls.filter(item=>item.age<item.duration)
}
// Clip the movement segment against each object's depth, lane span and clearance.
// A safe first sample must never retire a rail while the board still overlaps it.
function contact(o,prev){
 const front=o.k==='rear'?1.45:.62,back=o.k==='rear'?1.75:.93;
 let a=0,b=1;
 function slab(from,to,lo,hi){
   const delta=to-from;
   if(Math.abs(delta)<1e-10)return from>=lo&&from<=hi;
   let u=(lo-from)/delta,v=(hi-from)/delta;
   a=Math.max(a,Math.min(u,v));b=Math.min(b,Math.max(u,v));
   return a<=b
 }
 if(!slab(prev.d,g.d,o.z-front,o.z+back))return false;
 const half=(o.k==='man'||o.to!==undefined?.56:.68)-(riding('bean')?.105:0);
 if(!slab(prev.pos,g.pos,o.x-half,o.x+half))return false;
 if(vault.has(o.k))return slab(prev.alt,g.alt,-1,.417*L/P);
 if(o.k==='duck'||o.k==='cable')return !g.duck;
 return true
}
function resolveItems(prev){
 for(const o of g.items){
   let z=o.z-g.d;
   if(z>Math.max(8,g.speed*.42))break;
   if(o.done||o.gone)continue;
   if(OBSTACLES.has(o.k)){
     if(o.k==='rear'){
       if(!o.locked||z>1.45)continue;
       if(prev.d>o.z+1.75){o.done=true;continue}
       if(contact(o,prev)){o.done=true;hit(o.k);if(mode!=='play')return}
       continue
     }
     if(z>.62)continue;
     if(prev.d>o.z+.93){o.done=true;passed(o);continue}
     if(g.fly||g.shield||g.flip||g.immune){
       if(Math.abs(g.pos-o.x)<.68){
         o.done=true
       }
       continue
     }
     if(contact(o,prev)){
       o.done=true;o.struck=g.t;hit(o.k);if(mode!=='play')return
     }
     continue
   }
   if(o.z-prev.d<-.6)continue;
   if(o.k==='coin'&&(g.magnet||(riding('cat')&&Math.abs(o.x-g.pos)<1.14&&z<5))){pull(o,z);continue}
   if(Math.round(g.pos)!==o.x)continue;
   if(pets[o.k]){
     if(z<.85){o.gone=true;mount(o.k)}
   }else if(isPower(o.k)){
     if(z<.95){o.gone=true;activate(o.k,true)}
   }else if(o.k==='coin'){
     if(z<1.35&&(g.fly||g.flip||Math.abs(o.h-g.alt*P/L-.285)<.6)){o.gone=true;collect()}
   }else if(o.k==='ramp'&&z<2.35){
     o.done=true;if(!g.fly&&!g.shield&&!(g.dropUntil>g.t))jump(true)
   }
 }
}
function update(dt){
 const prev={pos:g.pos,d:g.d,alt:g.alt};
 g.t+=dt;g.speed=runSpeed();g.d+=g.speed*dt;
 if(g.chasing){pursuit(dt);if(mode!=='play')return}
 for(let p of g.dropped)p.age+=dt;
 g.dropped=g.dropped.filter(p=>p.age<.62);
 for(let k of ['rebound','shield','magnet','land','immune','shake','buffer','duck'])g[k]=Math.max(0,g[k]-dt);
 tickExtras(dt);events(prev);if(mode!=='play')return;
 if(g.fly)soar(dt);
 else if(g.air>0){
 g.air=Math.max(0,g.air-dt*(holding&&riding('hen')&&!g.flip&&g.air<.52?.43:1));let a=g.air/g.duration;g.alt=g.hopBase*a+4*a*(1-a)*(g.flip?1.55:1.17);
 if(!g.air)land()
 }else if(Math.random()<dt*55)burst(1);
 if(!g.tracks.length||g.d-g.tracks[g.tracks.length-1].d>.32){
   g.tracks.push({d:g.d,x:g.pos,ground:!g.air&&!g.fly});
   if(g.tracks.length>25)g.tracks.shift()
 }
 for(let p of g.fx){p.life-=dt;p.x+=dt*p.vx;p.y+=dt*p.vy;p.vy+=dt*P*3}
 g.fx=g.fx.filter(p=>p.life>0);
 g.items=g.items.filter(o=>o.z>g.d-(o.k==='rear'?70:o.k==='ball'?ballRunout:10)&&!o.gone);if(g.next<g.d+112)populate();
 updatePulls(dt);resolveItems(prev);if(mode==='play')capture(false)
}
function label(id,v){v=translate(v);if($(id).textContent!==String(v))$(id).textContent=v}
function hud(){
 show('pack',g.rides.length>0);
 show('fusion',g.fuseTime>0);
 if(g.fuseTime)label('fusion',g.fusion+'  '+Math.ceil(g.fuseTime)+' s');
 label('pack',g.rides.map(k=>pets[k]+(k==='egg'?'·'+g.eggHp:'')).join(' '));
 label('region',zones[g.stage]+' · '+g.points+' 分 ×'+g.mult);
 if(g.chasing){
   label('gap','领先 '+Math.ceil(g.gap)+' m · 时速 '+Math.round(g.speed*3.6)+' km/h');
   $('chase').classList.toggle('danger',g.gap<15);
   $('safety').firstElementChild.style.width=g.gap*2+'%'
 }
 for(let k of ['magnet','fly']){
   show(k+'Status',g[k]>0);
   if(g[k])label(k+'Time',Math.ceil(g[k])+' s')
 }
 label('dist',Math.floor(g.d));label('coins',g.coins);
 [...$('hearts').children].forEach((el,i)=>el.style.opacity=i<g.lives?1:.24);
 $('fill').style.width=100*g.joy/g.charge+'%';
 const charged=g.joy>=g.charge;
 show('blast',charged&&mode==='play');
 label('power',charged?'点击释放 · F':'笑气 '+g.joy+' / '+g.charge);
 const section=g.d%3000,fighting=!!g.bossActive;
 const left=fighting?bossLeft(g):0;
 const remaining=Math.ceil(3000-section);
 label('bossText',fighting?'超人强 · 剩 '+Math.ceil(left)+' 秒':'超人强 · '+remaining+' m');
 $('bossFill').style.width=(100*(fighting?bossFraction(g):section/3000)).toFixed(2)+'%';
 $('bossMeter').classList.toggle('close',fighting||remaining<=100);
 label('eventName',statusText());
 let tip=g.t<g.until?(g.message??''):'';
 if(g.t<TUTORIAL_END&&!tip&&!g.flip&&!g.fly){
  const tutorialTips={jump:'↑  跳过木栏',duck:'↓  下蹲钻过',man:'左右换道',ramp:'跳台 · 自动起飞'};
  let o=g.items.find(a=>Object.hasOwn(tutorialTips,a.k)&&a.z>g.d+.3&&a.z-g.d<g.speed*(a.k==="man"?1.34:a.k==="ramp"?1.1:.88)&&Math.abs(a.x-g.dir)<.5);
  if(o)tip=tutorialTips[o.k]
 }
 $('tip').classList.toggle('perfect',tip.includes('落地')||tip==='双翻！'||tip.includes('完美'));
 label('tip',tip)
}
let touch=null;
addEventListener("resize",()=>{if(g&&(mode==="pause"||mode==="end"))render(g)});
addEventListener('pointerdown',e=>{
 if(e.target.closest('button,a,select,#modal,#meter,#power'))return;
 if(mode==='play'&&e.isPrimary!==false){unlock();touch={x:e.clientX,y:e.clientY,id:e.pointerId}}
 else if(mode==='home'&&(W>H?e.clientX>W*.49:e.clientY>H*.32&&e.clientY<H*.77)){
 unlock();if(decoded.air)decoded.air.then(()=>{if(mode==='home')laugh('air',true)})
 }
});
function swipe(e){
 if(!touch||e.pointerId!==touch.id)return;
 let dx=e.clientX-touch.x,dy=e.clientY-touch.y;
 const airborne=g.air>0||g.fly>0;
 if(touch.swiped){
   // A reversal after an upward swipe can land without lifting the finger.
   if(airborne&&dy>15){action('down');touch=null;holding=false}
   else touch.y=Math.min(touch.y,e.clientY);
   return
 }
 if(airborne&&dy>=12&&dy>=Math.abs(dx)*.72){
   action('down');touch=null;holding=false;return
 }
 if(Math.max(Math.abs(dx),Math.abs(dy))>Math.min(28,W*.05)){
   holding=dy<0&&Math.abs(dx)<=Math.abs(dy);
   action(Math.abs(dx)>Math.abs(dy)?dx<0?'left':'right':dy<0?'up':'down');
   if(holding){touch.swiped=true;touch.y=e.clientY}
   else touch=null
 }
}
addEventListener('pointermove',swipe);
addEventListener('pointerup',e=>{
 swipe(e);holding=false;
 if(touch&&e.pointerId===touch.id){
   if(!touch.swiped)action((g.air||g.fly)&&e.clientY-touch.y>=8?'down':'up');
   touch=null
 }
});
addEventListener('pointercancel',()=>{holding=false;touch=null});
addEventListener('keyup',e=>{if(['KeyW','Space','ArrowUp'].includes(e.code))holding=false});
addEventListener('keydown',e=>{
 if(e.ctrlKey||e.metaKey||e.altKey||e.target.tagName==='SELECT'||e.target.closest('#portal2d'))return;
 let k=e.code,act={ArrowUp:'up',KeyW:'up',Space:'up',ArrowDown:'down',KeyS:'down',ArrowLeft:'left',KeyA:'left',ArrowRight:'right',KeyD:'right'}[k];
 if(k==='Tab')return;
 if(mode==='buried'){
   if(act||['Escape','KeyP','Enter','KeyF'].includes(k))e.preventDefault();
   return
 }
 if(k==='KeyF'&&mode==='play'){if(!e.repeat)blast();return}
 if(e.target.closest('button')&&(k==='Enter'||k==='Space'&&mode!=='play')&&e.target.matches(':focus-visible'))return;
 if(!act&&!['Escape','KeyP','Enter'].includes(k))return;
 e.preventDefault();if(e.repeat)return;
 if(mode==='replay'){if(k==='Escape'||k==='Enter')stopReplay();return}
 if(mode==='how'||mode==='prefs'||mode==='store'){if(k==='Escape'||k==='Enter')home();return}
 if(k==='Escape'||k==='KeyP'){if(mode==='play')panel(false);else if(mode==='pause')resume();return}
 if(mode==='play'&&act){if(act==='up')holding=true;action(act)}
 else if(k==='Enter'||k==='Space'){if(mode==='pause')resume();else if(mode!=='play')start()}
});
function autoPause(){touch=null;if(mode==='play')panel(false)}
document.addEventListener('visibilitychange',()=>{if(document.hidden)autoPause();syncBackground()});addEventListener('blur',autoPause);
let last=performance.now(),lastHome=0;
function loop(now){
 syncBackground();
 let dt=clamp((now-last)/1000,0,.085);last=now;
 if(mode==='play'){
 // Keep each physics step at most one metre even when the run gets very fast.
 while(dt>0&&mode==='play'){let inc=Math.min(1/90,1/runSpeed(),dt);update(inc);dt-=inc}
 if(mode!=='buried'){render(g);hud();breeze()}
 }else if(mode==='buried')advanceBurial(dt);
 else if(mode==='replay')playFrame(dt);
 else if(mode==='home'&&now-lastHome>32){ctx.clearRect(0,0,W,H);alpineHome(now/1000);snow(now/1000);lastHome=now}
 requestAnimationFrame(loop)
}
