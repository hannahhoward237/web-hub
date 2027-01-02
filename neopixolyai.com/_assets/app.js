const recipes = [
 ['spaghetti','Roasted Tomato Spaghetti','Dinner Vegetarian',40,4,
 'Sweet, jammy cherry tomatoes, golden garlic and fresh basil tossed with spaghetti in a silky olive oil sauce.',
 '12 oz spaghetti|24 oz cherry tomatoes|3 tbsp olive oil|4 cloves garlic, sliced|1 cup basil leaves|1 tsp salt',
 'Heat the oven to 425°F (220°C). Toss tomatoes with garlic, oil and half the salt on a rimmed baking sheet.|Roast for 25 minutes until the skins blister. Crush half the tomatoes with a fork to release their juices.|Meanwhile boil the spaghetti in water with the remaining salt until al dente. Reserve a mug of water before draining.|Toss pasta with the tomatoes and all the pan juices, adding a splash of pasta water until glossy. Tear basil over the top.'],
 ['salmon','Lemon Garlic Salmon','Dinner',25,2,
 'Tender salmon and crisp asparagus share a tray with lemon, garlic and olive oil.',
 '12 oz salmon fillets|8 oz asparagus|1 whole lemon|2 cloves garlic, minced|1 tbsp olive oil|0.5 tsp salt',
 'Heat the oven to 400°F (200°C). Trim the asparagus and spread around the salmon on a lined tray.|Mix oil, salt, minced garlic and the juice of half the lemon. Brush over fish and asparagus. Slice the remaining lemon on top.|Roast 12–16 minutes, until the center reaches 145°F (63°C). Spoon the tray juices over each plate.'],
 ['salad','Greek Village Salad','Salad Vegetarian',15,4,
 'Juicy tomatoes, crisp cucumber, briny olives and feta in a bright oregano dressing.',
 '4 whole tomatoes|1 whole cucumber|4 oz feta|0.5 cup pitted olives|3 tbsp olive oil|1 tbsp red wine vinegar|1 tsp dried oregano',
 'Cut tomatoes into wedges and slice cucumber into thick rounds.|Whisk vinegar with olive oil and half the oregano in a wide bowl. Toss in the vegetables and olives.|Break feta into chunks over the salad. Add the remaining oregano and let stand five minutes.'],
 ['rice','Spicy Bibimbap Bowls','Dinner Vegetarian',30,2,
 'Warm rice with sesame vegetables, kimchi and a fried egg under a spicy gochujang dressing.',
 '2 cup cooked rice|4 oz baby spinach|1 whole carrot, shredded|4 oz mushrooms, sliced|0.5 cup vegetarian kimchi|2 whole eggs|2 tbsp sesame oil|1 tbsp gochujang|1 tbsp rice vinegar',
 'Whisk gochujang and vinegar with half the sesame oil. Divide hot rice between bowls.|In a skillet with a little of the remaining oil, sauté mushrooms until browned, then carrots until tender and spinach until wilted. Arrange separately over rice.|Fry the eggs in the last of the oil until set. Top bowls with kimchi, eggs and dressing. Stir together before eating.'],
 ['pesto','Basil Pesto Pasta','Dinner Vegetarian',20,4,
 'A handful of basil and toasted walnuts make a fragrant green sauce for pasta and cherry tomatoes.',
 '12 oz linguine|2 cup basil leaves|2 oz walnuts|4 tbsp olive oil|1 clove garlic|2 oz vegetarian hard cheese, grated|8 oz cherry tomatoes|0.5 tsp salt',
 'Boil pasta until al dente. Save a mug of cooking water and drain.|Toast walnuts in a dry skillet until fragrant. Pulse with garlic, basil, cheese and salt in a food processor. Stream in olive oil.|Off the heat, toss pasta with pesto, halved tomatoes and enough pasta water to coat the strands.'],
 ['pancakes','Blueberry Buttermilk Pancakes','Breakfast Vegetarian',25,4,
 'Fluffy golden pancakes with fresh blueberries and a pat of butter.',
 '1.5 cup all-purpose flour|2 tsp baking powder|2 tbsp sugar|1.5 cup buttermilk|2 whole eggs|3 tbsp butter, melted|1 cup blueberries',
 'Whisk flour, baking powder and sugar. In another bowl whisk buttermilk, eggs and two thirds of the melted butter.|Gently fold wet ingredients into dry until just combined. Rest five minutes.|Brush a medium-hot skillet with remaining butter. Cook quarter-cup portions until bubbles stay open, then flip and cook until golden and cooked through. Serve with berries.'],
 ['toast','Avocado Tomato Toast','Breakfast Vegetarian',10,2,
 'Crunchy sourdough topped with creamy avocado, lemon and slices of ripe tomato.',
 '2 slices sourdough|1 whole avocado|1 whole tomato|2 tsp lemon juice|0.25 tsp salt|0.25 tsp chili flakes',
 'Toast sourdough until the edges are deeply golden.|Slice the avocado and fan onto toast. Drizzle with lemon and season with salt.|Layer thin slices of tomato over the avocado and sprinkle with chili.'],
 ['soup','Creamy Tomato Soup','Dinner Vegetarian',35,4,
 'A smooth tomato and basil soup finished with a swirl of cream.',
 '28 oz canned tomatoes|2 cup vegetable stock|1 whole onion, chopped|2 cloves garlic, chopped|1 tbsp olive oil|0.5 cup heavy cream|0.5 cup basil leaves',
 'Soften onion in olive oil over medium heat for eight minutes. Stir in garlic until fragrant.|Add tomatoes and stock. Simmer uncovered for 20 minutes, breaking up the tomatoes.|Remove from heat. Blend with an immersion blender until smooth, then stir in cream and top with torn basil.'],
 ['cookies','Chocolate Chip Cookies','Dessert Vegetarian',35,6,
 'Soft-centered cookies with crisp edges and pools of dark chocolate. Each serving makes two cookies.',
 '4 oz butter, softened|0.75 cup brown sugar|1 whole egg|1 tsp vanilla extract|1.25 cup all-purpose flour|0.5 tsp baking soda|0.25 tsp salt|5 oz dark chocolate, chopped',
 'Heat oven to 350°F (175°C). Beat butter and sugar until fluffy. Beat in egg and vanilla.|Fold in flour, baking soda and salt, then chocolate. Scoop two balls per serving onto lined trays, leaving room to spread.|Bake 10–12 minutes until edges are golden. Cool on the tray for ten minutes.']
].map(([id,title,tags,time,serves,description,ingredients,steps])=>({id,title,tags,time,serves,description,ingredients:ingredients.split('|'),steps:steps.split('|')}))

const $ = selector => document.querySelector(selector)
const shapes = {
 heart:'M12 21S2 15 2 8a5.5 5.5 0 0 1 10-3 5.5 5.5 0 0 1 10 3c0 7-10 13-10 13Z',
 search:'M18 10a8 8 0 1 1-16 0 8 8 0 1 1 16 0M16 16l6 6',
 arrow:'M3 12h17m-7-7 7 7-7 7',left:'M21 12H4m7-7-7 7 7 7',
 menu:'M2 5h20M2 12h20M2 19h20',close:'M5 5l14 14M19 5 5 19',
 clock:'M22 12a10 10 0 1 1-20 0 10 10 0 1 1 20 0M12 6v6l4 2',
 plate:'M3 2v6q0 5 7 2V2M6.5 2v20M20 22V2q-6 4-5 12h5',
 fire:'M12 22C1 20 4 11 8 7c0 3 2 4 2 4 4-5 2-10 2-10 13 10 9 20 0 21Z'
}
const icon = k=>`<svg aria-hidden="true" viewBox="0 0 24 24" fill="${k==='fire'?'currentColor':'none'}" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="${shapes[k]}"/></svg>`
document.querySelectorAll('[data-icon]').forEach(el=>el.innerHTML=icon(el.dataset.icon))
const menu=$('#toggle'), panel=$('#panel'), body=$('#body')
menu.onclick=()=>menu.setAttribute('aria-expanded',$('#menu').classList.toggle('open'))
function show(html){
 body.innerHTML=html
 if(!panel.open)panel.showModal()
 panel.scrollTop=0
 $('.close').focus()
}
$('.close').onclick=()=>panel.close()
panel.onclick=e=>{if(e.target===panel)panel.close()}
const key='neopixoly-saved'
let saved=new Set(), persistent=true
try{saved=new Set(JSON.parse(localStorage.getItem(key)||'[]'))}catch{persistent=false}
const picture=r=>`<img src="./_assets/${r.id}.svg" alt="">`
const meta=r=>`<span class="meta">${icon('clock')} ${r.time} min <b></b> ${icon('plate')} Serves ${r.serves}</span>`
const heart=r=>`<button class="round save" data-save="${r.id}" aria-label="Save ${r.title}" aria-pressed="${saved.has(r.id)}">${icon('heart')}</button>`
const card=r=>`<article class="card"><button data-open="${r.id}"><span class="art">${picture(r)}</span><span class="label">${r.tags.split(' ')[0]}</span><strong>${r.title}</strong>${meta(r)}</button>${heart(r)}</article>`
const categories=['All','Quick','Dinner','Breakfast','Salad','Vegetarian','Dessert','Saved']
const label=c=>c==='Quick'?'30-Minute Meals':c
let slide=0
function feature(n){
 slide=(n+3)%3
 const r=recipes[[0,7,5][slide]]
 $('#feature').innerHTML=featureContent(r)
 $('#dots').innerHTML=[0,1,2].map(i=>`<button aria-label="Show recipe ${i+1}" aria-current="${slide===i}" data-slide="${i}"></button>`).join('')
}
function featureContent(r){
 return `<button class="art" data-open="${r.id}" aria-label="Open ${r.title}">${picture(r)}</button><div class="intro"><span class="label">${icon('fire')} Trending now</span><h1>${r.title}</h1>${meta(r)}<p>${r.description}</p><button class="cta" data-open="${r.id}">View Recipe ${icon('arrow')}</button></div>`
}
if($('#feature')){
 feature(0)
 $('#next').onclick=()=>feature(slide+1)
 $('#prev').onclick=()=>feature(slide-1)
 $('#week').innerHTML=recipes.slice(1,5).map(card).join('')
 $('#breakfast').innerHTML=recipes.slice(5,7).map(card).join('')
 $('#categories').innerHTML=categories.slice(1,-1).map((c,i)=>`<a href="recipes.html?category=${c}">${picture(recipes[[3,1,5,2,4,8][i]])}${label(c)}</a>`).join('')
}
function directory(root,initial){
 let category=categories.includes(initial)?initial:'All'
 root.innerHTML=`<label class="field">${icon('search')}<input type="search" aria-label="Search by recipe or ingredient" placeholder="Search by recipe or ingredient"></label><div class="filters">${categories.map(c=>`<button>${label(c)}</button>`).join('')}</div><p role="status"></p><div class="grid"></div>`
 const input=root.querySelector('input'), buttons=root.querySelectorAll('.filters button')
 function update(){
  const q=input.value.trim().toLowerCase().split(/\s+/)
  const list=recipes.filter(r=>(category==='All'||(category==='Saved'?saved.has(r.id):category==='Quick'?r.time<=30:r.tags.includes(category)))&&q.every(word=>[r.title,r.tags,r.description,...r.ingredients].join(' ').toLowerCase().includes(word)))
  buttons.forEach((b,i)=>b.setAttribute('aria-pressed',category===categories[i]))
  root.querySelector('p').textContent=list.length?list.length+' recipe'+(list.length===1?'':'s'):category==='Saved'&&!saved.size?'No saved recipes yet. Tap a heart to add one.':'No matches. Try another ingredient or select All.'
  root.querySelector('.grid').innerHTML=list.map(card).join('')
 }
 buttons.forEach((b,i)=>b.onclick=()=>{category=categories[i];update()})
 input.oninput=update
 update()
 return ()=>{if(category==='Saved')update()}
}
const refresh=$('#catalog')?directory($('#catalog'),new URLSearchParams(location.search).get('category')):()=>{}
let refreshSearch=()=>{}
$('#search').onclick=()=>{
 show('<section><h2 id="dialogTitle">Find a Recipe</h2><div id="results"></div></section>')
 refreshSearch=directory($('#results'))
 $('#results input').focus()
}
function amounts(r,count,metric){
 return r.ingredients.map(line=>{
  let [qty,unit,...rest]=line.split(' '), item=rest.join(' ')
  let n=Number(qty)*count/r.serves
  if(metric){
   const grams={'all-purpose flour':120,'brown sugar':200,'basil leaves':24,'blueberries':148,'pitted olives':140,'vegetarian kimchi':150,'cooked rice':158}
   if(unit==='oz'){n*=28.35;unit='g'}
   else if(unit==='cup'&&grams[item]){n*=grams[item];unit='g'}
   else if(['tsp','tbsp','cup'].includes(unit)){
    const dry={'salt':6,'sugar':4.2,'baking soda':4.6,'baking powder':4,'dried oregano':1,'chili flakes':2}[item]
    n*=(dry||5)*({tsp:1,tbsp:3,cup:48}[unit]);unit=dry?'g':'ml'
   }
  }
  if(['clove','cloves','slices','cup'].includes(unit))unit=unit.replace(/s$/,'')+(n>1?'s':'')
  if(unit==='whole'){unit='';if(n<=1)item=item.replace('tomatoes','tomato').replace(/s(?=,|$)/,'');else if(['egg','lemon','avocado','carrot','cucumber'].includes(item))item+='s';else if(item.startsWith('onion,'))item='onions, chopped';else if(item==='tomato')item='tomatoes'}
  return [Number(n.toFixed(metric&&n>=10?1:2)),unit,item].filter(Boolean).join(' ')
 })
}
function detail(r){
 let count=r.serves, metric=false
 show(`<div class="detail">${picture(r)}<section><span class="label">${r.time} minutes · ${r.tags.split(' ')[0]}</span><h2 id="dialogTitle">${r.title}</h2><p>${r.description}</p>
 <div class="actions"><button data-save="${r.id}" aria-pressed="${saved.has(r.id)}">${icon('heart')} <span>${saved.has(r.id)?'Saved':'Save to Favorites'}</span></button><button id="print">Print</button></div>
 <h3>Ingredients</h3><div class="actions">Servings <button aria-label="Decrease servings" id="minus">−</button><output></output><button aria-label="Increase servings" id="plus">+</button><select aria-label="Units"><option>US Imperial</option><option>Metric</option></select></div>
 <ul></ul><button class="cta" id="copy">Copy Ingredients</button> <strong role="status"></strong><h3>Directions</h3><ol>${r.steps.map(step=>'<li>'+step+'</li>').join('')}</ol></section></div>`)
 const status=body.querySelector('[role=status]')
 function render(){
  $('output').textContent=count
  $('#minus').disabled=count<=1
  $('#plus').disabled=count>=24
  $('select').value=metric?'Metric':'US Imperial'
  $('.detail ul').innerHTML=amounts(r,count,metric).map(line=>'<li>'+line+'</li>').join('')
  status.textContent=''
 }
 $('#minus').onclick=()=>{count--;render()}
 $('#plus').onclick=()=>{count++;render()}
 $('select').onchange=e=>{metric=e.target.selectedIndex===1;render()}
 $('#print').onclick=()=>window.print()
 $('#copy').onclick=async()=>{
  const text=amounts(r,count,metric).join('\n')
  try{await navigator.clipboard.writeText(text);status.textContent='Copied!'}
  catch{
   const range=document.createRange()
   range.selectNodeContents($('.detail ul'))
   window.getSelection().removeAllRanges()
   window.getSelection().addRange(range)
   status.textContent=document.execCommand?.('copy')?'Copied!':'List selected. Use your device’s Copy command.'
  }
 }
 render()
}
document.addEventListener('click',e=>{
 const b=e.target.closest('button')
 if(!b)return
 const {open,save,slide:index}=b.dataset
 if(index!==undefined)feature(Number(index))
 if(open){
  const searchResults=$('#results')?.parentElement
  if(searchResults)searchResults.remove()
  detail(recipes.find(r=>r.id===open))
  if(searchResults){
   const back=document.createElement('button')
   back.textContent='← Back to results'
   back.onclick=()=>{
    body.replaceChildren(searchResults)
    panel.scrollTop=0
    $('#results input').focus()
   }
   $('.detail section').prepend(back)
  }
 }
 if(save){
  if(saved.has(save))saved.delete(save);else saved.add(save)
  try{localStorage.setItem(key,JSON.stringify([...saved]));persistent=true}catch{persistent=false}
  document.querySelectorAll(`[data-save="${save}"]`).forEach(el=>{
   el.setAttribute('aria-pressed',saved.has(save))
   if(el.querySelector('span'))el.querySelector('span').textContent=saved.has(save)?'Saved':'Save to Favorites'
  })
  refresh();refreshSearch()
  if(!persistent){
   const note=document.createElement('span')
   note.className='toast';note.role='status';note.textContent='Storage unavailable. Changes last on this page only.'
   ;(panel.open?body:document.body).append(note)
   setTimeout(()=>note.remove(),3500)
  }
 }
})
