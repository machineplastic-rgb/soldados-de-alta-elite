// Mapa del juego en 3 zonas: bosque largo -> cueva con 3 alturas -> bosque final.
// Los bosques se montan encadenando tramos (se pueden repetir); cada tramo trae su terreno medido.
window.ZONAS=(function(){
const S=527.8125,W=645;                    // paso entre tramos y ancho de cada tramo (unidades del juego)
// terreno medido sobre el panorama original de 8 tramos
const TERR0=[[0,226],[100,228],[150,238],[200,250],[250,262],[300,276],[340,291],[450,293],[520,291],[580,270],[640,248],[720,242],[745,262],[775,280],[850,284],[880,292],[1000,292],[1050,288],[1100,285],[1180,286],[1300,296],[1400,294],[1440,276],[1480,264],[1530,254],[1600,262],[1690,266],[1710,258],[1760,254],[1830,256],[1900,250],[1940,248],[1990,248],[2060,255],[2130,262],[2228,262],
 [2290,274],[2340,282],[2500,284],[2600,285],[2680,288],[2760,298],[2850,303],[3000,304],[3300,305],[3500,303],[3620,300],[3700,296],[3800,291],[3900,289],[4100,286],[4200,284],[4340,284]];
const HIGH_B3=[[1130,252],[1200,215],[1250,188],[1300,166],[1350,152],[1450,148],[1505,152]];     // tronco caído (tramo b3)
const HIGH_COPAS=[[2290,228],[2330,208],[2360,200],[2440,204],[2500,200],[2540,190],[2580,178]];   // tronco caído (copas)
const SRC={b1:0,b2:1,b3:2,b4:3,copas:4,aldea:5,aldeaf:6,boca:7};
function ly(p,x){if(x<=p[0][0])return p[0][1];for(let i=1;i<p.length;i++)if(x<=p[i][0]){const a=p[i-1],b=p[i];return a[1]+(b[1]-a[1])*(x-a[0])/(b[0]-a[0])}return p[p.length-1][1]}

const PLANO={base1:294,base2:298};          // tramos de la base: suelo llano
function bosque(tramos,o){
 const n=tramos.length,terr=[],plats=[],bg=[],waters=[],X=(t,l)=>t*S+l;
 tramos.forEach((name,i)=>{
  const flip=name[0]==='-',k=flip?name.slice(1):name,off=(SRC[k]||0)*S,lo=i?40:0,hi=i<n-1?S:W;
  bg.push({img:k,x:i*S,w:W,h:360,flip,fade:i?W-S:0});
  // trozo de terreno de este tramo (espejado si el tramo va al revés)
  const a=flip?W-hi:lo,b=flip?W-lo:hi;
  let pts=[[a,ly(TERR0,off+a)]].concat(TERR0.filter(q=>q[0]>off+a&&q[0]<off+b).map(q=>[q[0]-off,q[1]]),[[b,ly(TERR0,off+b)]]);
  if(flip)pts=pts.map(q=>[W-q[0],q[1]]).reverse();
  if(PLANO[k])pts=[[lo,PLANO[k]],[hi,PLANO[k]]];
  pts.forEach(q=>terr.push([i*S+q[0],q[1]]));
  if(k==='b3')plats.push(HIGH_B3.map(q=>[q[0]-off+i*S,q[1]]));
  if(k==='copas')plats.push(HIGH_COPAS.map(q=>[q[0]-off+i*S,q[1]]));
  if(k==='b4')waters.push(i*S-off);       // desplazamiento de la cascada respecto a la original
 });
 const w=(n-1)*S+W,gy=x=>ly(terr,x);
 const enemies=o.enemies.map(([t,l,beige,big])=>({x:X(t,l),beige,big}));
 const bases=tramos.map((n,i)=>/base/.test(n)?i:-1).filter(i=>i>=0),base=bases.length?[X(bases[0],60),X(bases[bases.length-1],W)]:null;
 const items=o.items.map(([t,l,type,alto])=>{const x=X(t,l);let y=gy(x);
  if(alto)plats.forEach(p=>{if(x>=p[0][0]&&x<=p[p.length-1][0])y=ly(p,x)});      // sobre el tronco
  return {x,y,type}});
 return {name:o.name,w,h:360,terr,plats,bg,waters,enemies,items,fg:true,base,
  start:o.start,exit:o.exit(w,X),boss:o.boss?{x:o.boss(w,X)}:null};
}

// ---------- zona 1: bosque (11 tramos) y el jefe a la entrada de la cueva ----------
const Z1=bosque(['b1','b2','b3','b4','b2','b3','copas','aldea','aldeaf','aldea','boca'],{
 name:'EL BOSQUE',start:80,
 enemies:[[1,112,1],[1,372,1],[2,325,1],[3,66,1],[3,437,0],[4,200,1],[4,430,1],[5,330,1],[6,270,0],[7,180,0],[8,120,0],[8,420,0],[9,230,0]],
 items:[[2,145,'ammo'],[2,330,'medal',1],[3,117,'medkit'],[4,300,'ammo'],[5,300,'medal',1],[6,60,'medkit'],[6,300,'medal',1],[7,400,'ammo'],[9,60,'ammo'],[9,300,'medkit']],
 boss:(w,X)=>X(10,306),
 exit:(w,X)=>X(10,515)});                  // la boca negra de la cueva

// ---------- zona 2: la cueva, tres caminos (arriba, medio y abajo) ----------
const CW=4400,CH=640,SUELO=565,MEDIO=410,ALTO=255;
const cave=(function(){
 const flat=(x0,x1,y)=>[[x0,y],[x1,y]];
 const medio=[[0,430],[430,740],[900,1280],[1620,2060],[2200,2700],[2920,3360],[3520,3900],[4060,4400]].map(p=>flat(p[0],p[1],MEDIO));
 const alto=[[560,900],[1060,1480],[1840,2300],[2620,3100],[3240,3640],[3880,4200]].map(p=>flat(p[0],p[1],ALTO));
 const bg=[],TW=1146.7,PASO=1020;
 for(let i=0;i*PASO<CW;i++)bg.push({img:'cueva',x:i*PASO,w:TW,h:CH,flip:!!(i&1),fade:i?TW-PASO:0});
 const en=(x,y,x0,x1,beige)=>({x,y,x0,x1,beige:beige||0});
 const it=(x,y,type)=>({x,y,type});
 return {name:'LA CUEVA',w:CW,h:CH,terr:[[0,SUELO],[CW,SUELO]],plats:medio.concat(alto),bg,waters:[],fg:false,dark:true,
  start:70,startY:MEDIO,exit:CW-50,boss:null,
  enemies:[en(980,SUELO,560,1300,1),en(1120,MEDIO,900,1280,1),en(1360,ALTO,1060,1480),en(1760,SUELO,1500,2100),en(2480,MEDIO,2200,2700),en(2420,SUELO,2200,2800,1),en(2900,ALTO,2620,3100),en(3200,SUELO,2950,3500),en(3220,MEDIO,2920,3360),en(3860,SUELO,3600,4150)],
  items:[it(840,ALTO,'medal'),it(1420,ALTO,'medal'),it(1440,SUELO,'medal'),it(2100,ALTO,'medal'),it(2060,SUELO,'medal'),it(3040,ALTO,'medal'),it(2760,SUELO,'medal'),it(3600,ALTO,'medal'),it(4160,ALTO,'medal'),
   it(660,SUELO,'ammo'),it(1200,ALTO,'medkit'),it(1900,MEDIO,'ammo'),it(2250,ALTO,'ammo'),it(2600,SUELO,'medkit'),it(3300,ALTO,'ammo'),it(3750,MEDIO,'medkit')]};
})();

// ---------- zona 3: salida de la cueva, más bosque y el jefe otra vez ----------
const Z3=bosque(['-boca','b4','b3','b2','copas','base1','base2','-base1','aldeaf','aldea'],{
 name:'EL BOSQUE PROFUNDO',start:140,
 // bosque, base abandonada (con el gigante en medio del patio) y camino al jefe
 enemies:[[1,350,1],[2,150,1],[2,450,0],[3,250,1],[3,500,0],[4,200,0],[4,430,1],
  [5,150,0],[5,330,1],[5,480,0],[6,120,0],[6,300,1],
  [7,330,0,1],
  [8,150,0],[8,300,1]],
 items:[[1,200,'ammo'],[2,300,'medal',1],[3,100,'medkit'],[4,300,'medal',1],[4,480,'ammo'],[5,250,'medal'],[5,420,'medkit'],[6,200,'ammo'],[6,420,'medal'],[7,20,'ammo'],[7,80,'medkit'],[7,520,'medal'],[8,60,'ammo'],[8,380,'medkit'],[8,450,'ammo']],
 boss:(w)=>w-300,
 exit:(w)=>w-60});

return [Z1,cave,Z3];
})();
