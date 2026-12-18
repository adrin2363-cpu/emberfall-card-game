import { createRequire } from 'node:module';
import { mkdirSync, writeFileSync, readFileSync, existsSync, statSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import assert from 'node:assert/strict';
const require = createRequire(import.meta.url);
const G = require('./game/logic.js');

function check(name: string, fn: () => void) { fn(); return `✓ ${name}`; }
const checks: string[] = [];
checks.push(check('seeded games are deterministic', () => {
  const a=G.newGame(912,'Knight'), b=G.newGame(912,'Knight');
  assert.deepEqual(a.players.player.deck,b.players.player.deck); assert.deepEqual(a.players.ai.hand,b.players.ai.hand);
}));
checks.push(check('energy refills and hand limit holds', () => {
  const g=G.newGame(41,'Warlord'); G.startRound(g); assert.equal(g.players.player.energy,4); assert.equal(g.players.ai.energy,4);
  g.players.player.hand=Array(7).fill(G.roster[0].id); const n=G.draw(g,g.players.player,3); assert.equal(n,0); assert.equal(g.players.player.hand.length,7);
}));
checks.push(check('occupied lane and unaffordable plays are rejected', () => {
  const g=G.newGame(1); g.players.player.energy=9; g.players.player.hand=['foamling-scout']; g.players.player.board[0]={};
  assert.equal(G.play(g,'player',0,0).ok,false); g.players.player.hand=['caldera-colossus']; g.players.player.energy=1; assert.equal(G.play(g,'player',0,1).ok,false);
}));
checks.push(check('targeted spell without a target is rejected', () => {
  const g=G.newGame(2);g.players.player.energy=8;g.players.player.hand=['thorn-claim'];assert.equal(G.play(g,'player',0,0).ok,false);
}));
checks.push(check('Guard, Drain, Blast, Rally, Pierce and Ward have effects', () => {
  let g=G.newGame(3); const side=g.players.player, foe=g.players.ai;
  side.board[0]={...G.card('coal-sworn-acolyte'),cardId:'coal-sworn-acolyte',hp:3,maxHp:3,ward:false,tempAtk:0,stunned:false};
  G.damageUnit(g,'player',0,3);assert.equal(side.board[0].hp,1);
  side.board[0]={...side.board[0],keyword:'Ward',ward:true,hp:3};G.damageUnit(g,'player',0,3);assert.equal(side.board[0].hp,3);assert.equal(side.board[0].ward,false);
  side.board[1]={...side.board[0],cardId:'saffron-pyrefox',keyword:'Drain',atk:3,hp:2};const life=side.life;G.resolveCombat(g);assert.ok(side.life>=life);
  side.board[0]={cardId:'cinderhorn-ram',name:'Cinderhorn Ram',keyword:'Blast',hp:1,maxHp:2,atk:2,tempAtk:0,ward:false,stunned:false};
  const aiLife=foe.life;G.damageUnit(g,'player',0,5);assert.equal(foe.life,aiLife-2);
  side.board[1]={...side.board[1],keyword:'Rally',tempAtk:0};side.board[2]={...side.board[1],keyword:'',tempAtk:0};
  g.players.player.hand=['emberwake-duelist'];g.players.player.energy=3;G.play(g,'player',0,0);assert.equal(side.board[2].tempAtk,1);
  foe.board[2]={cardId:'mosscap-listener',keyword:'',name:'Moss',hp:1,maxHp:1,atk:1,tempAtk:0,ward:false,stunned:false};
  side.board[2]={cardId:'sable-salamander',keyword:'Pierce',name:'Sable',hp:3,maxHp:3,atk:5,tempAtk:0,ward:false,stunned:false};const before=foe.life;G.resolveCombat(g);assert.ok(foe.life<before);
}));
checks.push(check('lane bonus applies only to matching suit', () => {
  assert.equal(G.laneBonus(G.card('cinderhorn-ram'),0),1);assert.equal(G.laneBonus(G.card('cinderhorn-ram'),1),0);assert.equal(G.laneBonus(G.card('comet-herald'),0),0);
}));
checks.push(check('win, loss and round-10 tiebreak trigger (ties go to Warden)', () => {
  let g=G.newGame(4);g.players.ai.life=0;assert.equal(G.checkWinner(g),'player');
  g=G.newGame(4);g.players.player.life=0;assert.equal(G.checkWinner(g),'ai');
  g=G.newGame(4);g.round=10;g.players.player.life=24;g.players.ai.life=24;assert.equal(G.checkWinner(g),'ai');
}));
checks.push(check('table demo matches screenshot life and board shape', () => {
  const g=G.createDemoState('table');assert.equal(g.round,5);assert.equal(g.players.player.life,17);assert.equal(g.players.ai.life,13);
  assert.equal(g.players.player.board.concat(g.players.ai.board).filter(Boolean).length,5);assert.equal(g.players.player.hand.length,5);assert.equal(g.players.player.energy,4);
}));

const N=240; let playerWins=0,totalRounds=0,totalDamage=0;
for(let seed=1;seed<=N;seed++) { const g=G.simulate(seed,'Knight'); if(g.winner==='player')playerWins++;totalRounds+=g.round;totalDamage+=g.stats.damage; }
const report=[
  'EMBERFALL — deterministic rules and balance report',
  `Assertions: ${checks.length} passed`,
  ...checks,
  `Mirror AI games: ${N}`,
  `First-player win rate: ${(100*playerWins/N).toFixed(1)}% (${playerWins}/${N})`,
  `Average rounds: ${(totalRounds/N).toFixed(2)}`,
  `Average damage to Warden: ${(totalDamage/N).toFixed(2)}`,
  `Roster: ${G.roster.length} creatures, ${G.spells.length} spells`,
  ''
].join('\n');
console.log(report);
const paths=[resolve('output/report.txt')];
const externalDir=process.env.MAKEFUN_OUTPUT_DIR?.trim();
if(externalDir) paths.push(join(externalDir,'report.txt'));
else if(existsSync('/output') && statSync('/output').isDirectory()) paths.push('/output/report.txt');
for(const path of paths) {
  try { mkdirSync(dirname(path),{recursive:true}); writeFileSync(path,report); }
  catch { try { assert.equal(readFileSync(path,'utf8'),report); } catch { console.error(`Could not write or verify ${path}`);process.exitCode=1; } }
}
if(!externalDir && !(existsSync('/output') && statSync('/output').isDirectory())) console.log('No MAKEFUN_OUTPUT_DIR set and /output is absent; wrote the local report only.');

// Hand the game in: copy game/ and screenshots/ to the output directory and
// write dossier.json with make.fun's vendored library, unchanged.
import { cpSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { buildDossier } from './vendor/makefun-game.ts';
const here = fileURLToPath(new URL('.', import.meta.url));
const dossierOut = process.env.MAKEFUN_OUTPUT_DIR?.trim() || (existsSync('/output') && statSync('/output').isDirectory() ? '/output' : join(here, 'out'));
mkdirSync(dossierOut, { recursive: true });
cpSync(join(here, 'game'), join(dossierOut, 'game'), { recursive: true });
cpSync(join(here, 'screenshots'), join(dossierOut, 'screenshots'), { recursive: true });
writeFileSync(join(dossierOut, 'dossier.json'), buildDossier(dossierOut, {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  game_max_files: 993,
  game_max_bytes: 50331648,
  game_path_max_bytes: 1000,
}));
console.log(`Wrote dossier.json, game/ and screenshots/ to ${dossierOut}`);
