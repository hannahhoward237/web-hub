const rituals = [
  [
    "The first cup",
    "Morning",
    "Mindfulness",
    5,
    "Leave your phone behind while the kettle warms.",
    "Choose a mug and make your usual drink.|Notice the warmth in your palms and the scent above the cup.|Take three unhurried sips before checking any messages."
  ],
  [
    "A walk with fresh eyes",
    "Day",
    "Movement",
    15,
    "Turn a familiar block into a small discovery.",
    "Pick a loop you know well and leave your headphones off.|Look for one color along the route. Count how many places it appears.|On the way back, notice one detail you usually walk past."
  ],
  [
    "Three lines at dusk",
    "Evening",
    "Reflection",
    5,
    "Give the day a closing sentence.",
    "Open a notebook and put the date at the top.|Write one thing that happened and one thing you felt.|Finish with something you want to carry into tomorrow."
  ],
  [
    "Window light",
    "Morning",
    "Mindfulness",
    3,
    "Watch the room change as the day begins.",
    "Sit near a window.|Trace the edge of a shadow with your eyes.|Notice three textures the light brings out."
  ],
  [
    "One clear surface",
    "Day",
    "Home",
    10,
    "Make a little room for the next thing.",
    "Choose a space no bigger than a tea towel.|Put away the things that belong elsewhere.|Wipe the surface and leave one useful object within reach."
  ],
  [
    "The last lamp",
    "Evening",
    "Home",
    10,
    "Create a gentle transition from work to rest.",
    "Close your laptop and put away your charger.|Turn on one warm lamp and switch off the overhead light.|Set out a book or a small project for the evening."
  ],
  [
    "A slow start",
    "Morning",
    "Movement",
    8,
    "Bring movement into your first few minutes.",
    "Put on a favorite song.|Walk slowly around the room, letting your arms swing naturally.|Choose a second track and follow its rhythm at a comfortable pace."
  ],
  [
    "A postcard to yourself",
    "Day",
    "Reflection",
    7,
    "Capture a small moment from the middle of your day.",
    "Imagine describing this afternoon to a friend far away.|Write down a sound, a smell and the view from your seat.|Add a sentence about what you hope to remember."
  ],
  [
    "Listen after dark",
    "Evening",
    "Mindfulness",
    4,
    "Let the sounds around you mark the end of the day.",
    "Find a comfortable seat and set your phone aside.|Listen for the furthest sound you can hear, then the closest.|Let both sounds share your attention for a minute."
  ]
];
const $ = selector => document.querySelector(selector);
const all = selector => [...document.querySelectorAll(selector)];
const menu = $('.menu');
function toggleMenu(open) {
  menu.setAttribute('aria-expanded', open);
  $('nav').classList.toggle('open', open);
  menu.textContent = open ? '×' : '☰';
}
menu.onclick = () => toggleMenu(menu.getAttribute('aria-expanded') !== 'true');
$('nav').onclick = () => toggleMenu(false);
document.addEventListener('keydown', e => {
  if (e.key === 'Escape' && $('nav').classList.contains('open')) {
    toggleMenu(false);
    menu.focus();
  }
});
const key = 'mls-rituals';
let saved = new Set();
try {
  saved = new Set(JSON.parse(localStorage.getItem(key) || '[]'));
} catch {}
$('#count').textContent = saved.size;

if ($('.grid')) {
  const grid = $('.grid'), search = $('.search input'), dialog = $('dialog');
  const ids = rituals.map((_, i) => i);
  const icon = $('.saved svg').outerHTML;
  let category = 'All', period = 'Morning', expanded = !$('.hero');
  function bookmark(i, long = false) {
    return `<button data-save="${i}" aria-label="Bookmark ${rituals[i][0]}" aria-pressed="${saved.has(i)}" class="${long ? 'outline' : 'pin'}">${icon}${long ? (saved.has(i) ? 'Saved' : 'Save ritual') : ''}</button>`;
  }
  function render() {
    const term = search.value.toLowerCase().trim();
    const matches = ids.filter(i => (category === 'All' || (category === 'Saved' ? saved.has(i) : rituals[i][2] === category)) && rituals[i].join(' ').toLowerCase().includes(term));
    matches.sort((a,b) => Number(rituals[b][1] === period) - Number(rituals[a][1] === period));
    all('.filters button').forEach(button => button.setAttribute('aria-pressed', button.textContent === category));
    $('#results').textContent = matches.length + ' rituals found';
    const limit = expanded || term || category !== 'All' ? matches.length : 3;
    $('#more').hidden = limit >= matches.length;
    grid.innerHTML = matches.slice(0,limit).map(i => {
      const [title,time,kind,min,desc] = rituals[i];
      return `<article><button class="card" data-open="${i}"><img src="./_assets/ritual${i}.svg" alt=""><small>${kind} · ${time} · ${min} min</small><strong>${title}</strong>${desc}</button>${bookmark(i)}</article>`;
    }).join('') || `<div class="empty">${category === 'Saved' && !saved.size ? 'Bookmark a ritual to find it here.' : 'No matches. Try a different word or category.'} <button class="outline" id="reset">Show all rituals</button></div>`;
  }
  function openGuide(i) {
    const [title,time,kind,min,desc,steps] = rituals[i];
    $('#guide').innerHTML = `<img src="./_assets/ritual${i}.svg" alt=""><small>${time} · ${kind} · ${min} min</small><h2 id="detail">${title}</h2><p>${desc}</p><ol>${steps.split('|').map(step => '<li>'+step+'</li>').join('')}</ol>${bookmark(i,true)}`;
    dialog.showModal();
    dialog.scrollTop = 0;
  }
  $('.close').onclick = () => dialog.close();
  document.addEventListener('click', e => {
    const button = e.target.closest('button');
    if (!button) return;
    if (button.hasAttribute('data-open')) openGuide(+button.dataset.open);
    if (button.hasAttribute('data-save')) {
      const i = +button.dataset.save;
      if (saved.has(i)) saved.delete(i);
      else saved.add(i);
      try {
        localStorage.setItem(key,JSON.stringify([...saved]));
      } catch {
        if (!$('.warning')) $('header').insertAdjacentHTML('beforeend','<div class="warning" role="alert">Storage unavailable. Bookmarks last only on this page.</div>');
      }
      $('#count').textContent = saved.size;
      all('[data-save="'+i+'"]').forEach(b => {
        b.setAttribute('aria-pressed',saved.has(i));
        if (b.closest('dialog')) b.innerHTML = icon + (saved.has(i) ? 'Saved' : 'Save ritual');
      });
      if (category === 'Saved') render();
    }
    if (button.closest('.filters') || button.id === 'reset') {
      category = button.id === 'reset' ? 'All' : button.textContent;
      if (button.id === 'reset') search.value = '';
      if (location.hash === '#saved' && category !== 'Saved') history.replaceState(null,'',location.pathname);
      render();
    }
  });
  search.oninput = render;
  $('#more').onclick = () => { expanded = true; render(); grid.querySelectorAll('.card')[3].focus(); };
  function showSaved() {
    if (location.hash === '#saved') {
      category = 'Saved';
      search.value = '';
      render();
    }
  }
  window.addEventListener('hashchange', showSaved);
  $('.saved').onclick = () => { if (!$('.hero')) { search.value = ''; showSaved(); } };
  render();
  showSaved();
  if ($('.hero')) {
    $('#random').onclick = () => openGuide(Math.floor(Math.random()*ids.length));
    const tabs = all('[role=tab]');
    tabs.forEach((tab,i) => {
      tab.onclick = () => {
        period = tab.id;
        $('.hero').style.setProperty('--scene','url("'+new URL('./_assets/'+period.toLowerCase()+'.svg',document.baseURI).href+'")');
        tabs.forEach(t => {
          t.setAttribute('aria-selected',t === tab);
          t.tabIndex = t === tab ? 0 : -1;
        });
        $('#library').setAttribute('aria-labelledby',period);
        render();
      };
      tab.onkeydown = e => {
        const next = {ArrowRight:(i+1)%3,ArrowLeft:(i+2)%3,Home:0,End:2}[e.key];
        if (next === undefined) return;
        e.preventDefault();
        tabs[next].focus();
        tabs[next].click();
      };
    });
    function updatePlan() {
      const minutes = +$('#minutes').value, days = +$('#days').value;
      $('#daily').value = minutes;
      $('#weekly').value = days;
      $('#total').textContent = minutes * days + ' minutes per week';
      const best = ids.filter(i => rituals[i][3] <= minutes).sort((a,b) => rituals[b][3]-rituals[a][3])[0];
      $('#suggest').dataset.open = best;
      $('#suggest').textContent = 'Try '+rituals[best][0]+' →';
    }
    all('input[type=range]').forEach(input => input.oninput = updatePlan);
    updatePlan();
    all('details').forEach(item => item.ontoggle = () => {
      if (item.open) all('details').forEach(other => { if (other !== item) other.open = false; });
    });
  }
}
