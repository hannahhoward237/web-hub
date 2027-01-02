'use strict';
const $ = s => document.querySelector(s);
const menu = $('#menu');
menu.onclick = () => menu.setAttribute('aria-expanded', $('#nav').classList.toggle('open'));
$('#nav').onclick = () => { if ($('#nav').classList.contains('open')) menu.click(); };

let audio, audible = false;
const sound = $('#sound');
function tone(frequency) {
  if (!audible) return;
  const oscillator = audio.createOscillator(), gain = audio.createGain();
  oscillator.frequency.value = frequency;
  gain.gain.value = .07;
  gain.gain.exponentialRampToValueAtTime(.0001, audio.currentTime + .28);
  oscillator.connect(gain).connect(audio.destination);
  oscillator.start();
  oscillator.stop(audio.currentTime + .3);
}
sound.onclick = () => {
  const Audio = window.AudioContext || window.webkitAudioContext;
  if (!Audio) return;
  audio ||= new Audio();
  audio.resume();
  audible = !audible;
  sound.setAttribute('aria-pressed', audible);
  sound.querySelector('span').textContent = audible ? 'Audio on' : 'Audio off';
  sound.querySelector('path').setAttribute('d','M3 9h4l5-4v14l-5-4H3z '+(audible?'M16 8q4 4 0 8m3-11q7 7 0 14':'M16 9l6 6m0-6-6 6'));
  tone(550);
};

// Source row, route corners in pairs, initially turned mirrors.
const levels = [
  [3, [[3,1],[6,3]], [3]],
  [1, [[2,3],[7,2]], [1,2]],
  [3, [[2,1],[5,4],[8,2]], [2,4,5]],
  [2, [[3,4],[7,0],[5,1],[9,3]], [1,3,6]],
  [1, [[2,4],[6,0],[4,2],[8,3]], [2,3,5,7]],
  [4, [[3,1],[7,3],[5,0],[9,2]], [0,2,4,6,7]]
];
function setup([start, pairs, flipped]) {
  const mirrors = [];
  let y = start, prev = 0;
  pairs.forEach(([x,next],i) => {
    const dy = Math.sign(next-y);
    mirrors.push({x,y,s:dy*Math.sign(x-prev)}, {x,y:next,s:dy*Math.sign((pairs[i+1]?.[0] ?? 10)-x)});
    prev=x;
    y=next;
  });
  flipped.forEach(i => mirrors[i].s *= -1);
  return {start, mirrors, target:y};
}
function trace(board) {
  let x=0,y=board.start,dx=1,dy=0;
  const points=[[x,y]];
  for(let n=0;n<240;n++){
    x+=dx; y+=dy;
    if(x===10 && y===board.target) return {points:[...points,[x,y]],won:true};
    if(x<0||x>10||y<0||y>4) break;
    const m=board.mirrors.find(m=>m.x===x && m.y===y);
    if(m){
      points.push([x,y]);
      [dx,dy]=[dy*m.s,dx*m.s];
    }
  }
  return {points:[...points,[x,y]],won:false};
}

if ($('canvas')) {
  const canvas=$('canvas'), ctx=canvas.getContext('2d'), studio=$('#studio');
  let board,level,history,selected,won,positions=[],unit;
  const mint='#51ffaf',gold='#ffd25d';
  function draw(){
    const w=canvas.clientWidth,h=canvas.clientHeight,dpr=Math.min(devicePixelRatio||1,3);
    canvas.width=w*dpr; canvas.height=h*dpr;
    ctx.scale(dpr,dpr);
    const margin=Math.min(w*.072,84);
    const X=x=>margin+x*(w-2*margin)/10,Y=y=>h*(.14+y*.18);
    unit=Math.min(1.2,w/850,h/350);
    if(w<560) unit=Math.min(.69,w/600);
    const line=(points,color,width,blur=0)=>{
      ctx.beginPath();
      points.forEach(([x,y])=>ctx.lineTo(x,y));
      ctx.strokeStyle=color;ctx.lineWidth=width;ctx.shadowColor=color;ctx.shadowBlur=blur*dpr;
      ctx.stroke();ctx.shadowBlur=0;
    };
    const disc=(r,fill,edge,width=1)=>{
      ctx.beginPath();ctx.arc(0,0,r,0,Math.PI*2);
      ctx.fillStyle=fill;ctx.fill();
      if(edge){ctx.strokeStyle=edge;ctx.lineWidth=width;ctx.stroke();}
    };
    const glow=(r,color)=>{
      const g=ctx.createRadialGradient(0,0,0,0,0,r);
      g.addColorStop(0,color+'aa');g.addColorStop(1,color+'00');disc(r,g);
    };
    ctx.fillStyle='#00130f42';ctx.fillRect(0,0,w,h);
    for(let i=0;i<=10;i++){
      line([[X(i),0],[X(i),h]],'#d5fff51b',1);
      for(let j=0;j<=4;j++){
        if(!i) line([[0,Y(j)],[w,Y(j)]],'#d5fff51b',1);
        ctx.fillStyle='#defff599';ctx.fillRect(X(i)-1.4,Y(j)-1.4,2.8,2.8);
      }
    }
    const path=trace(board).points.map(([x,y])=>[X(x),Y(y)]);
    ctx.lineJoin='round';
    line(path,'#00ff8966',14*unit,24);
    line(path,'#04ff85',6*unit,13);
    line(path,'#eafff2',2.6*unit);
    function place(x,y){
      ctx.save();ctx.translate(X(x),Y(y));ctx.scale(unit,unit);
    }
    place(0,board.start);
    glow(62,mint);
    disc(23,'#072f27',mint,2);disc(16,'#145443','#53ffad88');
    line([[-4,-8],[5,0],[-4,8]],mint,4,5);
    ctx.restore();
    place(10,board.target);
    glow(65,gold);disc(24,'#402f19cc',gold,2.5);
    disc(15,'#fda02055',gold,1.5);disc(7,'#fff7b2',gold,3);
    for(let i=0;i<4;i++){line([[0,28],[0,33]],gold,2);ctx.rotate(Math.PI/2);}
    ctx.restore();
    positions=board.mirrors.map(({x,y,s},i)=>{
      place(x,y);
      disc(26,'#061414db',selected===i?gold:'#c9ece584',selected===i?3:1.5);
      disc(20,'#203c3d','#85a5a780');
      ctx.rotate(s*Math.PI/4);ctx.lineCap='round';
      line([[-27,2],[27,2]],'#03100f',13);
      line([[-27,0],[27,0]],'#8daab4',10);
      line([[-27,-2],[27,-2]],'#f6ffff',6,4);
      line([[-25,-4],[25,-4]],'#ffffff',1);
      ctx.restore();
      return [X(x),Y(y)];
    });
  }
  function update(){
    won=trace(board).won;
    $('#count').textContent=history.length;
    $('#undo').disabled=!history.length;
    $('#win').hidden=!won;
    if(won){
      $('#win p').textContent='Livello '+(level+1)+' · Mosse: '+history.length;
      $('#next').textContent=level===5?'Ricomincia dal primo':'Prossimo livello';
      $('#next').focus({preventScroll:true});
    }
    draw();
  }
  function load(n){
    level=n;history=[];selected=-1;board=setup(levels[n]);
    $('#level').textContent='Livello 0'+(n+1)+' / 06';
    $('.field').style.backgroundImage='url("./_assets/valley'+n+'.svg")';
    document.querySelectorAll('[data-level]').forEach(b=>b.setAttribute('aria-pressed',+b.dataset.level===(b.classList.contains('card')?n:n-n%2)));
    update();
  }
  function rotate(i){
    if(won || i<0)return;
    history.push(i);board.mirrors[i].s*=-1;update();tone(won?880:430);
  }
  function hit(e){
    const rect=canvas.getBoundingClientRect();
    return positions.findIndex(([x,y])=>Math.hypot(e.clientX-rect.left-x,e.clientY-rect.top-y)<Math.max(23,unit*34));
  }
  canvas.onpointermove=e=>canvas.style.cursor=hit(e)>=0?'pointer':'default';
  canvas.onclick=e=>{selected=-1;rotate(hit(e));};
  canvas.onkeydown=e=>{
    if(won)return;
    if(e.key.startsWith('Arrow')){
      e.preventDefault();
      const n=positions.length;
      selected=(selected<0)?0:(selected+(['ArrowLeft','ArrowUp'].includes(e.key)?-1:1)+n)%n;
      draw();
    }else if(['Enter',' '].includes(e.key)){e.preventDefault();rotate(Math.max(selected,0));}
  };
  $('#undo').onclick=()=>{if(history.length){board.mirrors[history.pop()].s*=-1;update();}};
  $('#reset').onclick=()=>load(level);
  $('#next').onclick=()=>{load((level+1)%levels.length);canvas.focus({preventScroll:true});};
  document.querySelectorAll('[data-level]').forEach(b=>b.onclick=()=>{
    load(+b.dataset.level);
    if(b.classList.contains('card')) window.scrollTo(0,0);
  });
  $('#expand').onclick=()=>{
    $('#expand').setAttribute('aria-pressed',studio.classList.toggle('large'));
    draw();
  };
  document.addEventListener('keydown',e=>{if(e.key==='Escape'&&studio.classList.contains('large')) $('#expand').click();});
  load(0);
  new ResizeObserver(draw).observe(canvas);
}
