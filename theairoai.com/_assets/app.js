const stories = [
  [
    "Travel",
    "The quiet art of a weekend by the sea",
    "Pick one harbor, leave the car behind and let the tide set the pace for two days away.",
    "Start with a town small enough that you can see the harbor from the bus stop. Book a room within walking distance of a bakery. A view is lovely, but a short walk to warm bread will get you outside in any weather.",
    "On Saturday, follow the waterfront until the sound of cutlery gives way to rigging tapping against masts. Choose a bench on the way out. Come back to it after lunch and see how much the water has changed.",
    "Keep Sunday morning free. Buy something for the ride home, write a postcard to someone who would love this place and catch the earlier train."
  ],
  [
    "Food",
    "A slower breakfast for two",
    "Strong coffee, sweet citrus and a table worth lingering over.",
    "Slice two oranges across the segments, catching the juice in a shallow bowl. Stir in a teaspoon of honey and a few torn mint leaves. Let the fruit sit while you brew a pot of coffee.",
    "Toast thick slices of yesterday’s bread. Spread each one with ricotta, then spoon the oranges over the top. Pass the bowl of juice around for dipping the crusts."
  ],
  [
    "Wellbeing",
    "Take the long way home",
    "How a familiar route becomes a small adventure when you give it twenty extra minutes.",
    "Choose a turn you usually pass on the way home. Follow it for two blocks and look for the oldest thing you can see. It might be a brick wall, a plane tree or a painted sign above a shop.",
    "Find a parallel street for the journey back. Next time, start at that sign or tree and branch off again. In a month you will have a pocket atlas of your neighborhood."
  ],
  [
    "Home",
    "A reading corner in the smallest room",
    "Start with the light and a chair you already own.",
    "Carry a chair to the window at the hour you usually read. Turn it until the light falls across the page without catching your eyes. If you read after dark, move a lamp behind one shoulder.",
    "Use a stack of sturdy books as a temporary side table. Live with the arrangement for a week before deciding whether you need a shelf."
  ],
  [
    "Culture",
    "The pleasure of a one-room museum visit",
    "Give a single gallery your whole lunch break.",
    "Choose a room by its wall color or the view through the door. Walk the perimeter once, then return to the piece you remember most clearly.",
    "Before reading the label, look at the corners. Artists often leave clues there about the weather, the season or who just stepped out of the picture. Write down one detail to share at dinner."
  ],
  [
    "Food",
    "What to cook with the last of the lemons",
    "A bright, buttery supper from the pantry.",
    "For two people, cook 180 grams of spaghetti and save a mug of the cooking water. In a warm bowl, rub the zest of a lemon into two tablespoons of soft butter.",
    "Toss the hot spaghetti with the butter and a splash of the starchy water. Add grated Parmesan, black pepper and lemon juice a little at a time until the sauce tastes bright."
  ],
  [
    "Travel",
    "Pack a lighter bag for an overnight train",
    "Three things to keep close when the lights go down.",
    "Set aside a soft zip pouch for earplugs, a sleeping mask and a toothbrush. Put the pouch in the outer pocket of your bag so you can find it without turning on the overhead light.",
    "Use a folded sweater as a pillow cover. Before boarding, fill a water bottle and put your morning layers at the top of the bag."
  ],
  [
    "Home",
    "A five-minute reset for the kitchen table",
    "Make a little room for tomorrow morning.",
    "Put a basket at one end of the table. Gather the things that belong elsewhere, then take the basket on one circuit of your home. Leave any unanswered mail in a single place.",
    "Wipe down the surface and set out tomorrow’s cups. One sprig of rosemary in a water glass will scent the room when you brush past."
  ],
  [
    "Culture",
    "Start a tiny record club with friends",
    "One album, one evening and a turn at choosing.",
    "Invite three friends to bring a favorite record or queue up a digital copy. Pick a single album by drawing names from a bowl. The person who chose it gets one minute to introduce it.",
    "Listen to the first side together. Pause for food and ask everyone which sound they would carry home. Put the remaining names aside for next month."
  ],
  [
    "Wellbeing",
    "The first ten minutes of a screen-free Sunday",
    "An easy ritual built around an open window.",
    "Place a notebook beside the kettle before bed. When you get up, open a window and listen while the water heats. Write down three sounds in the order you hear them.",
    "With your first cup, choose one thing you want to make time for today. Keep the note on the counter where you will see it over lunch."
  ]
];
const $ = (selector, root = document) => root.querySelector(selector);
const dialog = $('dialog');
const modal = $('#modal');
const storageKey = 'airo.saved';
let saved = [];
try {
  const ids = JSON.parse(localStorage.getItem(storageKey));
  if (Array.isArray(ids)) saved = ids.filter(id => Number.isInteger(id) && stories[id]);
} catch {}
const saveLabel = id => saved.includes(id) ? 'Remove from saved' : 'Save guide';

function showModal(html) {
  modal.innerHTML = html;
  if (!dialog.open) dialog.showModal();
  dialog.scrollTop = 0;
  $('.close').focus();
}
function renderLibrary(root, onlySaved = false) {
  const topics = ['All', ...new Set(stories.map(s => s[0]))];
  const initial = root === modal ? null : new URLSearchParams(location.search).get('topic');
  root.innerHTML += `<input type="search" aria-label="Search guides" placeholder="Search guides…">
    <div class="filters">${topics.map(t => `<button>${t}</button>`).join('')}</div>
    <p role="status"></p><div class="results"></div>`;
  const input = $('input', root);
  const buttons = [...root.querySelectorAll('.filters button')];
  let topic = topics.includes(initial) ? initial : 'All';
  function refresh() {
    buttons.forEach(b => b.setAttribute('aria-pressed', b.textContent === topic));
    const query = input.value.toLowerCase().trim();
    let count = 0;
    $('.results', root).innerHTML = stories.map(([category, title, summary], id) => {
      if ((onlySaved && !saved.includes(id)) || (topic !== 'All' && category !== topic)
          || !stories[id].join(' ').toLowerCase().includes(query)) return '';
      count++;
      return `<button data-read="${id}"><strong>${category}</strong><b>${title}</b>${summary}</button>`;
    }).join('');
    $('[role=status]', root).textContent = onlySaved && !saved.length
      ? 'Open a story and choose Save guide to keep it here.'
      : count ? count + (count === 1 ? ' guide' : ' guides') : 'No matches. Try a different topic or search.';
  }
  input.oninput = refresh;
  buttons.forEach(b => b.onclick = () => {
    topic = b.textContent;
    if (root !== modal) history.replaceState(null, '', topic === 'All' ? 'explore.html' : '?topic=' + topic);
    refresh();
  });
  refresh();
  if (root === modal) input.focus();
}
if ($('.library')) renderLibrary($('.library'));
$('.close').onclick = () => dialog.close();
dialog.onclick = e => { if (e.target === dialog) dialog.close(); };
document.addEventListener('click', e => {
  const b = e.target.closest('button');
  if (!b) return;
  if (b.dataset.library) {
    const onlySaved = b.dataset.library === 'saved';
    showModal(`<h2 id="modal-title">${onlySaved ? 'Saved reads' : 'Search The Airo'}</h2>`);
    renderLibrary(modal, onlySaved);
  }
  if (b.hasAttribute('data-read')) {
    const id = Number(b.dataset.read);
    const [category, title, summary, ...paragraphs] = stories[id];
    showModal(`<strong>${category}</strong><h2 id="modal-title">${title}</h2>
      <p><i>${summary}</i></p>${paragraphs.map(p => '<p>'+p+'</p>').join('')}
      <button class="pill" aria-live="polite">${saveLabel(id)}</button><p role="status"></p>`);
    $('.pill', modal).onclick = event => {
      const next = saved.includes(id) ? saved.filter(i => i !== id) : [...saved,id];
      try {
        localStorage.setItem(storageKey, JSON.stringify(next));
        saved = next;
        event.target.textContent = saveLabel(id);
        $('[role=status]', modal).textContent = saved.includes(id) ? 'Saved on this device.' : 'Removed from saved reads.';
      } catch {
        $('[role=status]', modal).textContent = 'Browser storage unavailable. Allow site storage to save guides.';
      }
    };
  }
});

const hero = $('#hero');
if (hero) {
  let slide = 0;
  const scenes = [...document.querySelectorAll('.scene img')].map(img => img.cloneNode());
  $('.copy', hero).setAttribute('aria-live','polite');
  hero.querySelectorAll('.controls button').forEach((b, direction) => {
    b.onclick = () => {
      slide = (slide + (direction ? 1 : 2)) % 3;
      const [topic, title, intro] = stories[slide];
      $('.scene img', hero).replaceWith(scenes[slide].cloneNode());
      $('.controls span', hero).textContent = (slide+1) + ' / 3';
      $('strong', hero).textContent = topic;
      const link = $('[data-read]', hero);
      link.textContent = title;
      link.dataset.read = slide;
      $('p', hero).textContent = intro;
    };
  });
  $('#more').onclick = e => {
    const open = e.target.getAttribute('aria-expanded') === 'true';
    document.querySelectorAll('.latest [data-read]').forEach((item,i) => item.hidden = open && i >= 7);
    e.target.setAttribute('aria-expanded', !open);
    e.target.textContent = open ? 'Show more' : 'Show less';
  };
  const schedules = [
    ['Stretch by the window','Make breakfast','Write a page',.2,.5],
    ['Walk outside','Eat away from your desk','Read a few pages',.4,.4],
    ['Clear the table','Listen to a record','Plan tomorrow',.25,.55]
  ];
  const tabs = [...document.querySelectorAll('[role=tab]')];
  const slider = $('#minutes');
  function plan(index) {
    tabs.forEach((tab,i) => {
      tab.setAttribute('aria-selected', i === index);
      tab.tabIndex = i === index ? 0 : -1;
    });
    slider.oninput = () => {
      const total = Number(slider.value);
      const schedule = schedules[index];
      const first = Math.round(total*schedule[3]);
      const second = Math.round(total*schedule[4]);
      $('output').textContent = total + ' min';
      $('#plan').innerHTML = [first,second,total-first-second].map((n,i) =>
        `<div>${schedule[i]}<b>${n} min</b><div style="width:${100*n/total}%"></div></div>`).join('');
    };
    slider.oninput();
  }
  tabs.forEach((tab,i) => {
    tab.onclick = () => plan(i);
    tab.onkeydown = e => {
      const next = {ArrowLeft:(i+2)%3,ArrowRight:(i+1)%3,Home:0,End:2}[e.key];
      if (Number.isInteger(next)) {
        e.preventDefault();
        tabs[next].focus();
        plan(next);
      }
    };
  });
  plan(0);
}
