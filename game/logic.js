/* EMBERFALL rules engine. Pure state transitions; no browser globals. */
(function (root, factory) {
  const api = factory();
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  if (root) root.Emberfall = api;
})(typeof globalThis !== 'undefined' ? globalThis : this, function () {
  'use strict';
  const SUITS = ['Ember', 'Tide', 'Thorn', 'Storm'];
  const LANES = [
    { id: 0, name: 'Ashen Bridge', suit: 'Ember' },
    { id: 1, name: 'Sunken Court', suit: 'Tide' },
    { id: 2, name: 'Thornspire', suit: 'Thorn' }
  ];
  const KEYWORDS = {
    Guard: 'Takes 1 less creature damage (minimum 1).',
    Drain: 'Heals your hero for hero damage dealt.',
    Blast: 'On death, deals 2 damage to the enemy hero.',
    Rally: 'On play, your other creatures gain +1 attack this round.',
    Pierce: 'Excess damage past a slain blocker hits the enemy hero.',
    Ward: 'Blocks the first damage this creature would take.'
  };
  const roster = [];
  const add = (suit, entries) => entries.forEach(([name,cost,atk,hp,keyword,flavour,motif]) => roster.push({
    id: name.toLowerCase().replace(/[^a-z0-9]+/g,'-'), name, suit, type:'CREATURE', cost, atk, hp,
    keyword: keyword || '', flavour, motif: motif || name.split(' ')[0], rules: keyword ? KEYWORDS[keyword] : 'A steadfast creature of the isles.'
  }));
  add('Ember', [
    ['Cinderhorn Ram',1,2,2,'Blast','It remembers every gate it broke.','ram'],
    ['Coal-Sworn Acolyte',1,1,3,'Guard','Ash is the first prayer of dawn.','acolyte'],
    ['Kilnback Tortoise',2,2,4,'Guard','Its shell keeps yesterday’s warmth.','tortoise'],
    ['Saffron Pyrefox',2,3,2,'Drain','It drinks the gold from dying light.','fox'],
    ['Emberwake Duelist',3,3,4,'Rally','One brave spark can call a hundred.','duelist'],
    ['Basalt Furnacekin',4,4,5,'Ward','A living hearth behind black glass.','golem'],
    ['Sable Salamander',4,5,3,'Pierce','Its shadow arrives before its flame.','salamander'],
    ['Crown of Cinders',5,5,6,'Blast','The last monarch wears no face.','crown'],
    ['Molten Skywhale',6,6,7,'Drain','A red continent swims above the clouds.','whale'],
    ['Caldera Colossus',7,7,8,'Guard','The mountain finally stood up.','colossus'],
    ['Ashglass Phoenix',6,6,5,'Ward','Every ending leaves a bright feather.','phoenix'],
    ['Dawnforge Stag',5,5,5,'Rally','Its antlers catch the first sunrise.','stag']
  ]);
  add('Tide', [
    ['Foamling Scout',1,2,2,'','It knows where the drowned roads begin.','scout'],
    ['Pearl-Eyed Gull',1,1,3,'Drain','A little salt for every wound.','gull'],
    ['Reefwarden Crab',2,2,4,'Guard','Nothing passes the old tide line.','crab'],
    ['Lantern Eel',2,3,2,'Ward','Its light remembers the shore.','eel'],
    ['Moonpool Oracle',3,2,5,'Rally','She reads tomorrow in the rain.','oracle'],
    ['Tidemark Corsair',3,4,3,'Pierce','The current has no patience for walls.','corsair'],
    ['Blueglass Manta',4,4,5,'Drain','A slow wing over a fast abyss.','manta'],
    ['Bell of the Deep',5,4,7,'Guard','Its note can still the whole sea.','bell'],
    ['Lantern Leviathan',6,6,7,'Ward','A lighthouse that chose to wander.','leviathan'],
    ['Abyssal Crownray',7,7,8,'Drain','The trench bends around its passing.','ray'],
    ['Salt-Song Keeper',4,3,6,'Rally','She ties lost names to silver shells.','keeper'],
    ['Wrecklight Navigator',5,5,5,'Pierce','Every star is a way home.','navigator']
  ]);
  add('Thorn', [
    ['Briarling',1,2,2,'Blast','Small roots can split a kingdom.','sprout'],
    ['Mosscap Listener',1,1,4,'Guard','It hears the green earth dreaming.','moss'],
    ['Hedgeblade Fox',2,3,3,'Pierce','The hedge opens only one way.','fox'],
    ['Widow of Thorns',3,3,4,'Ward','Her wedding veil is still in bloom.','widow'],
    ['Roseglass Archer',3,4,3,'Pierce','A red petal, a redder target.','archer'],
    ['Rootbound Hart',4,4,6,'Guard','The forest stands where it fell.','hart'],
    ['Bramble Choir',4,3,6,'Rally','A hundred stems sing as one.','choir'],
    ['Vine-Crowned Witch',5,5,5,'Drain','The garden takes its due in secrets.','witch'],
    ['Elderbloom Treant',6,6,8,'Ward','Its first ring was a volcanic year.','treant'],
    ['Thornwake Hydra',7,7,7,'Blast','Every severed head remembers.','hydra'],
    ['Nightshade Stalker',5,6,4,'Pierce','It leaves no footprint but yours.','stalker'],
    ['Verdant Reliquary',2,1,5,'Guard','A saint sleeps beneath the roots.','reliquary']
  ]);
  add('Storm', [
    ['Static Wisp',1,2,1,'Ward','A storm in a thimble of glass.','wisp'],
    ['Gale-Splitter Roc',2,3,3,'Pierce','It hunts the space between thunderclaps.','roc'],
    ['Silver Tempestling',2,2,4,'Guard','The cloud has learned to bite.','tempestling'],
    ['Comet Herald',3,4,3,'Rally','Look up; the sky has made a promise.','comet'],
    ['Clockwork Thunderer',4,4,5,'Blast','Its heart keeps time in lightning.','clockwork'],
    ['Moonstrike Stag',4,5,4,'Ward','Silver antlers split the night.','stag'],
    ['Hollow-Sky Drake',5,5,5,'Drain','It drinks the hush after thunder.','drake'],
    ['Starfall Behemoth',6,7,6,'Pierce','A fallen constellation, still burning.','behemoth'],
    ['Tempest Archon',7,7,8,'Rally','The clouds kneel when it arrives.','archon'],
    ['Nightglass Seer',3,3,4,'Guard','She sees the storm before it forms.','seer'],
    ['Moonlit Roc',5,6,5,'Blast','Its cry wakes the far side of the moon.','roc'],
    ['The Unmoored Hour',6,6,6,'Ward','For one breath, time forgets the sea.','hour']
  ]);
  const spells = [
    {id:'cinder-surge',name:'Cinder Surge',suit:'Ember',type:'SPELL',cost:2,spell:'blast',amount:3,target:'lane',flavour:'A seam of fire opens underfoot.',rules:'Deal 3 damage to a creature in a lane.'},
    {id:'undertow-mend',name:'Undertow Mend',suit:'Tide',type:'SPELL',cost:2,spell:'heal',amount:4,target:'self',flavour:'The sea gives back what it borrowed.',rules:'Restore 4 life to your hero.'},
    {id:'thorn-claim',name:'Thorn Claim',suit:'Thorn',type:'SPELL',cost:3,spell:'buff',amount:2,target:'ally',flavour:'A living promise takes root.',rules:'Give a creature +2 attack and +2 health.'},
    {id:'stormglass-study',name:'Stormglass Study',suit:'Storm',type:'SPELL',cost:2,spell:'drawbuff',amount:1,target:'self',flavour:'The next page is written in lightning.',rules:'Draw a card; your creatures gain +1 attack this round.'},
    {id:'stillwater-seal',name:'Stillwater Seal',suit:'Tide',type:'SPELL',cost:3,spell:'stun',amount:1,target:'enemy',flavour:'Even thunder must hold its breath.',rules:'Stun an enemy creature for this combat.'},
    {id:'last-ember',name:'Last Ember',suit:'Ember',type:'SPELL',cost:2,spell:'sacrifice',amount:4,target:'ally',flavour:'One flame buys another sunrise.',rules:'Sacrifice an ally; deal 4 to that lane’s foe.'},
    {id:'moonwash',name:'Moonwash',suit:'Storm',type:'SPELL',cost:4,spell:'sweep',amount:2,target:'lane',flavour:'The moon draws a bright blade.',rules:'Deal 2 damage to all creatures in a lane.'},
    {id:'rosewater-bargain',name:'Rosewater Bargain',suit:'Thorn',type:'SPELL',cost:1,spell:'heal',amount:2,target:'self',flavour:'A small mercy is still a mercy.',rules:'Restore 2 life to your hero.'}
  ];
  const ALL_CARDS = roster.concat(spells);
  const byId = Object.fromEntries(ALL_CARDS.map(c=>[c.id,c]));
  function rng(seed) {
    let x = (Number(seed) >>> 0) || 0x9e3779b9;
    return () => { x ^= x << 13; x ^= x >>> 17; x ^= x << 5; return (x >>> 0) / 4294967296; };
  }
  function shuffle(a, random) { for(let i=a.length-1;i>0;i--){const j=Math.floor(random()*(i+1));[a[i],a[j]]=[a[j],a[i]];} return a; }
  function makeDeck(random, lean) {
    const pool = roster.filter(c=> !lean || c.suit===lean || c.suit==='Storm').concat(spells);
    const out=[];
    while(out.length<30) out.push(pool[Math.floor(random()*pool.length)].id);
    return shuffle(out,random);
  }
  function newGame(seed=1,difficulty='Knight') {
    const random=rng(seed), diff=['Squire','Knight','Warlord'].includes(difficulty)?difficulty:'Knight';
    const life=diff==='Squire'?20:diff==='Warlord'?28:24;
    const g={seed:Number(seed)||1,difficulty:diff,round:1,phase:'player',active:'player',winner:null,players:{},log:[],stats:{rounds:0,damage:0,creatures:0},selected:null,redrawAvailable:true,randomSeed:((Number(seed)>>>0)||1)};
    const r=rng(g.randomSeed); g._random=r;
    g.players.player=makeSide('Tidecaller',24,makeDeck(r,'Tide'));
    g.players.ai=makeSide('Ashen Warden',life,makeDeck(r,'Ember'));
    for(const side of [g.players.player,g.players.ai]) for(let i=0;i<5;i++) draw(g,side);
    g.energy=3; g.maxEnergy=3; g.players.player.energy=3; g.players.ai.energy=3;
    g.players.player.deckCount=g.players.player.deck.length; g.players.ai.deckCount=g.players.ai.deck.length;
    log(g,'The drowned isle stirs. Round 1 begins.'); return g;
  }
  function makeSide(name,life,deck){return {name,life,maxLife:life,deck,hand:[],board:[null,null,null],energy:0,deckCount:deck.length,discard:[]};}
  function draw(g,side,n=1){let got=0; while(n-- >0&&side.hand.length<7&&side.deck.length){side.hand.push(side.deck.pop());got++;} side.deckCount=side.deck.length;return got;}
  function log(g,text){g.log.push(text);if(g.log.length>12)g.log.shift();}
  function card(id){return byId[id];}
  function sideOf(g,who){return typeof who==='string'?g.players[who]:who;}
  function other(who){return who==='player'?'ai':'player';}
  function laneBonus(c,lane){return c.suit===LANES[lane].suit?1:0;}
  function attackOf(unit){return unit.atk+unit.tempAtk;}
  function attackInLane(unit,lane){return attackOf(unit)+laneBonus(card(unit.cardId),lane);}
  function makeUnit(c){return {cardId:c.id,name:c.name,suit:c.suit,atk:c.atk,hp:c.hp,maxHp:c.hp,tempAtk:0,keyword:c.keyword,ward:c.keyword==='Ward',stunned:false,playedRound:0};}
  function legalLanes(g,who,cardId){const key=typeof who==='string'?who:'player',p=sideOf(g,who),c=card(cardId);if(!c||p.energy<c.cost)return[];if(c.type==='CREATURE')return p.board.map((u,i)=>u?null:i).filter(i=>i!==null);if(c.target==='lane'){const enemy=g.players[other(key)].board;return LANES.map(x=>x.id).filter(i=>c.spell==='blast'?Boolean(enemy[i]):c.spell==='sweep'?Boolean(enemy[i]||p.board[i]):true);}if(c.target==='ally')return p.board.map((u,i)=>u?i:null).filter(i=>i!==null);if(c.target==='enemy')return g.players[other(key)].board.map((u,i)=>u?i:null).filter(i=>i!==null);return [0];}
  function play(g,who,handIndex,lane=0){const p=sideOf(g,who),key=typeof who==='string'?who:'player',opp=g.players[other(key)];if(g.winner||key!==g.active||handIndex<0||handIndex>=p.hand.length)return {ok:false,reason:'Not a legal turn.'};const id=p.hand[handIndex],c=card(id);if(!c||p.energy<c.cost)return {ok:false,reason:'Not enough energy.'};if(!legalLanes(g,key,id).includes(lane))return {ok:false,reason:'That target is not available.'};p.hand.splice(handIndex,1);p.energy-=c.cost;
    if(c.type==='CREATURE'){const u=makeUnit(c);u.playedRound=g.round;p.board[lane]=u;g.stats.creatures+=key==='player'?1:0;log(g,`${c.name} takes ${LANES[lane].name}.`);if(c.keyword==='Rally')p.board.forEach((x,i)=>{if(x&&i!==lane)x.tempAtk++;});}
    else resolveSpell(g,key,c,lane);
    return {ok:true,card:c,lane};}
  function damageUnit(g,who,lane,amount,source='creature'){const u=g.players[who].board[lane];if(!u||amount<=0)return {dealt:0,died:false};if(u.ward){u.ward=false;log(g,`${u.name}’s Ward turns aside the blow.`);return {dealt:0,died:false,warded:true};}const dealt=Math.max(1,amount-(source==='creature'&&u.keyword==='Guard'?1:0));u.hp-=dealt;const died=u.hp<=0;if(died){g.players[who].board[lane]=null;g.players[who].discard.push(u.cardId);if(u.keyword==='Blast'){const foe=who==='player'?'ai':'player';g.players[foe].life-=2;log(g,`${u.name} bursts for 2 hero damage.`);}}return {dealt,died};}
  function resolveSpell(g,who,c,lane){const p=g.players[who],opp=g.players[other(who)],ally=p.board[lane],foe=opp.board[lane];switch(c.spell){case'blast':if(foe){damageUnit(g,other(who),lane,c.amount,'spell');log(g,`${c.name} sears ${foe.name} for ${c.amount}.`);}break;case'heal':p.life=Math.min(p.maxLife,p.life+c.amount);log(g,`${c.name} restores ${c.amount} life.`);break;case'buff':if(ally){ally.atk+=c.amount;ally.hp+=c.amount;ally.maxHp+=c.amount;log(g,`${ally.name} is strengthened.`);}break;case'drawbuff':draw(g,p);p.board.forEach(u=>{if(u)u.tempAtk+=c.amount;});log(g,`${c.name} draws a card and rallies the line.`);break;case'stun':if(foe){foe.stunned=true;log(g,`${foe.name} is held in still water.`);}break;case'sacrifice':if(ally){p.board[lane]=null;p.discard.push(ally.cardId);if(foe)damageUnit(g,other(who),lane,c.amount,'spell');else{opp.life-=c.amount;if(who==='player')g.stats.damage+=c.amount;}log(g,`${ally.name} is spent; ${c.amount} damage answers.`);}break;case'sweep':for(const side of [who,other(who)])if(g.players[side].board[lane])damageUnit(g,side,lane,c.amount,'spell');log(g,`Moonwash sweeps ${LANES[lane].name}.`);break;}}
  function resolveCombat(g){const events=[];for(let lane=0;lane<3;lane++){const a=g.players.player.board[lane],b=g.players.ai.board[lane];if(a&&b){const da=a.stunned?0:attackInLane(a,lane),db=b.stunned?0:attackInLane(b,lane);if(da)events.push({type:'strike',lane,attacker:'player',target:b.name,damage:da});if(db)events.push({type:'strike',lane,attacker:'ai',target:a.name,damage:db});if(!da&&!db)events.push({type:'stun',lane});const bHp=b.hp,aHp=a.hp;const ra=da?damageUnit(g,'ai',lane,da):{dealt:0,died:false},rb=db?damageUnit(g,'player',lane,db):{dealt:0,died:false};if(ra.died&&a.keyword==='Pierce'){const excess=Math.max(0,da-bHp);g.players.ai.life-=excess;if(g.stats)g.stats.damage+=excess;}if(rb.died&&b.keyword==='Pierce')g.players.player.life-=Math.max(0,db-aHp);}
      else if(a&&!b&&!a.stunned){const d=attackInLane(a,lane);g.players.ai.life-=d;events.push({type:'hero',lane,attacker:'player',damage:d});if(a.keyword==='Drain')g.players.player.life=Math.min(g.players.player.maxLife,g.players.player.life+d);if(g.stats)g.stats.damage+=d;}
      else if(b&&!a&&!b.stunned){const d=attackInLane(b,lane);g.players.player.life-=d;events.push({type:'hero',lane,attacker:'ai',damage:d});if(b.keyword==='Drain')g.players.ai.life=Math.min(g.players.ai.maxLife,g.players.ai.life+d);}
    }
    for(const side of ['player','ai'])for(const u of g.players[side].board)if(u){u.stunned=false;u.tempAtk=0;}
    g.stats.rounds=Math.max(g.stats.rounds,g.round);checkWinner(g);return events;}
  function checkWinner(g){const p=g.players.player.life,a=g.players.ai.life;if(p<=0&&a<=0)g.winner='ai';else if(a<=0)g.winner='player';else if(p<=0)g.winner='ai';else if(g.round>=10){g.winner=p>a?'player':'ai';}if(g.winner){g.phase='ended';g.stats.damage=Math.max(g.stats.damage,24-g.players.ai.life);}return g.winner;}
  function startRound(g){if(g.winner)return;g.round++;g.active='player';g.phase='player';g.maxEnergy=Math.min(8,g.round+2);for(const who of ['player','ai']){const s=g.players[who];s.energy=g.maxEnergy;draw(g,s,who==='ai'&&g.difficulty==='Warlord'?3:2);}g.energy=g.players.player.energy;}
  function endTurn(g){if(g.winner)return[];g.active='ai';g.phase='ai';aiTurn(g);const events=resolveCombat(g);if(!g.winner)startRound(g);return events;}
  function evalPlay(g,who,index,lane){const p=g.players[who],opp=g.players[other(who)],c=card(p.hand[index]);let score=0;if(c.type==='CREATURE'){const enemy=opp.board[lane],friend=p.board[lane];if(!enemy)score+=9+Math.min(attackOf(makeUnit(c)),8)*1.5;else score+=6;if(friend)score-=100;score+=laneBonus(c,lane)*2;if(enemy&&c.atk>=enemy.hp)score+=5;if(enemy&&enemy.keyword==='Drain')score+=4;if(enemy&&enemy.keyword==='Pierce')score+=3;if(c.keyword==='Guard'&&opp.board[lane])score+=3;if(c.keyword==='Rally'&&p.board.some(Boolean))score+=4;score+=Math.min(c.hp,7)*.4;}
    else {const target=lane;switch(c.spell){case'blast':score+=opp.board[lane]?8+c.amount: -30; if(opp.board[lane]&&c.amount>=opp.board[lane].hp)score+=5;break;case'heal':score+=(p.maxLife-p.life>3)?9:1;break;case'buff':score+=p.board[lane]?8:-30;break;case'drawbuff':score+=5;break;case'stun':score+=opp.board[lane]?8:-30;break;case'sacrifice':score+=p.board[lane]?(opp.board[lane]?9:2):-30;break;case'sweep':score+=opp.board[lane]?6:-30;}}
    if(c.type==='CREATURE'&&opp.board[lane]&&!p.board[lane])score+=13; // block the open lane that is currently bleeding
    if(opp.life<=Math.max(0,c.atk||c.amount))score+=50;score-=Math.max(0,c.cost-3)*.18;return score;}
  function bestMove(g,who){const p=g.players[who];let best=null;for(let i=0;i<p.hand.length;i++){const c=card(p.hand[i]);if(c.cost>p.energy)continue;for(const lane of legalLanes(g,who,c.id)){const score=evalPlay(g,who,i,lane);if(!best||score>best.score)best={index:i,lane,score};}}return best;}
  function aiTurn(g,who='ai'){const p=g.players[who];p.energy=g.maxEnergy;let count=0;while(p.energy>0&&count++<10){let move=bestMove(g,who);if(!move)break;if(g.difficulty==='Squire'&&count%3===0){const choices=[];for(let i=0;i<p.hand.length;i++)for(const lane of legalLanes(g,who,p.hand[i]))choices.push({index:i,lane,score:evalPlay(g,who,i,lane)});choices.sort((a,b)=>b.score-a.score);if(choices[1])move=choices[1];}play(g,who,move.index,move.lane);}}
  function redraw(g){if(!g.redrawAvailable||g.round!==1||g.stats.creatures||g.active!=='player')return false;const p=g.players.player;p.deck.push(...p.hand);p.hand=[];shuffle(p.deck,g._random);draw(g,p,5);g.redrawAvailable=false;log(g,'The Tidecaller redraws their opening hand.');return true;}
  function createDemoState(kind='table',seed=44){
    const g=newGame(seed,'Knight');g.round=5;g.phase='player';g.active='player';g.maxEnergy=7;g.players.player.life=17;g.players.ai.life=13;g.players.player.energy=7;g.players.ai.energy=7;g.stats={rounds:4,damage:11,creatures:8};
    const scriptedPlayer=['cinderhorn-ram','lantern-eel','foamling-scout','cinder-surge','thorn-claim','blueglass-manta','caldera-colossus'];
    const p=g.players.player, pDeck=p.deck.concat(p.hand);p.hand=[];p.deck=pDeck.slice(0,23).concat(scriptedPlayer.slice().reverse());draw(g,p,7);
    play(g,'player',0,0);play(g,'player',0,2);
    const scriptedAI=['crown-of-cinders','static-wisp','coal-sworn-acolyte'], ai=g.players.ai, aiDeck=ai.deck.concat(ai.hand);ai.hand=[];ai.deck=aiDeck.slice(0,27).concat(scriptedAI.slice().reverse());draw(g,ai,3);
    g.active='ai';play(g,'ai',0,0);play(g,'ai',0,1);play(g,'ai',0,2);draw(g,ai,5);
    g.players.ai.board[0].hp=4;g.players.player.board[2].hp=1;g.players.ai.energy=2;g.players.player.energy=4;g.active='player';g.phase='player';
    g.players.player.deckCount=12;g.players.ai.deckCount=15;
    g.log=['The Tidecaller holds the Ashen Bridge.','Cinderhorn Ram charged for 4 damage to the Warden.','Lantern Eel keeps the Sunken Court.','Crown of Cinders bears a fresh wound.'];
    if(kind==='win'){g.winner='player';g.phase='ended';g.round=7;g.players.ai.life=0;g.stats={rounds:7,damage:29,creatures:13};}
    if(kind==='loss'){g.winner='ai';g.phase='ended';g.round=8;g.players.player.life=0;g.players.ai.life=9;g.stats={rounds:8,damage:15,creatures:11};}
    return g;
  }
  function simulate(seed=1,difficulty='Knight',maxRounds=10){const g=newGame(seed,difficulty);let guard=0;while(!g.winner&&guard++<maxRounds){g.active='player';g.players.player.energy=g.maxEnergy;aiTurn(g,'player');endTurn(g);}if(!g.winner){g.round=maxRounds;checkWinner(g);}return g;}
  return {SUITS,LANES,KEYWORDS,roster,spells,ALL_CARDS,card,rng,shuffle,newGame,draw,legalLanes,play,damageUnit,resolveCombat,checkWinner,startRound,endTurn,aiTurn,bestMove,redraw,createDemoState,simulate,laneBonus,attackOf,attackInLane};
});
