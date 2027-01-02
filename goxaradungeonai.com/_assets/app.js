const $ = s => document.querySelector(s)
const all = s => [...document.querySelectorAll(s)]
$('#menu').onclick = e => e.currentTarget.setAttribute('aria-expanded',$('nav').classList.toggle('open'))
if ($('#slide')) $('#slide').onclick = () => {
  const t = $('.track')
  t.scrollLeft = t.scrollLeft + t.clientWidth >= t.scrollWidth - 1 ? 0 : t.scrollLeft + t.firstElementChild.offsetWidth
}

// Each pair encodes column and row. Interior waypoints are mirrors.
const routes = [
 '03 23 21 51 53 83','01 41 43 73 70','02 32 30 60 64 84',
 '04 14 11 61 63 33 34','00 30 33 73 71 41 42',
 '03 13 10 50 54 74 72 82','01 21 24 64 62 42 40',
 '02 52 50 70 74 24 23 03','04 34 31 71 73 53 50',
 '00 20 23 43 41 61 64 84','03 33 30 60 62 42 44 74 71 81',
 '02 12 10 70 73 53 51 31 34 84','04 24 20 80 82 62 61 41 43 03',
 '01 11 14 74 70 50 53 33 30 00','03 13 10 80 84 34 31 61 63 43 42'
]
const palettes = [
 ['#101023','#232440','#303253','#414671','#626591','#9683ff','#5838cc'],
 ['#071c28','#123544','#174456','#24596c','#428494','#61f9cd','#128489'],
 ['#210f1b','#43202c','#582e38','#74404b','#97575b','#ff8956','#d93927']
]
const canvas = $('canvas')
if (canvas) startGame()
function startGame(){
 const ctx = canvas.getContext('2d')
 ctx.scale(2.4,2.4)
 let level, realm=0, mirrors, walls, history, target, source, focus=-1, won
 let scores={}
 try { scores=JSON.parse(localStorage.getItem('goxara-best')) || {} } catch {}
 const cards=all('[data-level]')
 const tabs=all('.tabs button')
 function load(i){
   level=i
   history=[]
   focus=-1
   const path=routes[i].split(' ').map(v=>[+v[0],+v[1]])
   source=path[0]
   target=path.at(-1)
   const used=new Set()
   path.slice(1).forEach(([x,y],j)=>{
     let [a,b]=path[j]
     while(a!==x||b!==y){
       used.add(a+','+b)
       a+=Math.sign(x-a)
       b+=Math.sign(y-b)
     }
   })
   used.add(target.join())
   mirrors=path.slice(1,-1).map(([x,y],j)=>{
     const [a,b]=path[j], [u,v]=path[j+2]
     const correct=(u-a)*(v-b)>0
     const turn=i===0 ? j>=2 : (j+i)%3!==0
     return {x,y,down:turn?!correct:correct}
   })
   const free=[]
   for(let y=0;y<5;y++)for(let x=1;x<9;x++)if(!used.has(x+','+y))free.push({x,y})
   const take=()=>free.splice((i*3+5+free.length*3)%free.length,1)[0]
   walls=i===0?[{x:1,y:1},{x:4,y:3},{x:7,y:1},{x:6,y:4}]:Array.from({length:3+i%3},take)
   for(let j=0;j<Math.floor(i/5);j++) mirrors.push({...take(),down:j===0})
   $('#level').textContent='Level '+String(i+1).padStart(2,'0')+' · '+cards[i].querySelector('span').lastChild.textContent
   update()
 }
 function trace(){
   let [x,y]=source, dx=1,dy=0
   const points=[[x,y]]
   won=false
   for(let step=0;step<180;step++){
     x+=dx;y+=dy
     const hit=walls.some(w=>w.x===x&&w.y===y)
     if(x<0||x>8||y<0||y>4||hit){
       const gap=hit?.4:.52
       points.push([x-dx*gap,y-dy*gap])
       break
     }
     if(x===target[0]&&y===target[1]){
       points.push([x,y]);won=true;break
     }
     const m=mirrors.find(m=>m.x===x&&m.y===y)
     if(m){
       points.push([x,y])
       ;[dx,dy]=m.down?[dy,dx]:[-dy,-dx]
     }
   }
   return points
 }
 function update(){
   const points=trace()
   const n=history.length
   if(won){
     scores[level]=Math.min(scores[level]??Infinity,n)
     try{localStorage.setItem('goxara-best',JSON.stringify(scores))}catch{}
   }
   $('#win').hidden=!won
   $('#win p').textContent=n+' moves · Best '+scores[level]
   $('#next').textContent=level===14?'Back to level 01':'Next level →'
   $('#moves').textContent='Moves '+n
   $('#undo').disabled=!n
   tabs.forEach((b,j)=>b.setAttribute('aria-pressed',j===Math.floor(level/5)))
   cards.forEach((b,j)=>{
     b.hidden=Math.floor(j/5)!==Math.floor(level/5)
     b.setAttribute('aria-current',j===level)
     b.querySelector('small').textContent='Level '+String(j+1).padStart(2,'0')+(scores[j]?' · Best '+scores[j]:'')
     b.querySelector('b').textContent=scores[j]?'✓':j===level?'▶':'›'
   })
   const count=Object.keys(scores).length
   $('progress').value=count
   $('progress').setAttribute('aria-label','Levels completed')
   $('.progress small').textContent=count+' of 15 cleared'
   $('#count').textContent='15 chambers'
   all('[data-realm]').forEach((b,j)=>{
     b.setAttribute('aria-pressed',realm===j)
     b.querySelector('small').textContent=realm===j?'✓ Active':''
   })
   draw(points)
 }
 function draw(points){
   const [black,dark,base,light,edge,gem,shade]=palettes[realm]
   const box=(x,y,w,h,c)=>{ctx.fillStyle=c;ctx.fillRect(x,y,w,h)}
   function glow(x,y,r,color){
     const g=ctx.createRadialGradient(x,y,0,x,y,r)
     g.addColorStop(0,color);g.addColorStop(1,color.slice(0,7)+'00')
     box(x-r,y-r,r*2,r*2,g)
   }
   function poly(color,...p){
     ctx.fillStyle=color;ctx.beginPath()
     for(let i=0;i<p.length;i+=2)ctx.lineTo(p[i],p[i+1])
     ctx.closePath();ctx.fill()
   }
   let seed=45
   const rand=n=>{seed=seed*16807%2147483647;return Math.floor(seed*n/2147483647)}
   const X=x=>59+x*54,Y=y=>52+y*54
   box(0,0,550,320,black)
   function brick(x,y,w,h,c){
     box(x,y,w,h,dark);box(x,y,w,h-3,c);box(x+2,y,w-4,2,light)
     box(x+2,y+2,1,h-6,light)
     for(let j=0;j<5;j++)box(x+rand(w-6),y+rand(h-4),2+rand(4),1,'#08092233')
   }
   for(let y=0;y<5;y++)for(let x=0;x<9;x++){
     const a=X(x)-26,b=Y(y)-26
     brick(a,b,52,52,base)
     box(a+2,b+2,48,45,rand(2)?'#00001424':'#090b252e')
     for(let z=0;z<9;z++)box(a+rand(48),b+rand(46),rand(4)+1,2,'#090a231c')
     if(rand(4)===1)for(let k=0;k<6;k++)box(a+10+k*2,b+2+k*2,4,2,dark)
   }
   for(const y of [0,295])for(let row=0;row<2;row++)for(let x=-row*16;x<550;x+=33)brick(x,y+row*13,31,12,base)
   for(const x of [0,520])for(let y=0;y<320;y+=17)brick(x,y,30,16,base)
   for(const x of [0,515])for(const y of [0,286]){
     brick(x,y,35,34,light);box(x+5,y+4,25,23,dark);brick(x+7,y+6,21,19,base)
   }
   for(const x of [68,169,376,468]){
     for(let j=0;j<12;j++){
       const a=x+rand(41)-20
       for(let y=0;y<rand(39);y+=3)box(a,y,3,4,rand(2)?dark:shade)
     }
   }
   for(const x of [15,535])for(const y of [86,244]){
     box(x-6,y,12,18,black);box(x-4,y,8,15,'#803735')
     box(x-8,y,16,5,'#bc6740')
     glow(x,y-7,54,'#ff732580')
     poly('#ff621a',x-8,y-6,x-5,y-18,x-2,y-14,x+2,y-26,x+6,y-11,x+8,y-7,x+4,y,x-5,y)
     poly('#ffdd4d',x-5,y-3,x+1,y-17,x+5,y-4,x+2,y,x-3,y)
     box(x-2,y-6,4,6,'#fffed3')
     for(let i=0;i<5;i++)box(x-9+rand(18),y-23-rand(11),1,2,'#ffae43')
   }
   for(const {x,y} of walls){
     const a=X(x)-21,b=Y(y)-23
     box(a-1,b+3,44,45,black);brick(a,b,42,45,light)
     box(a+3,b,36,2,edge);box(a+4,b+4,34,32,dark);brick(a+6,b+6,30,28,base)
     for(let j=0;j<3;j++)box(a+12+j*4,b+6+j*3,5,3,dark)
     box(a+2,b+38,38,5,dark)
   }
   function jewel(x,y,w,h,a,b,c){
     poly(a,x,y-h,x+w,y,x,y+h,x-w,y)
     poly(b,x,y-h,x+w,y,x,y+3,x-w,y)
     poly(c,x,y-h,x-3,y,x-w,y)
     poly('#ffffff70',x-3,y,x,y+h,x-w,y)
   }
   for(const x of [53,145,330,484]){
     glow(x,312,35,shade+'99')
     for(let j=-1;j<2;j++)jewel(x+j*8,310+Math.abs(j)*4,5,8+rand(9),shade,gem,'#dcdfff')
   }
   const sx=X(source[0]),sy=Y(source[1]),tx=X(target[0]),ty=Y(target[1])
   glow(sx,sy,45,'#00edff80')
   brick(sx-20,sy-19,34,40,light);box(sx-16,sy-15,26,28,black)
   box(sx+9,sy-8,9,16,'#00eafd')
   poly('#4cfbff',sx-10,sy-10,sx+5,sy,sx-10,sy+10)
   poly('white',sx-8,sy-6,sx+1,sy,sx-8,sy+6)
   glow(tx,ty,43,'#ff128aad')
   box(tx-16,ty+18,32,5,black);box(tx-12,ty+16,24,3,'#ff56b8')
   jewel(tx,ty-3,14,18,'#c50058','#ff2696','#ffacce')
   jewel(tx,ty-5,6,9,'#ff78c0','#ffdeef','white')
   for(const [x,y] of [[-18,-12],[17,5],[11,-19]]){
     box(tx+x-2,ty+y,5,1,'white');box(tx+x,ty+y-2,1,5,'white')
   }
   ctx.save();ctx.beginPath();ctx.moveTo(sx+15,sy)
   for(const [x,y] of points.slice(1))ctx.lineTo(X(x),Y(y))
   ctx.lineJoin='round';ctx.shadowColor='#00ffff';ctx.shadowBlur=22
   for(const [w,c] of [[9,'#00eaff45'],[4,'#00faff'],[1.6,'white']]){
     ctx.strokeStyle=c;ctx.lineWidth=w;ctx.stroke()
   }
   ctx.restore()
   mirrors.forEach(({x,y,down},i)=>{
     const a=X(x),b=Y(y)
     if(i===focus){ctx.strokeStyle='#ffcb35';ctx.lineWidth=2;ctx.strokeRect(a-24,b-24,48,48)}
     ctx.save();ctx.translate(a,b);ctx.rotate(down?Math.PI/4:-Math.PI/4)
     box(-25,-5,50,12,black);box(-23,-4,46,9,'#51759b')
     box(-21,-3,42,6,'#a9eeff');box(-20,-2,40,2,'white')
     for(const j of [-25,19]){
       box(j,-7,7,14,black);box(j+1,-6,5,11,'#eb9837');box(j+1,-6,5,4,'#ffe699')
     }
     ctx.restore()
     if(points.some(p=>p[0]===x&&p[1]===y)){
       glow(a,b,18,'#00ffffaa');box(a-2,b-2,4,4,'white')
     }
   })
 }
 function rotate(i){
   if(won||i<0)return
   mirrors[i].down=!mirrors[i].down
   history.push(i);update()
 }
 canvas.onclick=e=>{
   const r=canvas.getBoundingClientRect()
   const x=Math.floor(((e.clientX-r.left)*550/r.width-32)/54)
   const y=Math.floor(((e.clientY-r.top)*320/r.height-25)/54)
   focus=-1;rotate(mirrors.findIndex(m=>m.x===x&&m.y===y))
 }
 canvas.onfocus=()=>{focus=0;update()}
 canvas.onblur=()=>{focus=-1;update()}
 canvas.onkeydown=e=>{
   if([' ','Enter'].includes(e.key)){e.preventDefault();rotate(Math.max(0,focus))}
   if(e.key.startsWith('Arrow')){
     e.preventDefault()
     focus=(focus+(/Right|Down/.test(e.key)?1:-1)+mirrors.length)%mirrors.length
     update()
   }
 }
 $('#reset').onclick=()=>load(level)
 $('#undo').onclick=()=>{
   const m=mirrors[history.pop()]
   if(m)m.down=!m.down
   update()
 }
 $('#next').onclick=()=>load((level+1)%15)
 $('#expand').onclick=()=>$('#studio').classList.toggle('full')
 document.addEventListener('keydown',e=>{if(e.key==='Escape')$('#studio').classList.remove('full')})
 $('#help').onclick=()=>$('dialog').showModal()
 $('#close').onclick=()=>$('dialog').close()
 function showBoard(){
   if(canvas.getBoundingClientRect().top<0)$('#studio').scrollIntoView()
 }
 cards.forEach((b,i)=>b.onclick=()=>{load(i);showBoard()})
 tabs.forEach((b,i)=>b.onclick=()=>{load(i*5);showBoard()})
 all('[data-realm]').forEach((b,i)=>b.onclick=()=>{realm=i;update();showBoard()})
 const requested=Number(new URLSearchParams(location.search).get('level'))
 load(Number.isInteger(requested)&&requested>=1&&requested<=15?requested-1:0)
}
