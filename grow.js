// 育つ どうぶつと いえ の絵と 数え方。index.html が window.otoGrow として使う
window.otoGrow=(()=>{
const INK='#3b2b2e';
const ringOf=(n,rx,ry,r,cy)=>Array.from({length:n},(_,i)=>{const a=i/n*Math.PI*2;return`<circle cx="${(125+rx*Math.cos(a)).toFixed(1)}" cy="${(cy+ry*Math.sin(a)).toFixed(1)}" r="${r}"/>`}).join('');
const SIZE=[.7,.8,.9,1,1.07];
function faceOf(f,st){
  const r=[7.5,6.8,6.2,5.5,5.5][st],y=[103,101,99,98,98][st],w=`fill="none" stroke="${INK}" stroke-linecap="round"`;
  return(f==='joy'?`<path d="M95 ${y+3}q8-11 16 0M139 ${y+3}q8-11 16 0" ${w} stroke-width="4"/>`:f?`<g fill="${INK}"><circle cx="103" cy="${y}" r="${r}"/><circle cx="147" cy="${y}" r="${r}"/></g><g fill="#fff"><circle cx="105.500" cy="${y-2}" r="${r*.36}"/><circle cx="149.500" cy="${y-2}" r="${r*.36}"/></g>`:`<path d="M96 ${y}q7 6 14 0M140 ${y}q7 6 14 0" ${w} stroke-width="3.500"/>`)
  +`<g fill="#ff9e9e"><ellipse cx="90" cy="113" rx="9" ry="6"/><ellipse cx="160" cy="113" rx="9" ry="6"/></g><path d="M116 114q4.500 6 9 0q4.500 6 9 0" ${w} stroke-width="3"/>`;
}
const HEAD={
 a(st,f){ // ひつじ：毛が ふえて、さいごに つの
  const w=[null,[10,44,37,15,92],[11,49,42,19,90],[11,54,46,23,88],[12,57,49,26,87]][st];
  const ear=[[62,92,20,11],[64,96,19,10],[65,96,19,10],[66,96,19,10],[64,112,17,9]][st];
  const horn=x=>`<g transform="${x?'translate(250 0) scale(-1 1)':''}" fill="none" stroke-linecap="round"><path d="M86 66C52 52 32 74 42 94c7 13 26 10 25-4" stroke="#c08a58" stroke-width="15"/><path d="M80 64C54 56 40 74 47 90" stroke="#dcae7e" stroke-width="5"/></g>`;
  return(w?`<g fill="#fffaf2">${ringOf(...w)}<ellipse cx="125" cy="${w[4]}" rx="${w[1]}" ry="${w[2]}"/></g>`:'')
  +`<g fill="#eab89b"><ellipse cx="${ear[0]}" cy="${ear[1]}" rx="${ear[2]}" ry="${ear[3]}" transform="rotate(-18 ${ear[0]} ${ear[1]})"/><ellipse cx="${250-ear[0]}" cy="${ear[1]}" rx="${ear[2]}" ry="${ear[3]}" transform="rotate(18 ${250-ear[0]} ${ear[1]})"/></g>`
  +(st===4?horn(0)+horn(1):'')+`<ellipse cx="125" cy="102" rx="50" ry="42" fill="#f8d3ba"/><g fill="#fffaf2">${st?`<circle cx="103" cy="64" r="${[0,12,15,17,18][st]}"/><circle cx="125" cy="58" r="${[0,15,17,19,20][st]}"/><circle cx="147" cy="64" r="${[0,12,15,17,18][st]}"/>`:'<circle cx="114" cy="62" r="8"/><circle cx="125" cy="57" r="10"/><circle cx="136" cy="62" r="8"/>'}</g>`+faceOf(f,st)},
 b(st,f){ // ライオン：たてがみが のびる
  const w=[null,[12,46,40,11,98],[12,51,45,16,96],[12,56,50,20,94],[12,57,51,20,94]][st];
  return(st===4?`<g fill="#d06f2c">${ringOf(14,68,60,19,92)}</g>`:'')+(w?`<g fill="#f2934a">${ringOf(...w)}<ellipse cx="125" cy="${w[4]}" rx="${w[1]}" ry="${w[2]}"/></g>`:'')
  +`<g fill="#ffd98c"><circle cx="86" cy="62" r="15"/><circle cx="164" cy="62" r="15"/><ellipse cx="125" cy="100" rx="51" ry="44"/></g><g fill="#f2934a"><circle cx="86" cy="62" r="7"/><circle cx="164" cy="62" r="7"/>${st?'':'<path d="M117 60q-3-14 6-17q-1 7 4 8q2-6 8-6q-2 6 0 15z"/>'}</g>`
  +faceOf(f,st)+`<path d="M119 106h12q1 0 0 1.500l-5 5q-1 1-2 0l-5-5q-1-1.500 0-1.500z" fill="${INK}"/>`}};
const TOP={a:[47,40,29,19,12],b:[43,47,35,24,13]};
const ITEM={
 flower:k=>`<g transform="translate(80 62)"><g fill="${k==='a'?'#ff9bb0':'#fff'}">${[0,72,144,216,288].map(a=>`<circle cx="0" cy="-9" r="7.500" transform="rotate(${a})"/>`).join('')}</g><circle r="5.500" fill="#ffc22e"/></g>`,
 hat:(k,st)=>{const y=TOP[k][st]+22,c=k==='a'?['#4f9fd0','#cfe8f7']:['#d9506a','#ffdfe3'];return`<g transform="translate(125 ${y})"><path d="M-31 0C-31-40 31-40 31 0Z" fill="${c[0]}"/><rect x="-36" y="-8" width="72" height="15" rx="7.500" fill="${c[1]}"/><circle cy="-31" r="9" fill="${c[1]}"/></g>`},
 balloon:k=>`<path d="M212 146C222 124 208 104 216 78" fill="none" stroke="${INK}" stroke-width="2"/><ellipse cx="217" cy="46" rx="23" ry="27" fill="${k==='a'?'#7cc6ea':'#ff8c94'}"/><path d="M212 78l5-7 5 7z" fill="${k==='a'?'#7cc6ea':'#ff8c94'}"/><ellipse cx="209" cy="37" rx="5" ry="8" fill="#fff" opacity=".6"/>`,
 wheel:()=>`<path d="M36 148L32 82" stroke="#b98a5a" stroke-width="5" stroke-linecap="round"/><g transform="translate(32 74)">${['#ffd04f','#7ccba0','#ffd04f','#7ccba0'].map((c,i)=>`<path d="M0 0C-4-14 6-27 20-24C20-12 12-2 0 0Z" fill="${c}" transform="rotate(${i*90})"/>`).join('')}<circle r="4.500" fill="${INK}"/></g>`};
const ITEMS=['おはな','ふうせん','ぼうし','かざぐるま'];
const scale=(st,s)=>`<g transform="translate(125 148) scale(${SIZE[st]}) translate(-125 -148)">${s}</g>`;
const PETS=(k,st,it=0,f=true)=>(it>3?ITEM.wheel():'')+scale(st,HEAD[k](st,f)+(it>2?ITEM.hat(k,st):'')+(it>0?ITEM.flower(k):''))+(it>1?ITEM.balloon(k):'');
// いえ：もらうたびに 0 テント → 5 おおきな いえ。x 34〜154、じめんは y160（カードで かくれる）
const HOUSE=(k,n)=>{
 const R=k==='a'?'#d9566b':'#ee7a3a',D=k==='a'?'#b23f54':'#c95f26',W='#fff8ea',S='#f3e3cb',B='#9a6a45',G='#ffd76b',L='#66b487';
 const roof=(x,y,w,h,o=8)=>`<path d="M${x-o} ${y}L${x+w/2} ${y-h}L${x+w+o} ${y}Z" fill="${R}" stroke="${R}" stroke-width="6" stroke-linejoin="round"/>`;
 const wall=(x,y,w,c=W)=>`<rect x="${x}" y="${y}" width="${w}" height="${164-y}" fill="${c}"/>`;
 const win=(x,y,s=17)=>`<rect x="${x}" y="${y}" width="${s}" height="${s}" rx="4" fill="${G}" stroke="${B}" stroke-width="2.500"/><path d="M${x+s/2} ${y}v${s}M${x} ${y+s/2}h${s}" stroke="${B}" stroke-width="2"/>`;
 const door=(x,h=34,w=21)=>`<path d="M${x} 164V${152-h+10}a${w/2} ${w/2} 0 0 1 ${w} 0V164Z" fill="${B}"/><circle cx="${x+w-5}" cy="${152-h/2+4}" r="1.800" fill="${G}"/>`;
 const chim=(x,y)=>`<rect x="${x}" y="${y}" width="13" height="30" rx="2" fill="${D}"/><g fill="#fff" opacity=".85"><circle cx="${x+8}" cy="${y-9}" r="5"/><circle cx="${x+15}" cy="${y-19}" r="7"/></g>`;
 const bed=(x,m)=>Array.from({length:m},(_,i)=>`<path d="M${x+i*11} 156v-11" stroke="${L}" stroke-width="3"/><circle cx="${x+i*11}" cy="143" r="4.800" fill="${i%2?'#fff':'#ff8fa3'}"/><circle cx="${x+i*11}" cy="143" r="1.700" fill="${G}"/>`).join('');
 const tree=(x,s)=>`<rect x="${x-3}" y="${156-26*s}" width="6" height="${26*s+6}" fill="${B}"/><circle cx="${x}" cy="${156-38*s}" r="${18*s}" fill="${L}"/>`;
 const flag=(x,y)=>`<path d="M${x} ${y}v-20" stroke="${B}" stroke-width="3" stroke-linecap="round"/><path d="M${x} ${y-20}l17 6-17 6z" fill="${G}"/>`;
 return[
  ()=>`<path d="M44 162L94 88l50 74z" fill="${R}" stroke="${R}" stroke-width="5" stroke-linejoin="round"/><path d="M94 90v72H72z" fill="${D}"/><path d="M94 90l24 72H72z" fill="#fff3d6"/><path d="M94 92L104 162H84z" fill="${B}"/>`,
  ()=>wall(60,112,68)+roof(60,112,68,32)+door(68)+win(100,122),
  ()=>chim(116,66)+wall(50,106,88)+roof(50,106,88,40)+door(83)+win(58,120)+win(113,120)+bed(47,3)+bed(118,3),
  ()=>chim(118,38)+wall(48,72,92)+`<rect x="44" y="110" width="100" height="6" rx="3" fill="${D}"/>`+roof(48,72,92,38)+door(83)+win(57,122)+win(114,122)+win(62,82)+win(109,82)+bed(47,3)+bed(118,3),
  ()=>tree(42,1.1)+chim(94,32)+wall(54,72,64)+wall(112,58,34,S)+`<rect x="52" y="110" width="94" height="6" rx="3" fill="${D}"/>`+roof(54,72,64,34,6)+roof(112,58,34,34,5)+flag(129,24)+door(75)+win(100-2,122,14)+win(121,122)+win(60,84)+win(92,84)+win(121,74)+bed(58,2)+bed(104,4),
  ()=>tree(38,1)+wall(42,60,30,S)+wall(120,60,30,S)+wall(66,48,60)+`<rect x="40" y="108" width="112" height="6" rx="3" fill="${D}"/>`+roof(42,60,30,34,4)+roof(120,60,30,34,4)+roof(66,48,60,30,5)+flag(57,26)+flag(135,26)+flag(96,18)+door(83,38,26)+win(48,72)+win(126,72)+win(48,122)+win(126,122)+win(73,62)+win(102,62)+win(88,86,15)+bed(70,1)+bed(122,1)+bed(48,2)+bed(136,2)
 ][n]()};
const HOMES=['テント','ちいさな いえ','えんとつの いえ','2かいだて','とうの ある いえ','おおきな おうち'];
// ばめん：左に いえ、右に どうぶつ（幅372）。家のものさし・体のものさし・持ち物のものさし は 回数
const STEP={home:[1,3,6,12,20],body:[2,5,10,20],item:[1,3,6,10]};
const lvOf=(n,t)=>t.filter(x=>n>=x).length;
// 記録から 育ちを 数える（保存は しない）。家＝くれた人ごと、体と持ち物＝1日に1回ずつ
function countOf(rows){
  const h=new Set(),b=new Set(),u=new Set();
  for(const e of rows){if(e.type==='got')h.add(e.date+'|'+e.name);if(e.type==='use')u.add(e.date);if(e.type!=='out')b.add(e.date+e.type)}
  const n={home:h.size,body:b.size,item:u.size},r={};
  for(const k in n){const lv=lvOf(n[k],STEP[k]),to=STEP[k][lv],from=STEP[k][lv-1]||0;r[k]={n:n[k],lv,left:to?to-n[k]:0,part:to?(n[k]-from)/(to-from):1}}
  return r;
}
const SCENE=(k,g,f)=>`<circle class="halo" cx="255" cy="110" r="92"/>`+(g.item.lv>3?`<g transform="translate(-6 34) scale(.82)">${ITEM.wheel()}</g>`:'')+`<g class="hs">${HOUSE(k,g.home.lv)}</g><g transform="translate(130 12)">${PETS(k,g.body.lv,Math.min(3,g.item.lv),f)}</g>`;
const BUST=(k,g,f)=>HEAD[k](g.body.lv,f)+(g.item.lv>2?ITEM.hat(k,g.body.lv):'')+(g.item.lv?ITEM.flower(k):'');
return{HOUSE,HOMES,ITEMS,SIZE,STEP,countOf,SCENE,BUST,PETS,SOLO:(k,g,f)=>'<circle class="halo" cx="125" cy="98" r="96"/>'+PETS(k,g.body.lv,0,f)};
})();
