function initSiege(){
 const n=getNode(battle.node);
 battle.siege=n.type==='town'&&!battle.enemyHero&&townData(n).level.wall?{walls:[6,15,24,33,42],tower:2,last:0,shot:0}:null;
 if(battle.siege){const foes=battle.units.filter(u=>u.enemy);foes.forEach((u,i)=>u.at=[25,17,35,7][i])}
}
function wallAt(i){return battle.siege?.walls.includes(i)}
function fireCatapult(){
 const s=battle?.siege;if(!s||battle.busy||actor().enemy||s.last===battle.round)return;
 s.last=battle.round;
 if(s.walls.length){let i=s.walls.includes(24)?24:s.walls[0];s.walls=s.walls.filter(j=>j!==i);$('battleLog').textContent='Катапульта пробила укрепление!'}
 else if(s.tower){s.tower--;$('battleLog').textContent='Катапульта разрушила башню.'}
 paintField();
}
function towerShot(){
 const s=battle.siege;if(!s||!s.tower||s.shot===battle.round)return;
 s.shot=battle.round;
 const victims=living().filter(u=>!u.enemy).sort((a,b)=>b.hp-a.hp);
 if(victims.length){const v=victims[0];v.hp=Math.max(.1,v.hp-s.tower*5);$('battleLog').textContent='Башни обстреляли '+v.name}
}
$('catapult').onclick=fireCatapult;
