'use strict';
const $ = selector => document.querySelector(selector);
const all = selector => [...document.querySelectorAll(selector)];
const toggle = $('#toggle');
const menus = all('nav details');
const suggest = $('#suggest');
const search = $('#q');
const closeNav = () => {
  toggle.setAttribute('aria-expanded', 'false');
  menus.forEach(menu => menu.open = false);
};
toggle.onclick = () => {
  if (toggle.getAttribute('aria-expanded') === 'true') closeNav();
  else toggle.setAttribute('aria-expanded', 'true');
};
menus.forEach(menu => menu.ontoggle = () => {
  if (menu.open) menus.forEach(other => { if (other !== menu) other.open = false; });
});
document.addEventListener('click', event => {
  if (!event.target.closest('nav') || event.target.closest('a')) closeNav();
  if (!event.target.closest('form')) suggest.hidden = true;
});
document.addEventListener('keydown', event => {
  if (event.key === 'Escape') {
    closeNav();
    suggest.hidden = true;
  }
});

const cards = all('article');
const modal = $('dialog');
const category = $('#category');
const minutes = $('#minutes');
const normalize = text => text.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '');
const index = cards.map(card => {
  const title = card.querySelector('strong').textContent;
  const recipe = card.querySelector('template').content;
  const open = () => {
    modal.querySelector('div').replaceChildren(card.querySelector('.photo').cloneNode(), recipe.cloneNode(true));
    modal.showModal();
    modal.scrollTop = 0;
  };
  card.querySelector('button').onclick = open;
  return {card, title, open, text:normalize(recipe.textContent + (Number(card.dataset.time) <= 20 ? ' rápidas' : ''))};
});
if (modal) {
  $('.close').onclick = () => modal.close();
  modal.onclick = event => {
    const rect = modal.getBoundingClientRect();
    if (event.clientX < rect.left || event.clientX > rect.right || event.clientY < rect.top || event.clientY > rect.bottom) modal.close();
  };
  const filter = (show = false) => {
    const query = normalize(search.value.trim());
    const results = index.filter(({card,text}) => {
      const match = query.split(/\s+/).every(word => text.includes(word)) &&
        (!category || ((!category.value || category.value === card.dataset.category) && +card.dataset.time <= +minutes.value));
      card.hidden = !match;
      return match;
    });
    const total = results.length;
    const message = total ? total + (total === 1 ? ' receta' : ' recetas') : 'Sin resultados. Prueba con huevo o tomate.';
    $('#count').textContent = category || query ? message : '';
    suggest.hidden = !show || !query;
    suggest.replaceChildren();
    if (!total) suggest.textContent = message;
    results.slice(0,4).forEach(item => {
      const link = document.createElement('a');
      link.href = '#recetas';
      link.textContent = item.title;
      link.onclick = event => {
        event.preventDefault();
        suggest.hidden = true;
        search.focus();
        item.open();
      };
      suggest.append(link);
    });
  };
  search.oninput = () => filter(true);
  search.form.onsubmit = event => {
    event.preventDefault();
    filter();
    $('#recetas').scrollIntoView();
  };
  if (category) {
    search.value = new URLSearchParams(location.search).get('q') || '';
    category.onchange = minutes.onchange = () => filter();
    $('#reset').onclick = () => {
      search.value = '';
      category.selectedIndex = minutes.selectedIndex = 0;
      if (location.protocol !== 'file:') history.replaceState(null, '', location.pathname);
      filter();
    };
  }
  filter();
}

const tabs = all('[role=tab]');
const plans = [
  [6,'morning',$('#plan p')?.textContent],
  [0,'noon','Sirve los lacitos templados. Reserva un poco del agua de cocción para que el pesto se reparta bien entre los pliegues de la pasta.'],
  [2,'night','Deja las verduras cortadas antes de poner la sartén al fuego. Así podrás servir el salmón recién hecho sobre la guarnición caliente.']
];
function activate(i) {
  tabs.forEach((tab,j) => {
    tab.setAttribute('aria-selected', String(i === j));
    tab.tabIndex = i === j ? 0 : -1;
  });
  const [dish, icon, tip] = plans[i];
  $('#plan').setAttribute('aria-labelledby', tabs[i].id);
  $('#plan img').src = './_assets/' + icon + '.svg';
  $('#plan h3').textContent = index[dish].title;
  $('#plan p').textContent = tip;
  $('#plan button').onclick = index[dish].open;
}
tabs.forEach((tab,i) => {
  tab.onclick = () => activate(i);
  tab.onkeydown = event => {
    const next = {ArrowLeft:(i+2)%3, ArrowRight:(i+1)%3, Home:0, End:2}[event.key];
    if (next === undefined) return;
    event.preventDefault();
    activate(next);
    tabs[next].focus();
  };
});
if (tabs.length) {
  activate(0);
  const people = $('#people');
  const base = $('#base');
  people.oninput = base.onchange = () => {
    $('output').value = people.value && people.validity.valid ?
      people.value * base.value + ' g en total · ' + base.value + ' g por persona' :
      'Indica un número entero de 1 a 30.';
  };
}
all('#faq details').forEach(item => item.ontoggle = () => {
  if (item.open) all('#faq details').forEach(other => { if (other !== item) other.open = false; });
});
