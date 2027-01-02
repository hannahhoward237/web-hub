const guides = [
 ['Routines','The art of a slow morning','morning',15,'A little sunlight, a warm cup, and fifteen minutes to yourself. Three simple rituals to ease into the day.','Open the curtains before you reach for your phone. Give your eyes a minute to settle on something far away. Notice where the light falls.','Make your usual morning drink. While it cools, leave the kitchen as it is and take a seat by the window. Try the first few sips in silence.','Write one thing you want to make room for today. Put it beside your keys so you see it on your way out.'],
 ['Home','A ten-minute reset for a calmer home','home',10,'Start with the surface you see first when you walk through the door.','Spend two minutes collecting cups, mail and loose objects in a basket. Take the cups straight to the sink.','Wipe the surface and put back only what belongs there. Leave a landing spot for keys.','Use the last few minutes to return the contents of the basket. Stop when the timer rings.'],
 ['Food','Tomatoes, basil and a five-minute lunch','food',5,'A ripe tomato and a slice of toast make a fine lunch for one.','Toast a thick slice of sourdough. Slice a large tomato over a plate so you catch the juice.','Tear half a ball of mozzarella and a handful of basil over the tomato. Dress with olive oil, salt and black pepper.','Rub the toast with a cut garlic clove. Spoon the salad on top and dip the edges in the juices.'],
 ['Outdoors','The pleasure of a walk without a destination','walk',25,'Try a familiar neighborhood at a different pace. Leave the headphones at home.','Choose a safe, familiar starting point. Set a gentle reminder for twelve minutes and put your phone away.','Follow a detail that catches your eye, perhaps the shade under a line of trees. Pause to hear the sounds at each corner.','When the reminder sounds, retrace your steps. Look for something you missed on the way out.'],
 ['Wellbeing','Small rituals for a quieter evening','rest',20,'Draw a gentle line between the workday and the rest of your night.','Close open tabs after writing down where to begin tomorrow. Move work materials out of your line of sight.','Switch off the overhead light and sit near a lamp. Put on a favorite record or listen to the street winding down.','Read a few pages of a familiar book. Leave it open beside your chair for tomorrow.'],
 ['Routines','Make tomorrow easier tonight','rest',10,'Give your morning a head start with a few decisions before bed.','Check tomorrow’s first appointment and work back to a comfortable departure time.','Put your bag and shoes together. Fill a bottle and set it in the fridge.','Pick a breakfast from what you have. Leave a clean bowl ready on the counter.'],
 ['Home','A reading corner in the smallest room','home',25,'Borrow a chair and follow the afternoon light.','Find a spot where you can read a page comfortably. Turn a chair slightly away from the busiest part of the room.','Bring over a stool for a cup and a book. Check that the walkway stays clear.','Read for ten minutes. Adjust the chair or lamp before deciding if anything else belongs here.'],
 ['Food','Turn leftover bread into a summer salad','food',15,'Soak up the best part of a bowl of juicy tomatoes.','Tear two slices of day-old bread into uneven pieces. Toast in a dry skillet until crisp at the edges.','Chop a tomato and half a cucumber. Toss with a spoonful of vinegar, two of olive oil and a pinch of salt.','Fold in the bread. Leave it for five minutes and finish with torn herbs.'],
 ['Outdoors','Keep a field diary on your street','walk',10,'Watch one tiny piece of the neighborhood change each week.','Choose a tree or a patch of garden on a route you walk often.','Add the date and weather to a notebook. Sketch the outline of one leaf or describe the colors you see.','Return next week at the same time. Add a new observation beneath the first.'],
 ['Wellbeing','A screen break between meetings','morning',5,'Use the gap between calls to change your view.','Mute notifications for five minutes and leave your desk.','Stand by a window and follow the outline of the skyline. Let your shoulders relax.','Get some water. Before returning, decide what you want to learn from the next conversation.']
];
const $ = s => document.querySelector(s);
const icon = name => `<svg aria-hidden="true" width="21" height="21"><use href="#ico-${name}"/></svg>`;
let saved = [];
try {
 const data = JSON.parse(localStorage.getItem('easyuselevel') || '[]');
 if(Array.isArray(data)) saved = data.filter(i => Number.isInteger(i) && guides[i]);
} catch {}
const modal = $('dialog');
const content = $('#content');
function bookmark(i){
 return `<button class="bookmark" data-save="${i}" aria-label="Save guide" aria-pressed="${saved.includes(i)}">${icon('book')}</button>`;
}
function row(i){
 const [category,title,img,time] = guides[i];
 return `<div class="row"><img alt="" src="./_assets/${img}.svg"><button data-read="${i}"><small>${category} · ${time} min</small>${title}</button>${bookmark(i)}</div>`;
}
function show(html){
 content.innerHTML = html;
 if(!modal.open) modal.showModal();
 modal.scrollTop = 0;
 $('#close').focus();
}
function library(){
 show('<h2>Saved guides</h2>'+(saved.length?saved.map(row).join(''):'<p>Use the bookmark beside a guide to keep it here on this device.</p><a href="explore.html">Explore all guides →</a>'));
}
function update(){
 $('#count').textContent = saved.length ? ' ('+saved.length+')' : '';
 document.querySelectorAll('[data-save]').forEach(b=>b.setAttribute('aria-pressed',saved.includes(+b.dataset.save)));
}
update();
$('#saved').onclick=library;
$('#close').onclick=()=>modal.close();
modal.onclick=e=>{if(e.target===modal)modal.close()};
document.addEventListener('click',e=>{
 const b=e.target.closest('button');
 if(!b)return;
 if(b.hasAttribute('data-save')){
  const i=+b.dataset.save;
  saved=saved.includes(i)?saved.filter(n=>n!==i):[i,...saved];
  try{localStorage.setItem('easyuselevel',JSON.stringify(saved))}catch{$('#notice').textContent='Saved changes last only on this page.'}
  update();
  if(content.querySelector('.row') && modal.open) library();
 }
 if(b.hasAttribute('data-read')){
  const i=+b.dataset.read;
  const [category,title,img,time,desc,...steps]=guides[i];
  show(`<small>${category} · ${time} min activity</small><h2>${title}</h2><img class="cover" src="./_assets/${img}.svg" alt=""><p>${desc}</p><ol>${steps.map(t=>'<li>'+t+'</li>').join('')}</ol>${bookmark(i)} Save guide`);
 }
});
const search=$('#search');
const results=$('#results');
function filter(){
 if(!search)return;
 const q=search.value.trim().toLowerCase();
 const topic=$('#topic')?.value || '';
 const ids=guides.map((g,i)=>i).filter(i=>(!topic||guides[i][0]===topic)&&guides[i].join(' ').toLowerCase().includes(q));
 results.hidden=!q&&!$('#topic');
 results.innerHTML=`<p>${ids.length} guide${ids.length===1?'':'s'} found${ids.length?'':' — try “walk” or “home”.'}</p>`+ids.map(row).join('');
}
if(search){
 search.oninput=filter;
 document.addEventListener('keydown',e=>{
 if(modal.open || e.target.matches('input,select'))return;
 if(e.key==='/'){e.preventDefault();search.focus()}
 });
 if($('#topic')){
 const sync=()=>{$('#topic').value=location.hash.slice(1);if(!$('#topic').value)$('#topic').value='';filter()};
 window.addEventListener('hashchange',sync);
 $('#topic').onchange=()=>{history.replaceState(null,'',location.pathname+($('#topic').value?'#'+$('#topic').value:''));filter()};
 sync();
 }
}
const tabs=[...document.querySelectorAll('[role=tab]')];
function slide(n){
 const index=(n+tabs.length)%tabs.length;
 const i=[0,3,4][index];
 const [category,title,img,time,desc]=guides[i];
 tabs.forEach((b,j)=>{b.setAttribute('aria-selected',j===index);b.tabIndex=j===index?0:-1});
 $('#panel').setAttribute('aria-labelledby',tabs[index].id);
 $('#scene').src='./_assets/'+img+'.svg';
 $('#headline').innerHTML=index?title:'The art of a <em>slow morning</em>';
 $('#summary').textContent=desc;
 $('#read').dataset.read=i;
 $('#pin').innerHTML=bookmark(i);
 $('#duration').textContent=category+'  ·  '+time+' min activity';
}
tabs.forEach((b,i)=>{
 b.onclick=()=>slide(i);
 b.onkeydown=e=>{
 if(['ArrowRight','ArrowLeft'].includes(e.key)){
 e.preventDefault();slide(i+(e.key==='ArrowRight'?1:-1));$('.tabs [aria-selected=true]').focus();
 }
 };
});
if(tabs.length)slide(0);
if($('#minutes')){
 const plan=()=>{
 const available=+$('#minutes').value;
 let remaining=available;
 const ids=[];
 for(const i of [[0,2,8,1,6],[3,9,7,1,2],[4,5,9,6,2]][$('#period').selectedIndex]){
 if(guides[i][3]<=remaining){ids.push(i);remaining-=guides[i][3]}
 }
 $('#amount').textContent=available+' min';
 $('#plan').innerHTML='<strong>'+(available-remaining)+' minutes planned · '+remaining+' free</strong>'+ids.map(row).join('');
 };
 $('#minutes').oninput=plan;$('#period').onchange=plan;plan();
}
document.querySelectorAll('details').forEach(item=>item.ontoggle=()=>{
 if(item.open)document.querySelectorAll('details').forEach(other=>{if(item!==other)other.open=false});
});
document.querySelector('#today').textContent=new Date().toLocaleDateString('en-US',{weekday:'long',month:'long',day:'numeric'});
