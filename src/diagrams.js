// The architecture diagram of each project that has one: a small picture under its demo, which opens full size.
import resolvr from './assets/resolvr-architecture.webp';
import selectai from './assets/selectai-architecture.webp';
import portal from './assets/document-portal-architecture.png';
import shop from './assets/product-assistant-architecture.png';
import { svg } from './glyphs.js';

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
  return `<button type="button" class="arch" data-arch="${id}"><img src="${d.src}" width="${d.size[0]}" height="${d.size[1]}" loading="lazy" alt="${d.alt}"><span><b>Architecture</b>${d.say}<em>${svg('grow')}See it full size</em></span></button>`;
}

export function mountDiagrams(root) {
  const box = document.createElement('dialog');
  box.id = 'arch';
  box.innerHTML = `<div class="head"><b></b><button type="button" aria-label="Close">${svg('cross')}</button></div><div class="full" tabindex="0"><img alt=""></div>`;
  document.body.append(box);
  const title = box.querySelector('b');
  const picture = box.querySelector('img');
  root.addEventListener('click', (e) => {
    const b = e.target.closest('[data-arch]');
    if (!b) return;
    const d = diagrams[b.dataset.arch];
    title.textContent = `${d.of}, architecture`;
    box.setAttribute('aria-label', title.textContent);
    [picture.width, picture.height] = d.size;
    picture.src = d.src;
    picture.alt = d.alt;
    box.showModal();
    box.querySelector('.full').scrollTo(0, 0);
  });
  box.querySelector('button').addEventListener('click', () => box.close());
  box.addEventListener('click', (e) => {
    if (e.target === box) box.close(); // a click outside the picture
  });
}
