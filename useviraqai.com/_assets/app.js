// Coordinates use the tens digit for column and the units digit for row.
// Positive mirrors rise to the right, negative mirrors fall to the right.
const boards = [
  ['Solar Ridge',3,83,[23,21,51,53,-70],[11,42,64,72]],
  ['Glacial Pass',1,84,[-31,33,-63,64,50],[12,41,72]],
  ['Neon Heights',4,80,[-14,12,42,-40,-63],[21,52,74]],
  ['Signal Bend',2,81,[22,24,54,-51,70,33],[10,32,63]],
  ['Cold Circuit',4,82,[-34,-30,60,62,11,-52],[21,43,71]],
  ['Sky Bridge',0,83,[10,13,-43,41,71,-73,-24],[22,50,62]],
  ['Flare Point',3,84,[-13,-10,40,42,62,-64,21,-73],[31,53,70]],
  ['Polar Drift',1,80,[21,24,44,-42,-72,-70,51,-13],[30,63,81]],
  ['Afterglow',4,82,[-14,-11,31,33,-53,-50,70,72,22,-64],[20,41,61]]
];
function trace(board, angles) {
  let x=0, y=board[1], dx=1, dy=0;
  const path=[[x,y]], seen=new Set(), hits=[];
  while(true){
    x+=dx; y+=dy;
    const pos=x*10+y, state=[pos,dx,dy].join();
    if(x<0||x>8||y<0||y>4||seen.has(state)||board[4].includes(pos)){
      path.push([x-dx*.4,y-dy*.4]); break;
    }
    seen.add(state);
    if(pos===board[2]) return {path:[...path,[x,y]],hits,won:true};
    const m=angles.findIndex(a=>Math.abs(a)===pos);
    if(m>=0){
      const sign=-Math.sign(angles[m]);
      [dx,dy]=[dy*sign,dx*sign];
      hits.push(m); path.push([x,y]);
    }
  }
  return {path,hits,won:false};
}
function solution(board,angles){
  let best=null;
  for(let mask=0;mask<2**angles.length;mask++){
    const turns=angles.map((_,i)=>i).filter(i=>mask&(1<<i));
    if(best&&turns.length>=best.length) continue;
    if(trace(board,angles.map((a,i)=>turns.includes(i)?-a:a)).won) best=turns;
  }
  return best;
}
const $=q=>document.querySelector(q);
const menu=$('#menu');
menu.onclick=()=>menu.setAttribute('aria-expanded',$('nav').classList.toggle('open'));
$('nav').onclick=()=>{$('nav').classList.remove('open'); menu.setAttribute('aria-expanded','false')};
if($('canvas')) startGame();
function startGame(){
  const ctx=$('canvas').getContext('2d'), panel=$('#panel'), win=$('#win');
  const tabs=[...document.querySelectorAll('.tabs button')], cards=$('#cards');
  const studio=!!$('.studio'), hint=$('#instruction'), initial=hint.textContent;
  let index,board,angles,moves,buttons,best={};
  try{best=JSON.parse(localStorage.getItem('viraq-best'))||{}}catch{}
  const pad=n=>String(n).padStart(2,'0');
  function gallery(){
    const group=Math.floor(index/3);
    tabs.forEach((b,i)=>b.setAttribute('aria-pressed',i===group));
    $('#count').textContent=boards.filter((_,i)=>best[i]).length+' / 9 solved';
    cards.replaceChildren();
    boards.forEach(([name],i)=>{
      if(!studio&&Math.floor(i/3)!==group)return;
      const card=document.createElement('button');
      card.setAttribute('aria-pressed',i===index);
      card.innerHTML='<img alt="" src="./_assets/zone'+i%3+'.svg"><span><small>Level '+pad(i+1)+'</small><b>'+name+'</b><small>'+(best[i]?'✓ Best · '+best[i]+' moves':tabs[Math.floor(i/3)].textContent)+'</small></span><i>›</i>';
      card.onclick=()=>{load(i);panel.scrollIntoView({block:'nearest'})};
      cards.append(card);
    });
  }
  function load(i){
    index=i; board=boards[i]; angles=board[3].slice(); moves=0;
    $('#name').textContent=board[0]; $('#num').textContent=pad(i+1);
    $('#mirrors').replaceChildren();
    buttons=angles.map((a,j)=>{
      const b=document.createElement('button'),p=Math.abs(a);
      b.style.left=Math.floor(p/10)*100/9+'%'; b.style.top=p%10*20+'%';
      b.onclick=()=>{if(win.hidden){angles[j]*=-1;moves++;update()}};
      $('#mirrors').append(b);return b;
    });
    update();gallery();
  }
  function update(){
    hint.textContent=initial;
    const result=trace(board,angles);
    $('#moves').textContent=moves;
    buttons.forEach((b,k)=>{
      b.classList.remove('suggest');
      b.setAttribute('aria-label','Rotate mirror '+(k+1)+', sloping '+(angles[k]>0?'up':'down')+' to the right');
      b.disabled=result.won;
    });
    draw(result);
    $('.sr').textContent=board[0]+', '+moves+' moves. Beam touches mirrors '+(result.hits.map(n=>n+1).join(', ')||'none');
    win.hidden=!result.won;
    $('#hint').disabled=result.won;
    if(result.won){
      best[index]=Math.min(best[index]||Infinity,moves);
      try{localStorage.setItem('viraq-best',JSON.stringify(best))}catch{}
      gallery();
      $('#win p').textContent=board[0]+' · '+moves+(moves===1?' move':' moves');
      $('#win button').focus();
    }
  }
  tabs.forEach((b,i)=>b.onclick=()=>load(i*3));
  $('#reset').onclick=()=>load(index);
  $('#hint').onclick=()=>{
    const k=solution(board,angles)[0];
    buttons[k].classList.add('suggest');
    hint.textContent='Rotate the highlighted mirror.';
    $('.sr').textContent='Turn mirror '+(k+1);
  };
  $('#win button').onclick=()=>{load((index+1)%boards.length); buttons[0].focus()};
  function expand(on){
    panel.classList.toggle('expanded',on);
    document.body.classList.toggle('locked',on);
    $('#expand').setAttribute('aria-pressed',on);
  }
  $('#expand').onclick=()=>expand(!panel.classList.contains('expanded'));
  document.addEventListener('keydown',e=>{if(e.key==='Escape')expand(false)});
  function draw({path,won}){
    const c=ctx;
    c.setTransform(2,0,0,2,0,0);
    function rect(x,y,w,h,r,color){
      c.beginPath();c.roundRect(x,y,w,h,r);c.fillStyle=color;c.fill();
    }
    function line(points,color,width,glow=0){
      c.beginPath();points.forEach(([x,y])=>c.lineTo(x,y));
      c.strokeStyle=color;c.lineWidth=width;c.shadowColor=color;c.shadowBlur=glow;c.stroke();c.shadowBlur=0;
    }
    function circle(r,color){
      c.beginPath();c.arc(0,0,r,0,Math.PI*2);c.fillStyle=color;c.fill();
    }
    function at(p,fn){
      c.save(); c.translate(Math.floor(p/10)*80+40,p%10*80+40);fn();c.restore();
    }
    const bg=c.createRadialGradient(360,200,0,360,200,440);
    bg.addColorStop(0,'#232e3b');bg.addColorStop(1,'#11161e');
    rect(0,0,720,400,0,bg);
    for(let i=1;i<9;i++)line([[80*i,0],[80*i,400]],'#ffffff16',1);
    for(let j=1;j<5;j++)line([[0,80*j],[720,80*j]],'#ffffff16',1);
    for(let i=1;i<9;i++)for(let j=1;j<5;j++)rect(i*80-1.5,j*80-1.5,3,3,1,'#56606c');
    board[4].forEach(p=>at(p,()=>{
      rect(-29,-27,58,60,6,'#0e1117');rect(-28,-28,56,56,5,'#505967');
      rect(-27,-26,54,53,4,'#303944');c.clip();
      for(let d=-70;d<60;d+=14)line([[d,30],[d+60,-30]],'#242b35',7);
    }));
    const beam=path.map(([x,y])=>[x*80+40,y*80+40]);
    c.lineJoin='round';
    line(beam,'#ff291c55',15,38);line(beam,'#ff2515',6,18);line(beam,'#fff0dd',2);
    at(board[1],()=>{
      rect(-27,-20,42,44,6,'#090e15');rect(3,-11,22,22,3,'#ff341f');
      rect(-26,-22,42,44,6,'#fa422d');rect(-23,-19,36,38,4,'#ae1a10');
      line([[-10,-8],[-1,0],[-10,8]],'white',4);
    });
    at(board[2],()=>{
      c.shadowColor='#36ffab';c.shadowBlur=28;circle(23,'#48ffc0');c.shadowBlur=0;
      circle(20,'#103b36');circle(14,'#41fdb0');circle(12,'#10342f');circle(7,won?'white':'#53ffc2');
    });
    angles.forEach(a=>at(Math.abs(a),()=>{
      c.rotate(a>0?-Math.PI/4:Math.PI/4);
      rect(-33,-5,66,16,5,'#090e16');rect(-33,-8,66,16,4,'#8294a8');
      rect(-33,-8,66,12,4,'#d7eaff');rect(-29,-6,58,6,2,'white');
      rect(-26,2,52,2,1,'#93dafa');
      if(path.some(([x,y])=>10*x+y===Math.abs(a))){
        c.shadowColor='#ff3523';c.shadowBlur=22;circle(5,'#ff8879');circle(3,'white');
      }
    }));
  }
  const n=Number(new URLSearchParams(location.search).get('level'));
  load(Number.isInteger(n)&&n>=1&&n<=9?n-1:0);
}
