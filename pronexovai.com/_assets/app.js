const $ = s => document.querySelector(s);
const menu = $('#menu');
menu.onclick = () => menu.setAttribute('aria-expanded', $('#links').classList.toggle('open'));
$('#links').onclick = () => {
  $('#links').classList.remove('open');
  menu.setAttribute('aria-expanded','false');
};
if ($('canvas')) runPool();

function runPool(){
  const canvas = $('canvas'), ctx = canvas.getContext('2d'), game = $('.game');
  const modes = [...document.querySelectorAll('.modes button')];
  const difficulties = [...document.querySelectorAll('.difficulty button')];
  const colors = ['#fffdf2','#ffbd00','#1164ed','#f42133','#7d35d7','#ff7412','#00975a','#981642','#14182a','#ffbb00'];
  const layouts = [
    ['Straight in',2,[[295,305],[676,152,1]]],
    ['Side pocket',3,[[235,334],[495,169,3],[790,355,2]]],
    ['Split decision',4,[[260,245],[615,156,4],[682,328,5],[810,225,2]]],
    ['Cross table',5,[[540,310],[195,150,1],[745,250,6],[350,360,3],[806,108,8]]],
    ['Tight angles',6,[[210,278],[495,355,2],[653,217,5],[740,244,9],[815,323,3],[454,144,8]]],
    ['The final rack',8,[[242,250],[623,250,1],[657,230,3],[657,270,5],[691,209,2],[691,250,8],[691,291,9]]]
  ];
  const rack = [[284,295],[553,194,1],[712,323,8],[806,165,3],[389,387,2],[188,137,4],[599,365,9],[428,117,6],[840,376,5]];
  const holes = [[42,42],[500,34],[958,42],[42,458],[500,466],[958,458]];
  const R=16, TAU=Math.PI*2;
  let mode=0, difficulty=0, level=0, balls, white, shots, score, drag, angle, power;
  let moving, ended, deadline, lastTime, frame, tick, scratched;
  const tip=$('#tip'), result=$('#result'), prompt=tip.textContent;
  const table=document.createElement('canvas');
  table.width=2000; table.height=1000;
  const bg=table.getContext('2d');
  ctx.scale(2,2); bg.scale(2,2);
  function circle(c,x,y,r,fill){
    c.fillStyle=fill;c.beginPath();c.arc(x,y,r,0,TAU);c.fill();
  }
  function box(c,x,y,w,h,r,fill){
    c.fillStyle=fill;c.beginPath();c.roundRect(x,y,w,h,r);c.fill();
  }
  function gradient(c,x,y,X,Y,...stops){
    const g=c.createLinearGradient(x,y,X,Y);
    stops.forEach((s,i)=>g.addColorStop(i/(stops.length-1),s));return g;
  }
  function paintTable(){
    const metal=gradient(bg,0,0,0,500,'#e1edfc','#718096','#394969','#b4c6de','#455977');
    box(bg,0,0,1000,500,40,metal);
    box(bg,2,2,996,496,38,'#0a1429');
    box(bg,4,4,992,489,36,gradient(bg,0,4,0,490,'#33486a','#122440','#253957','#14223b','#314766'));
    for(const [x,y] of holes){
      box(bg,x===500?470:x<500?2:933,y<250?2:433,x===500?60:65,65,x===500?9:[x<500&&y<250?38:9,x>500&&y<250?38:9,x>500&&y>250?38:9,x<500&&y>250?38:9],gradient(bg,x-30,y-30,x+35,y+30,'#677f99','#edf6ff','#7890a6','#33465f'));
    }
    box(bg,23,23,954,454,25,'#002733');
    box(bg,26,26,948,448,22,'#17b4a1');
    box(bg,28,29,944,443,19,'#007366');
    bg.save();bg.shadowColor='#002728';bg.shadowBlur=22;
    const cloth=bg.createRadialGradient(475,205,20,500,250,540);
    cloth.addColorStop(0,'#13b39d');cloth.addColorStop(.76,'#089985');cloth.addColorStop(1,'#007269');
    box(bg,41,41,918,418,12,cloth);bg.restore();
    // Fine fibers on the cached cloth
    for(let i=0;i<110000;i++){
      bg.fillStyle=i%2?'#ffffff12':'#002d3419';
      bg.fillRect(42+Math.random()*915,42+Math.random()*415,1,.65);
    }
    for(const [x,y] of holes){
      circle(bg,x,y,27,'#00554e');circle(bg,x,y,25,'#243347');
      circle(bg,x,y,22,gradient(bg,x,y-21,x,y+21,'#00040c','#020916','#162036'));
    }
    for(let i=1;i<8;i++){
      const points=[[40+115*i,13],[40+115*i,486],[13,40+52.5*i],[987,40+52.5*i]];
      for(const [x,y] of points){
        if(i===4 && x===500)continue;
        bg.save();bg.translate(x,y);bg.rotate(Math.PI/4);box(bg,-2,-2,4,4,.5,'#c7e1fb');bg.restore();
      }
    }
  }
  function drawBall({x,y,n}){
    ctx.save();ctx.translate(x,y);
    ctx.shadowColor='#00232cac';ctx.shadowBlur=9;ctx.shadowOffsetY=6;
    circle(ctx,0,0,R,colors[n]);ctx.shadowColor='transparent';
    if(n===9){
      ctx.save();ctx.beginPath();ctx.arc(0,0,R,0,TAU);ctx.clip();ctx.rotate(-.5);
      ctx.fillStyle='white';ctx.fillRect(-16,-16,32,7);ctx.fillRect(-16,9,32,7);ctx.restore();
    }
    if(n){
      circle(ctx,1,1,8,'#fffef7');ctx.fillStyle='#06102b';ctx.font='bold 12px Arial';
      ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillText(n,1,1.8);
    }
    const shade=ctx.createRadialGradient(-5,-7,0,0,0,16);
    shade.addColorStop(0,'#ffffff90');shade.addColorStop(.5,'#ffffff00');
    shade.addColorStop(.91,'#05072855');shade.addColorStop(1,'#0a1c3255');
    circle(ctx,0,0,R,shade);circle(ctx,-6,-9,3,'#ffffffc0');ctx.restore();
  }
  function draw(){
    ctx.drawImage(table,0,0,1000,500);
    if(!moving&&!ended){
      ctx.save();ctx.translate(white.x,white.y);ctx.rotate(angle);
      const dx=Math.cos(angle),dy=Math.sin(angle);
      let length=Math.min(difficulty===0?780:195,dx ? (dx>0?943-white.x:57-white.x)/dx : Infinity,dy ? (dy>0?443-white.y:57-white.y)/dy : Infinity);
      for(const b of balls.slice(1)){
        const x=b.x-white.x,y=b.y-white.y,t=x*dx+y*dy,cross=x*dy-y*dx;
        if(t>0&&Math.abs(cross)<32)length=Math.min(length,t-Math.sqrt(1024-cross*cross));
      }
      if(difficulty!==2&&length>20){
        ctx.strokeStyle='#ffffffda';ctx.lineWidth=2;ctx.setLineDash([6,7]);
        ctx.beginPath();ctx.moveTo(20,0);ctx.lineTo(length,0);ctx.stroke();ctx.setLineDash([]);
        ctx.beginPath();ctx.arc(length,0,R,0,TAU);ctx.stroke();
      }
      ctx.translate(-23-(drag?power*64:0),0);
      ctx.shadowColor='#001f37aa';ctx.shadowBlur=6;ctx.shadowOffsetY=5;
      box(ctx,-425,-6,420,12,3,gradient(ctx,0,-6,0,6,'#ac6731','#ffe6ab','#e9ba77','#864416'));
      ctx.shadowColor='transparent';
      box(ctx,-425,-7,238,14,2,gradient(ctx,0,-7,0,7,'#10203e','#4363a6','#071530'));
      for(const x of [-203,-197,-189])box(ctx,x,-7,3,14,0,'#ffc460');
      box(ctx,-19,-6,15,12,1,'#fff8df');box(ctx,-4,-6,5,12,2,'#204681');
      ctx.restore();
    }
    balls.forEach(drawBall);
  }
  function update(){
    $('#shots').textContent=shots;$('#score').textContent=score;
    $('#level').hidden=!mode;
    $('#level').textContent=mode===1?'Level '+(level+1)+' · '+layouts[level][1]+' max':(deadline?Math.max(0,Math.ceil((deadline-performance.now())/1000)):60)+'s';
  }
  function select(list,index){list.forEach((b,i)=>b.setAttribute('aria-pressed',i===index))}
  function reset(){
    cancelAnimationFrame(frame);clearInterval(tick);
    ended=moving=scratched=false;drag=deadline=null;shots=score=0;power=.56;
    result.hidden=true;
    balls=(mode===1?layouts[level][2]:rack).map(([x,y,n=0])=>({x,y,n,vx:0,vy:0}));
    white=balls[0];angle=Math.atan2(balls[1].y-white.y,balls[1].x-white.x);
    select(modes,mode);select(difficulties,difficulty);
    select(document.querySelectorAll('#cards button'),mode===1?level:-1);
    tip.textContent=mode===1?layouts[level][0]+' · Clear the table in '+layouts[level][1]+' shots.':mode===2?'Clear the table in 60 seconds. Shoot to start.':prompt;
    update();draw();
  }
  function finish(win){
    ended=true;clearInterval(tick);cancelAnimationFrame(frame);drag=null;
    result.hidden=false;
    $('#result h2').textContent=(win?'Table cleared!':mode===1?'Out of shots':'Time’s up')+' · '+score+' pts';
    const next=win&&mode===1&&level<layouts.length-1;
    $('#result button').textContent=next?'Next level':'Play again';
    $('#result button').onclick=()=>{if(next)level++;reset();canvas.focus()};
    tip.textContent=win?'Well played!':'Reset the table and try again.';
    update();draw();$('#result button').focus({preventScroll:true});
  }
  function step(){
    for(const b of balls){
      b.x+=b.vx;b.y+=b.vy;b.vx*=.995;b.vy*=.995;
      if(Math.hypot(b.vx,b.vy)<.055)b.vx=b.vy=0;
      if(holes.some(([x,y])=>Math.hypot(b.x-x,b.y-y)<[35,31,27][difficulty])){
        b.gone=true;
        if(!b.n)scratched=true;
        score=Math.max(0,score+(b.n?100:-50));update();continue;
      }
      if(b.x<57||b.x>943){b.x=Math.max(57,Math.min(943,b.x));b.vx*=-.86}
      if(b.y<57||b.y>443){b.y=Math.max(57,Math.min(443,b.y));b.vy*=-.86}
    }
    balls=balls.filter(b=>!b.gone);
    for(let i=0;i<balls.length;i++)for(let j=i+1;j<balls.length;j++){
      const a=balls[i],b=balls[j],x=b.x-a.x,y=b.y-a.y,d=Math.hypot(x,y);
      if(!d||d>=32)continue;
      const nx=x/d,ny=y/d,overlap=(32-d)/2;
      a.x-=nx*overlap;a.y-=ny*overlap;b.x+=nx*overlap;b.y+=ny*overlap;
      const impulse=Math.max(0,(a.vx-b.vx)*nx+(a.vy-b.vy)*ny)*.985;
      a.vx-=nx*impulse;a.vy-=ny*impulse;b.vx+=nx*impulse;b.vy+=ny*impulse;
    }
  }
  function animate(now){
    if(ended)return;
    lastTime=Math.max(lastTime,now-80);
    while(lastTime+1000/120<=now){step();lastTime+=1000/120}
    moving=balls.some(b=>b.vx||b.vy);
    if(moving)frame=requestAnimationFrame(animate);
    else{
      if(scratched){
        let x=245;
        while(balls.some(b=>Math.hypot(x-b.x,250-b.y)<34))x+=36;
        white={x,y:250,n:0,vx:0,vy:0};balls.unshift(white);
      }
      if(balls.length===1)return finish(true);
      if(mode===1&&shots>=layouts[level][1])return finish(false);
      tip.textContent=scratched?'Scratch! White ball returned. Up to 50 points deducted.':prompt;
      scratched=false;
    }
    draw();
  }
  function shoot(){
    if(moving||ended)return;
    if(mode===2&&!deadline){
      deadline=performance.now()+60000;
      tick=setInterval(()=>{update();if(performance.now()>=deadline)finish(false)},100);
    }
    shots++;moving=true;update();tip.textContent='Balls in motion…';
    white.vx=Math.cos(angle)*power*9;white.vy=Math.sin(angle)*power*9;
    lastTime=performance.now();frame=requestAnimationFrame(animate);
  }
  function aim(){
    tip.textContent='Power '+Math.round(power*100)+'% · '+(drag?'Release to shoot':'Space to shoot');
    draw();
  }
  canvas.onpointerdown=e=>{
    if(moving||ended||drag||e.button!==0)return;
    canvas.setPointerCapture(e.pointerId);
    drag={x:e.clientX,y:e.clientY,id:e.pointerId};
  };
  canvas.onpointermove=e=>{
    if(drag?.id!==e.pointerId)return;
    const x=drag.x-e.clientX,y=drag.y-e.clientY;
    power=Math.min(1,Math.hypot(x,y)/(canvas.clientWidth*.19));
    if(power>.04)angle=Math.atan2(y,x);
    aim();
  };
  canvas.onpointerup=e=>{
    if(drag?.id!==e.pointerId)return;
    canvas.onpointermove(e);drag=null;
    if(power>.04)shoot();else{power=.56;tip.textContent=prompt;draw()}
  };
  canvas.onpointercancel=()=>{drag=null;draw()};
  canvas.onkeydown=e=>{
    if(!['ArrowUp','ArrowDown','ArrowLeft','ArrowRight',' '].includes(e.key))return;
    e.preventDefault();if(moving||ended||drag)return;
    if(e.key===' ')return shoot();
    if(e.key==='ArrowUp'||e.key==='ArrowDown')power=Math.min(1,Math.max(.06,power+(e.key==='ArrowUp' ? .05 : -.05)));
    else angle+=(e.key==='ArrowRight'?1:-1)*(e.shiftKey ? .003 : .025);
    aim();
  };
  modes.forEach((b,i)=>b.onclick=()=>{mode=i;level=0;reset()});
  difficulties.forEach((b,i)=>b.onclick=()=>{difficulty=i;reset()});
  $('#reset').onclick=reset;
  $('#help').onclick=()=>$('dialog').showModal();
  $('#expand').onclick=async()=>{
    if(document.fullscreenElement)return document.exitFullscreen();
    if(game.classList.contains('wide'))return game.classList.remove('wide');
    try{await game.requestFullscreen()}catch{game.classList.add('wide')}
  };
  document.addEventListener('keydown',e=>{if(e.key==='Escape')game.classList.remove('wide')});
  if($('#cards'))layouts.forEach(([name,limit,layout],i)=>{
    const button=document.createElement('button');
    button.innerHTML='<svg viewBox="0 0 1000 500" aria-hidden="true"><rect x="18" y="18" width="964" height="464" rx="35" stroke="#142b50" stroke-width="36" fill="#079887"/>'+holes.map(([x,y])=>'<circle cx="'+x+'" cy="'+y+'" r="36" fill="#081429"/>').join('')+layout.map(([x,y,n=0])=>'<circle cx="'+x+'" cy="'+y+'" r="24" fill="'+colors[n]+'"/>').join('')+'</svg>'+ (i+1)+'. '+name+'<small>'+limit+' shots</small>';
    button.onclick=()=>{mode=1;level=i;reset();game.scrollIntoView({block:'center'});canvas.focus({preventScroll:true})};
    $('#cards').append(button);
  });
  const start=new URLSearchParams(location.search).get('mode');
  if(['1','2'].includes(start))mode=Number(start);
  paintTable();reset();
}
