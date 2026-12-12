let english=false;
try{english=localStorage.getItem('nw.language')==='en'}catch{}
const englishUI={
 "奶蛙酷跑 · 雪山大冒险": "Naiwa Snow Rush",
 "奶蛙酷跑 雪山大冒险": "Naiwa Snow Rush",
 "选择玩法": "Game mode",
 "经典模式": "Classic",
 "雪崩追逐": "Avalanche",
 "难度": "Difficulty",
 "轻松": "Easy",
 "标准": "Normal",
 "极限": "Extreme",
 "开始游戏": "Play",
 "选择赛道": "Choose a course",
 "混合赛道": "Mixed Trails",
 "晴雪山麓": "Sunny Slopes",
 "蓝冰湖": "Ice Lake",
 "雪松峡谷": "Cedar Canyon",
 "晚霞小镇": "Sunset Town",
 "极光山口": "Aurora Pass",
 "白风暴": "Whiteout",
 "最佳": "Best",
 "衣橱 · 成就": "Gear & Awards",
 "冲击波": "Blast",
 "磁铁": "Magnet",
 "牛来": "Niu Lai",
 "音效设置": "Sound settings",
 "关闭声音": "Mute",
 "玩法说明": "How to play",
 "暂停": "Pause",
 "回放": "Replay",
 "回放进度": "Replay position",
 "切换四分之一倍速": "Toggle quarter speed",
 "退出": "Exit",
 "关闭衣橱": "Close wardrobe",
 "奶蛙衣橱": "Naiwa’s Gear",
 "星币": "coins",
 "点选购买并穿戴，整套更换造型、雪板和滑痕。装扮不影响能力。": "Tap to buy and equip a look, board and trail. All outfits are cosmetic.",
 "雪山成就": "Achievements",
 "关闭设置": "Close settings",
 "奶蛙语音": "Voice clips",
 "点击试听": "Tap to listen",
 "老大驾到": "Boss Arrival",
 "超人强出场曲": "Super Q’s theme",
 "拾取起飞": "Takeoff",
 "嘎嘎滴辣虾": "Gaga Di La Xia",
 "跳台 / 合体起飞": "Ramp / fusion",
 "卡脚塞": "Ka Jiao Sai",
 "碰撞": "Crash",
 "你的胆子真是肥嘟嘟": "Feeling brave?",
 "登场": "Dudu arrives",
 "完成": "Done",
 "语音素材 ·": "Audio credits ·",
 "肥嘟嘟配音": "Dudu voice",
 "关闭": "Close",
 "怎么玩": "How to play",
 "左右滑动换道": "Swipe sideways to change lanes",
 "避开雪人，收集星币。": "Dodge snowmen and collect coins.",
 "上滑跳跃": "Swipe up to jump",
 "跳过木栏。蓝色跳板腾空最多 0.84 秒，自动翻一圈，腾空后再上滑可翻两圈。": "Clear fences. Blue ramps launch you for up to 0.84 seconds. You flip once automatically. Swipe up again for a double flip.",
 "下滑下蹲": "Swipe down to duck",
 "钻过横杆。跳跃、翻转或骑牛飞行时下滑或按 ↓ 立即落地，未完成的翻转不计分。": "Slide under bars. Swipe down or press ↓ during a jump, flip or flight to land immediately. Unfinished flips earn no points.",
 "叠坐骑": "Stack mounts",
 "碰到伙伴自动骑上，最多三层。最下层先挡撞击，重复或满队奖励 3 枚星币。": "Ride up to three friends. The bottom one takes the first hit. Duplicates and extras earn 3 coins.",
 "每枚星币增加 1 点笑气，完美闪避增加 5 点。攒满后可保留。点右下角冲击波、顶部笑气条或按 F 键，震飞前方 60 米三条道的障碍。后方车辆与巨型雪球仍需换道。轻松和标准需 140 点，极限需 180 点。": "Coins add 1 Laugh point each. Perfect dodges add 5. Save a full charge or tap Blast, tap the meter or press F to clear all three lanes for 60 m ahead. Still dodge cars and giant snowballs coming from behind. Easy and Normal need 140 points, Extreme needs 180.",
 "紫色磁铁吸取三条道的星币，持续 6 秒。捡到长翅膀的牛来，奶蛙就能骑着它飞行 5 秒，空中也能换道和捡星币。": "A purple magnet pulls coins from all lanes for 6 seconds. Ride Niu Lai for 5 seconds of flight. You can still switch lanes and collect coins.",
 "撞到障碍掉一颗心，三颗用完结束。": "Each hit costs one heart. Lose all three and the run ends.",
 "正常滑行时雪崩与你同速，撞上障碍会被追近 13 米。捡星币、翻转落地和飞行都能拉开距离。被追上就结束。": "The avalanche matches your speed. Hits cost 13 m of your lead. Collect coins, land flips or fly to pull ahead. Get caught and it’s over.",
 "后程加速": "Speed",
 "两种模式都从 1000 米开始再次提速，到 4000 米达到最高常规速度。轻松、标准、极限分别比 1000 米时快 14%、22%、30%。": "Both modes accelerate again at 1,000 m. By 4,000 m you’ll be 14% faster on Easy, 22% on Normal or 30% on Extreme.",
 "雪道分岔": "Forks",
 "路口三道都有障碍，缓坡有 5 排混合障碍，橙色险峰有 6 排密集障碍，跑完多得 12 枚星币。巨型雪球追击时前方仍有障碍，避开红道，沿金币提示换道、跳跃或下蹲。": "All lanes have obstacles. Take five mixed waves on the gentle slope or six tighter waves on the orange ridge for 12 extra coins. During giant snowball chases, avoid the red lane and follow the coins to dodge, jump or duck.",
 "山口决战": "Boss fight",
 "每 3000 米迎战超人强，避开小 GG Bond 的红色落点，在剩下的雪道跳跃或下蹲，坚持到出场曲结束获得 1500 分。山洞里视野缩短，横风中逆风换道较慢。": "Super Q attacks every 3,000 m. Dodge the red landing zones of the mini GG Bonds. Jump or duck in the remaining lane. Survive until the music ends for 1,500 points. Watch for short sight lines in caves and slower lane changes against crosswinds.",
 "混合赛道每 500 米切换场景，也可选择一种场景跑完全程。本机自动保存未复活的最佳纪录。": "Mixed Trails changes scenery every 500 m. You can also stick to one course. Only runs without revives count toward your local best.",
 "山谷迷雾": "Fog",
 "1500 米后会间歇起雾，越往后雾越浓。留意红色落点和失控车的喇叭声。": "Fog rolls in after 1,500 m and gets thicker as you go. Watch for red targets and listen for horns.",
 "原地复活": "Revive",
 "复活后整局不计入本机纪录。每次花费 300 星币，保留里程和得分，获得 2 秒保护。经典模式恢复 1 颗心，雪崩模式恢复 30 米领先距离。本局星币也可用来复活。": "Spend 300 coins to keep your distance and score, with 2 seconds of protection. Regain one heart in Classic or a 30 m lead in Avalanche. You can spend coins from this run. Revived runs cannot set records.",
 "完美闪避": "Perfect dodges",
 "最后一刻跳、蹲或换道，连击 10 次解锁成就，每连击 50 次直接充满笑气。翻转提高得分倍率，撞击中断连击并重置倍率。": "Jump, duck or switch lanes at the last moment. Chain 10 for an achievement and every 50 for a full Laugh meter. Flips raise your multiplier. A hit resets both streak and multiplier.",
 "雪道预警": "Watch the trail",
 "肥嘟嘟突袭时没有地面预警，其他移动障碍锁定后会标出红色危险区。听到双响喇叭，立刻换道躲开从背后冲来的失控车。躲开肥嘟嘟、雪地车、雪人、雪球和驯鹿。倒树与裂谷可以跳过，低空缆车可以蹲过。蓝冰湖换道会打滑。": "Dudu charges without a ground warning. Other moving hazards mark their target in red. Two honks mean a runaway car is behind you. Change lanes! Dodge snowmobiles, snowmen, snowballs and reindeer. Jump over fallen trees and gaps, duck under cable cars and allow for sliding on Ice Lake.",
 "九位伙伴与合体配方": "Nine friends & fusion combos",
 "奶狗＋奶鸡＋奶蛋 → 奶家战机": "Pup + Hen + Egg → Milk Jet",
 "奶猫＋奶鼠＋奶豆 → 超级吸金": "Cat + Mouse + Bean → Super Magnet",
 "奶屁＋奶兔＋主角 → 洲际弹道奶蛙": "Puff + Bunny + Naiwa → Rocket Frog",
 "其他三位伙伴集齐后增加 20% 笑气。": "Other trios add 20% to the Laugh meter.",
 "知道了": "Got it",
 "笑声音源 ·": "Laughter ·",
 "许可": "License",
 "300 星币复活": "Revive · 300 coins",
 "返回首页": "Back home"
};
// Translate only at display boundaries. Gameplay and saved identifiers stay language independent.
const terms={
 '轻松':'Easy','标准':'Normal','极限':'Extreme','经典模式':'Classic','雪崩追逐':'Avalanche',
 '晴雪山麓':'Sunny Slopes','蓝冰湖':'Ice Lake','雪松峡谷':'Cedar Canyon','晚霞小镇':'Sunset Town','极光山口':'Aurora Pass','白风暴':'Whiteout',
 '原味奶蛙':'Original','墨镜奶蛙':'Shades','圣诞奶蛙':'Santa','蜜桃奶蛙':'Peach','太空奶蛙':'Space','奶察':'Officer','西格玛奶蛙':'Sigma',
 '完成双翻':'Double flip','躲过肥嘟嘟':'Dodge Dudu','从不足 5 米拉回 10 米':'Recover a 10 m lead from below 5 m','完成合体':'First fusion','连续十次完美':'10 perfect dodges','滑过 3000 米':'Reach 3,000 m',
 '复活成功 · 保护 2 秒':'Revived · 2s shield','已穿戴':'Equipped','穿戴':'Equip','星币':'coins',
 '余额':'Balance','还差':'Need',' 枚':' more','恢复 30 米领先':'Regain 30 m','恢复 1 颗心':'Restore 1 heart','已复活，本局不计纪录':'Revived · unranked','复活后整局不计纪录':'Reviving voids records',
 '“我的胆子还是太大了。”':'“Guess I was feeling too brave.”','“说好的粉雪，怎么是整座山？”':'“I ordered powder, not the whole mountain!”','“腿短也算事故原因吗？”':'“Can I blame my short legs?”','“刚才那段，能剪掉吗？”':'“Can we cut that bit?”',
 '失去平衡':'Lost balance','最长完美连击':'Best streak','甩掉肥嘟嘟':'Dudu dodges',' 次':'','离队伙伴':'Lost friends','无':'None','新成就':'Unlocked','慢镜重播 · 最后':'Slow replay · last',' 秒':'s','、':', ',
 '奶狗':'Pup','奶蛋':'Egg','奶猫':'Cat','奶兔':'Bunny','奶鸡':'Hen','奶鼠':'Mouse','奶豆':'Bean','奶鱼':'Fish','奶屁':'Puff',
 '每 60 秒增加 20% 笑气':'+20% Laugh every minute','能挡两次撞击':'Takes two hits','吸附邻道星币':'Attracts nearby coins','空中再跳一次':'Double jump','按住上滑或跳跃键滑翔':'Hold jump to glide','星币翻倍':'Double coins','缩小身体和碰撞范围':'Smaller hitbox','冰面提速，换道更稳':'Faster, steadier on ice','上场时笑气 +20%':'+20% Laugh on pickup',
 '小 GG Bond':'Mini GG Bond','巨型雪球':'Giant snowball','失控车':'Runaway car','木栏':'Fence','横杆':'Bar','雪人':'Snowman','肥嘟嘟':'Dudu','驯鹿':'Reindeer','雪地车':'Snowmobile','滚雪球':'Snowball','低空缆车':'Cable car','倒松':'Fallen tree','碎冰':'Thin ice','断崖':'Cliff',
 '绝境反击':'Comeback','洲际弹道奶蛙':'Rocket Frog','奶家战机':'Milk Jet','超级吸金':'Super Magnet','奶家集结 · 笑气 +20%':'Team up · +20% Laugh','奶狗助笑 +20%':'Pup · +20% Laugh','连完美 · 笑气已满':'perfect · Blast ready','完美':'Perfect',
 '笑声冲击波 · 清除':'Blast · cleared',' 个':'','超人强 · 坚持到音乐结束！':'Survive until the music ends!','击退超人强':'Boss beaten',' 分':' pts','险峰 · 连续换道':'Ridge · weave','缓坡 · 跳蹲交替':'Slope · jump and duck','险峰通关':'Ridge cleared','打破纪录！':'New best!','奶家全员到齐！':'Family reunion!',
 '前方 · 超人强':'Super Q ahead','超人强 · 躲开红色落点':'Dodge the red targets','左 / 中  缓坡     右  险峰 +12':'← Easy · Ridge +12 →','险峰':'Ridge','缓坡':'Easy slope','雪球追击 · 看前方，避红道':'Snowball! Avoid red lanes','山洞 · 注意近处':'Cave · stay alert','暴风雪':'Blizzard','雷暴':'Thunderstorm','极夜':'Polar night','横风':'Crosswind',
 '开启声音':'Unmute','关闭声音':'Mute','别让雪崩追上你！':'Outrun the avalanche!','新纪录！':'New best!','被雪崩追上了':'Avalanche!','奶蛙摔倒了':'Wipeout!','休息一下':'Paused','已复活 · 不计纪录　':'Revived · unranked · ','难度 · 坐骑最高叠到':' · Max stack',' 层':'','翻转':'Flips',' 圈':'','双翻':'Double flips','再来一局':'Play again','继续游戏':'Resume',
 '再上滑一次 · 双翻！':'Swipe up again to flip twice!','双翻！':'Double flip!','二段跳':'Double jump','双翻落地':'Double flip landed','稳稳落地':'Clean landing','笑气已满 · 点击释放':'Blast ready · tap to fire','伙伴奖励':'Buddy bonus','长按滑翔':'Hold to glide','奶蛋裂开了 · 还能挡一次':'Egg cracked · 1 hit left','挡了一下！':' took the hit!','雪崩追上':'Avalanche','雪崩逼近':'Avalanche closing in','撞到了！':'Ouch!','雪崩吞没':'Buried in snow','刚撞上':'Hit ','牛来！':'Niu Lai!','领先':'Lead','时速':'Speed','点击释放 · F':'Blast · F','笑气':'Laugh','超人强 · 剩':'Super Q ·','超人强':'Super Q','跳过木栏':'Jump the fence','下蹲钻过':'Duck under','左右换道':'Change lanes','跳台 · 自动起飞':'Ramp · auto jump'
};
const termPattern=new RegExp(Object.keys(terms).sort((a,b)=>b.length-a.length).map(k=>k.replaceAll('+','[+]')).join('|'),'g');
function translate(value){
 if(!english||typeof value!=='string')return value;
 return englishUI[value]??value.replace(termPattern,k=>terms[k])
}
const languageNodes=[];
function indexLanguage(){
 const walker=document.createTreeWalker(document,NodeFilter.SHOW_TEXT);
 while(walker.nextNode()){
   const node=walker.currentNode,original=node.data,key=original.trim();
   if(Object.hasOwn(englishUI,key)&&node.parentElement.id!=='badge')
     languageNodes.push(()=>node.data=english?original.replace(key,englishUI[key]):original)
 }
 for(const el of document.querySelectorAll('[aria-label],img[alt]')){
   const attr=el.hasAttribute('alt')?'alt':'aria-label',original=el.getAttribute(attr);
   if(englishUI[original])languageNodes.push(()=>el.setAttribute(attr,translate(original)))
 }
}
function applyLanguage(){
 document.documentElement.lang=english?'en':'zh-CN';
 for(const update of languageNodes)update();
 $('language').textContent=english?'中文':'English';
 $('brand').querySelector('img').src=english?'english.svg':'logo.svg';
 const tips=['Slower start. Pickups at least 175 m apart.','Quick combos. Pickups at least 235 m apart.','Fast lane changes. Blast costs 180. Pickups at least 360 m apart.'];
 Object.keys(levels).forEach((key,i)=>$(key).title=english?tips[i]:levels[key].desc);
 label('badge',levels[difficulty].title);
 muteUI();renderRoster()
}
