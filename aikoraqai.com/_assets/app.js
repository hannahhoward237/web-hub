'use strict';
const one = (selector, root = document) => root.querySelector(selector);
const all = (selector, root = document) => [...root.querySelectorAll(selector)];
const stories = all('article', one('#stories').content);
const date = new Date();
one('time').textContent = date.toLocaleDateString('pt-PT', {
  timeZone:'Atlantic/Madeira', weekday:'long', day:'numeric', month:'long', year:'numeric'
});

const slides = all('.slide');
if (slides.length) {
  let index = 0;
  const dots = all('.dots button');
  function showSlide(next) {
    index = (next + slides.length) % slides.length;
    slides.forEach((slide, i) => {
      slide.hidden = i !== index;
      dots[i].setAttribute('aria-pressed', i === index);
    });
  }
  dots.forEach((dot,i) => dot.onclick = () => showSlide(i));
  all('.controls > button').forEach((btn,i) => btn.onclick = () => showSlide(index + (i ? 1 : -1)));
  const tabs = all('[role=tab]');
  tabs.forEach((tab,i) => {
    tab.tabIndex = -i;
    tab.onclick = () => tabs.forEach(item => {
      item.setAttribute('aria-selected',item === tab);
      item.tabIndex = item === tab ? 0 : -1;
      document.getElementById(item.getAttribute('aria-controls')).hidden = item !== tab;
    });
    tab.onkeydown = event => {
      if (['ArrowLeft','ArrowRight'].includes(event.key)) {
        event.preventDefault();
        tabs[1-i].focus();
        tabs[1-i].click();
      }
    };
  });
  const form = one('form');
  const calculate = () => {
    const [people,days,...costs] = all('input',form).map(field => field.valueAsNumber);
    const total = people * days * costs.reduce((a,b) => a+b,0);
    one('output').value = form.checkValidity()
      ? 'Total estimado · ' + total.toLocaleString('pt-PT') + ' €'
      : 'Verifique os valores indicados.';
  };
  form.oninput = calculate;
  calculate();
}

const normalize = value => value.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'').trim();
const matches = (article, query) => normalize(article.textContent).includes(normalize(query));
const catalog = one('#catalog');
if (catalog) {
  const field = one('input',catalog);
  const filters = all('.filters button');
  let topic = new URLSearchParams(location.search).get('tema');
  if (!filters.some(button => button.textContent === topic)) topic = 'Todos';
  function filter() {
    let count = 0;
    filters.forEach(button => button.setAttribute('aria-pressed',button.textContent === topic));
    all('.card',catalog).forEach(card => {
      card.hidden = (topic !== 'Todos' && card.dataset.topic !== topic) || !matches(stories[card.dataset.id],field.value);
      if (!card.hidden) count++;
    });
    one('[role=status]').textContent = count ? count + (count === 1 ? ' artigo' : ' artigos') : 'Sem resultados. Tente outro tema ou lugar.';
  }
  filters.forEach(button => button.onclick = () => {
    topic = button.textContent;
    filter();
  });
  field.oninput = filter;
  filter();
}

const saved = new Set();
const key = 'aikoraq.saved';
try {
  JSON.parse(localStorage.getItem(key) || '[]').forEach(id => saved.add(id));
} catch {}
function markSaved() {
  all('[data-save]').forEach(button => {
    const active = saved.has(button.dataset.save);
    button.setAttribute('aria-pressed',active);
    button.setAttribute('aria-label',active ? 'Retirar dos guardados' : 'Guardar artigo');
  });
}
markSaved();
const finder = one('#finder');
const reader = one('#reader');
const field = one('input',finder);
const results = one('.results');
function findStories() {
  results.replaceChildren();
  stories.forEach((story,i) => {
    if (field.hidden ? !saved.has(String(i)) : !matches(story,field.value)) return;
    const button = document.createElement('button');
    button.dataset.read = i;
    button.append(one('small',story).cloneNode(true),one('h2',story).textContent);
    results.append(button);
  });
  if (!results.childElementCount) results.textContent = field.hidden
    ? 'Ainda não guardou artigos. Selecione o marcador sobre uma fotografia para começar.'
    : 'Sem resultados. Experimente pesquisar por Funchal.';
}
field.oninput = findStories;
all('dialog').forEach(dialog => {
  const close = one('#close').content.firstElementChild.cloneNode(true);
  dialog.prepend(close);
  close.onclick = () => dialog.close();
  dialog.onclick = event => {
    if (event.target.closest('a')) dialog.close();
    if (event.target !== dialog) return;
    const box = dialog.getBoundingClientRect();
    if (event.clientX < box.left || event.clientX > box.right || event.clientY < box.top || event.clientY > box.bottom) dialog.close();
  };
});
document.addEventListener('click', event => {
  const button = event.target.closest('button');
  if (!button) return;
  const {open,read,save} = button.dataset;
  if (open === 'menu') one('#menu').showModal();
  else if (open) {
    field.hidden = open === 'saved';
    field.value = '';
    one('#finderTitle').textContent = field.hidden ? 'Guardados' : 'Pesquisar';
    findStories();
    finder.showModal();
    if (!field.hidden) field.focus();
  } else if (read !== undefined) {
    one('article',reader)?.remove();
    reader.append(stories[read].cloneNode(true));
    markSaved();
    reader.showModal();
    reader.scrollTop = 0;
  } else if (save !== undefined) {
    if (saved.has(save)) saved.delete(save);
    else saved.add(save);
    try { localStorage.setItem(key,JSON.stringify([...saved])); } catch {}
    markSaved();
    if (finder.open && field.hidden) findStories();
  }
});
all('details').forEach(item => item.ontoggle = () => {
  if (item.open) all('details').forEach(other => { if (other !== item) other.open = false; });
});
