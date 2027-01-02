// Each bend gives the column and row of a mirror on the intended route.
const levels = [
  ['First Light', [[2,3],[2,1],[5,1],[5,4]], [3], [[1,5],[4,2],[6,2]]],
  ['Switchback', [[1,1],[1,4],[3,4],[3,2],[6,2],[6,5]], [1,4], [[4,3],[5,1]]],
  ['Twin Peaks', [[1,5],[1,1],[3,1],[3,4],[5,4],[5,1]], [0,2,5], [[6,3],[2,3],[4,0]]],
  ['Crossfire', [[6,3],[6,1],[2,1],[2,5]], [0,1,2], [[1,4],[4,2],[5,4],[3,0]]],
  ['Afterglow', [[1,5],[1,0],[6,0],[6,4],[3,4],[3,2]], [0,2,3,5], [[2,3],[5,1],[4,5],[5,3]]],
  ['Deep Orbit', [[1,2],[1,5],[6,5],[6,0],[3,0],[3,3]], [0,1,2,4,5], [[2,1],[4,4],[5,2],[2,4],[5,4]]]
]
function createBoard([name,bends,flips,extras]){
  const start=bends[0][1], end=bends[bends.length-1][1]
  const points=[[-1,start],...bends,[8,end]]
  const mirrors=bends.map(([x,y],i)=>{
    const [a,b]=points[i], [c,d]=points[i+2]
    return {x,y,down:((c-a)*(d-b)>0)!==flips.includes(i)}
  })
  extras.forEach(([x,y],i)=>mirrors.push({x,y,down:i%2===0}))
  return {name,start,end,mirrors}
}
function trace({start,end,mirrors}){
  let x=0,y=start,dx=1,dy=0
  const path=[[x,y]]
  while(x>=0&&x<8&&y>=0&&y<6){
    x+=dx;y+=dy
    if(x===7&&y===end)return {path:[...path,[x,y]],won:true}
    const m=mirrors.find(p=>p.x===x&&p.y===y)
    if(!m)continue
    path.push([x,y])
    if(path.length>mirrors.length*2+1)break
    const sign=m.down?1:-1
    ;[dx,dy]=[dy*sign,dx*sign]
  }
  return {path:[...path,[x,y]],won:false}
}

const $=s=>document.querySelector(s)
const menu=$('#menu')
menu.onclick=()=>menu.setAttribute('aria-expanded',$('nav').classList.toggle('open'))
$('nav').onclick=()=>{if($('nav').classList.contains('open'))menu.click()}
const canvas=$('canvas')
if(canvas)setup()
function setup(){
  const ctx=canvas.getContext('2d'), box=$('.console')
  const modes=document.querySelectorAll('[data-mode]'),cards=document.querySelectorAll('[data-level]')
  let id,board,moves,selected,hover,won
  const scores=levels.map((_,i)=>{
    try{return Number(localStorage.getItem('betryboss-'+i))||0}catch{return 0}
  })
  const pad=n=>String(n).padStart(2,'0')
  function load(n){
    id=n;board=createBoard(levels[n]);moves=0;selected=hover=-1;won=false
    $('#win').hidden=true
    $('#level').textContent='Level '+pad(n+1)
    if($('#name'))$('#name').textContent=board.name
    if($('#start'))$('#start').href='play.html?level='+(n+1)+'#studio'
    modes.forEach((b,i)=>b.setAttribute('aria-pressed',Math.floor(id/2)===i))
    cards.forEach((a,i)=>a.classList.toggle('active',i===id))
    $('#status').textContent=board.name+' loaded. Source row '+(board.start+1)+', target row '+(board.end+1)
    updateScores();draw()
  }
  function updateScores(){
    $('#progress').textContent=scores.filter(Boolean).length+' / 6 solved'
    cards.forEach((a,i)=>{if(scores[i])a.querySelector('span').textContent='✓'})
    if($('#best'))$('#best').textContent=scores[id]?'Personal best · '+scores[id]+' moves':'No best score yet'
  }
  function rotate(i){
    if(won||i<0)return
    const m=board.mirrors[i]
    m.down=!m.down;moves++
    draw()
    $('#status').textContent='Row '+(m.y+1)+', column '+(m.x+1)+', '+(m.down?'backslash':'slash')+'. '+moves+' moves.'
    if(!won)return
    scores[id]=Math.min(scores[id]||Infinity,moves)
    try{localStorage.setItem('betryboss-'+id,String(scores[id]))}catch{}
    updateScores()
    $('#win p').textContent=moves+(moves===1?' move':' moves')+' · Best '+scores[id]
    $('#next').textContent=id===5?'Play again →':'Next level →'
    $('#win').hidden=false
    $('#status').textContent='Target hit in '+moves+' moves'
    $('#next').focus({preventScroll:true})
  }
  function pick(e){
    const r=canvas.getBoundingClientRect()
    const x=(e.clientX-r.left)*8/r.width-.5,y=(e.clientY-r.top)*6/r.height-.5
    return board.mirrors.findIndex(m=>Math.abs(m.x-x)<.5&&Math.abs(m.y-y)<.5)
  }
  canvas.onclick=e=>{selected=-1;rotate(pick(e))}
  canvas.onpointermove=e=>{
    const i=pick(e)
    canvas.style.cursor=i<0?'default':'pointer'
    if(hover!==i){hover=i;draw()}
  }
  canvas.onpointerleave=()=>{hover=-1;draw()}
  canvas.onkeydown=e=>{
    const step={ArrowLeft:-1,ArrowRight:1,ArrowDown:1,ArrowUp:-1}[e.key]
    if(!step&&!['Enter',' '].includes(e.key))return
    e.preventDefault()
    const len=board.mirrors.length
    if(selected<0)selected=0
    else if(step)selected=(selected+len+step)%len
    const m=board.mirrors[selected]
    $('#status').textContent='Mirror at row '+(m.y+1)+', column '+(m.x+1)+', '+(m.down?'backslash':'slash')
    if(step)draw()
    else rotate(selected)
  }
  canvas.onblur=()=>{selected=-1;draw()}
  $('#reset').onclick=()=>load(id)
  $('#next').onclick=()=>{load((id+1)%levels.length);canvas.focus({preventScroll:true})}
  modes.forEach((b,i)=>b.onclick=()=>load(i*2))
  if($('#name'))cards.forEach((a,i)=>a.onclick=e=>{
    if(e.ctrlKey||e.metaKey||e.shiftKey)return
    e.preventDefault();load(i);$('#studio').scrollIntoView();canvas.focus({preventScroll:true})
  })
  $('#expand').onclick=async()=>{
    if(document.fullscreenElement){await document.exitFullscreen();return}
    if(box.classList.contains('wide')){box.classList.remove('wide');return}
    try{await box.requestFullscreen()}catch{box.classList.add('wide')}
  }
  document.addEventListener('keydown',e=>{if(e.key==='Escape')box.classList.remove('wide')})
  const initial=Number(new URLSearchParams(location.search).get('level'))-1
  load(Number.isInteger(initial)&&levels[initial]?initial:0)

  function draw(){
    const c=ctx, pos=n=>50+100*n
    c.setTransform(1.6,0,0,1.6,0,0)
    const {path,won:success}=trace(board)
    won=success
    $('#moves').textContent=moves+(moves===1?' move':' moves')
    function line(points,color,width,blur=0){
      c.beginPath()
      points.forEach(([x,y],i)=>i?c.lineTo(x,y):c.moveTo(x,y))
      c.strokeStyle=color;c.lineWidth=width;c.shadowColor=color;c.shadowBlur=blur;c.stroke();c.shadowBlur=0
    }
    function circle(x,y,r,color,width=0){
      c.beginPath();c.arc(x,y,r,0,Math.PI*2)
      if(width){c.strokeStyle=color;c.lineWidth=width;c.stroke()}
      else{c.fillStyle=color;c.fill()}
    }
    function glow(x,y,r,color){
      const g=c.createRadialGradient(x,y,0,x,y,r)
      g.addColorStop(0,color);g.addColorStop(1,color.slice(0,7)+'00')
      c.fillStyle=g;c.fillRect(x-r,y-r,2*r,2*r)
    }
    c.fillStyle='#080c16';c.fillRect(0,0,800,600)
    glow(390,260,480,'#26355455')
    for(let i=1;i<8;i++)line([[100*i,0],[100*i,600]],'#202736',1.4)
    for(let i=1;i<6;i++)line([[0,100*i],[800,100*i]],'#202736',1.4)
    for(let x=100;x<800;x+=100)for(let y=100;y<600;y+=100)circle(x,y,2.4,'#48546a')
    const beam=path.map(([x,y])=>[pos(x),pos(y)])
    c.lineJoin='round'
    line(beam,'#ff440038',26,55);line(beam,'#ff5100',9,32);line(beam,'#ff9b36',6,13);line(beam,'#fff6cb',2.8)
    const sy=pos(board.start),ty=pos(board.end)
    glow(50,sy,90,'#ff59007a')
    circle(50,sy,32,'#160d0a');circle(50,sy,30,'#ff7721',3)
    circle(50,sy,22,'#ff7415')
    c.fillStyle='#fff7e6';c.beginPath();c.moveTo(44,sy-11);c.lineTo(61,sy);c.lineTo(44,sy+11);c.fill()
    glow(750,ty,100,'#00ffcf4d')
    for(const r of [33,22,10])circle(750,ty,r,'#52ffdd',r===10?0:4)
    for(let i=0;i<4;i++){c.save();c.translate(750,ty);c.rotate(i*Math.PI/2);line([[0,28],[0,41]],'#7dffe7',3);c.restore()}
    board.mirrors.forEach(({x,y,down},i)=>{
      const lit=path.some(([a,b])=>x===a&&y===b)
      c.save();c.translate(pos(x),pos(y))
      if(i===hover||i===selected)circle(0,0,45,'#fefaff',2)
      if(lit)glow(0,0,69,'#ff720052')
      c.rotate(down?Math.PI/4:-Math.PI/4)
      c.lineCap='round'
      const bar=[[-35,0],[35,0]]
      line(bar,'#02040a',22,9);line(bar,'#566780',17);line(bar,'#adbed7',13)
      line([[-35,-3],[35,-3]],'#f5fcff',6,8)
      for(const x of [-35,35])circle(x,0,3,'#768ba8')
      if(lit){glow(0,0,30,'#ffac29de');circle(0,0,5,'#fffce9')}
      c.restore()
    })
  }
}
