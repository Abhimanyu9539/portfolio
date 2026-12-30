// The architecture diagram of each project that has one: a small picture under its demo, which opens full size.
import resolvr from './assets/resolvr-architecture.webp';
import selectai from './assets/selectai-architecture.webp';
import portal from './assets/document-portal-architecture.png';
import shop from './assets/product-assistant-architecture.png';
import { svg } from './glyphs.js';
import { calm } from './ticker.js';

const diagrams = {
  cms: {
    src: resolvr,
    size: [2248, 1176],
    of: 'Resolvr',
    say: 'The public demo: FastAPI, two LangGraph agents, Postgres, Qdrant and MongoDB.',
    alt: 'Customers, support agents and departments reach a FastAPI service. It runs two LangGraph agents, a ticket graph and a chat graph, over Supabase Postgres, Qdrant and MongoDB. Airflow, LangSmith and Prometheus sit around it.',
  },
  selectai: {
    src: selectai,
    size: [2216, 1258],
    of: 'Select AI',
    say: 'The public demo: four ways to start a query, and one checked way to the data.',
    alt: 'A Next.js app calls FastAPI, where the agent, an admin or a saved query can start a query. A Celery worker refreshes dashboards. Every query passes the same checks before it reaches the two databases.',
  },
  portal: {
    src: portal,
    size: [1551, 771],
    of: 'Enterprise document portal',
    say: 'The public demo: the web app, the FastAPI service, the AWS set-up and the release pipeline.',
    alt: 'A web app talks to a FastAPI backend with LangChain and a FAISS vector store. It runs in containers on AWS behind a load balancer, calls outside language models, and is released through GitHub Actions.',
  },
  shop: {
    src: shop,
    size: [1800, 880],
    of: 'E-commerce product assistant',
    say: 'The LangGraph workflow, the catalogue, the EKS cluster and the release pipeline.',
    alt: 'A web app talks to a FastAPI backend with a LangGraph workflow, an MCP server, a vector retriever, a web scraper, Astra DB and Redis. It runs in pods on Amazon EKS and is released through GitHub Actions.',
  },
};

export function diagramHTML(id) {
  const d = diagrams[id];
  if (!d) return '';
  return `<figure class="arch"><button type="button" data-arch="${id}" aria-label="Open the ${d.of} architecture diagram"><img src="${d.src}" width="${d.size[0]}" height="${d.size[1]}" loading="lazy" alt="${d.alt}">${svg('grow')}</button><figcaption><b>Architecture</b>${d.say}</figcaption></figure>`;
}

// The diagram grows out of its place on the page into a popup, and shrinks back into it when closed.
export function mountDiagrams(root) {
  const box = document.createElement('dialog');
  box.id = 'arch';
  box.innerHTML = `<div class="popup"><div class="full"><img alt=""></div><button type="button" aria-label="Close">${svg('cross')}</button></div>`;
  document.body.append(box);
  const sheet = box.querySelector('.popup');
  const full = box.querySelector('.full');
  const picture = box.querySelector('img');
  let from = null;

  // The change that puts the popup exactly over the small picture.
  const small = () => {
    const a = from.getBoundingClientRect();
    const b = sheet.getBoundingClientRect();
    return `translate(${a.left + a.width / 2 - b.left - b.width / 2}px, ${a.top + a.height / 2 - b.top - b.height / 2}px) scale(${a.width / b.width}, ${a.height / b.height})`;
  };
  function open(button) {
    const d = diagrams[button.dataset.arch];
    from = button.querySelector('img');
    box.setAttribute('aria-label', `${d.of}, architecture diagram`);
    [picture.width, picture.height] = d.size;
    picture.src = d.src;
    picture.alt = d.alt;
    full.classList.remove('close-up');
    sheet.style.setProperty('--shape', d.size[0] / d.size[1]);
    const bar = innerWidth - document.documentElement.clientWidth;
    document.documentElement.style.cssText += `;overflow:hidden;padding-right:${bar}px`;
    box.classList.remove('going');
    box.showModal();
    if (calm.matches) return;
    from.style.visibility = 'hidden';
    sheet.animate([{ transform: small() }, { transform: 'none' }], {
      duration: 560,
      easing: 'cubic-bezier(.32, .05, .1, 1)',
    });
  }
  function shut() {
    if (!box.open || box.classList.contains('going')) return;
    const done = () => {
      box.close();
      box.classList.remove('going');
      from.style.visibility = '';
      document.documentElement.style.overflow = document.documentElement.style.paddingRight = '';
    };
    if (calm.matches) return done();
    box.classList.add('going');
    full.classList.remove('close-up');
    full.scrollTo(0, 0);
    sheet.animate([{ transform: 'none' }, { transform: small() }], {
      duration: 300,
      easing: 'cubic-bezier(.4, 0, .2, 1)',
      fill: 'forwards',
    }).onfinish = (e) => {
      done();
      e.target.cancel();
    };
  }
  root.addEventListener('click', (e) => {
    const b = e.target.closest('[data-arch]');
    if (b) open(b);
  });
  box.querySelector('button').addEventListener('click', shut);
  box.addEventListener('cancel', (e) => {
    e.preventDefault();
    shut();
  });
  box.addEventListener('click', (e) => {
    if (!sheet.contains(e.target)) shut();
  });
  // A tap on the picture moves in closer, and another moves back out. Useful on a phone.
  picture.addEventListener('click', (e) => {
    const r = picture.getBoundingClientRect();
    const x = (e.clientX - r.left) / r.width;
    const y = (e.clientY - r.top) / r.height;
    full.classList.toggle('close-up');
    full.scrollTo(
      picture.offsetWidth * x - full.clientWidth / 2,
      picture.offsetHeight * y - full.clientHeight / 2,
    );
  });
}
