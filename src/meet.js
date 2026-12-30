// The end of the page, where the robot comes to meet the visitor. It waves, reacts to whichever way of getting
// in touch is pointed at, and starts a little act of its own when nothing happens.
import { calm } from './ticker.js';

export const meetHTML = `<div class="meet"><p class="bubble" aria-hidden="true"></p><button type="button" class="five" aria-label="High five the robot"></button></div>`;

const hello = ['wave', 'Hi! Shall I put you in touch with Abhimanyu?'];
// What it does while nobody is pointing: the pose, the words, and for how many seconds.
const act = [
  ['point', 'Phone, email or LinkedIn. Pick any one.', 5.5],
  ['knock', 'Knock knock! Still there?', 4.5],
  ['open', 'Abhimanyu would love to hear from you.', 5.5],
  ['five', 'Or just give me a high five.', 5],
];
const ways = {
  tel: ['call', 'Good choice. One call and you’re talking.', 'Ringing!'],
  mailto: ['mail', 'Write a few lines and I’ll carry them over.', 'And off it goes!'],
  linkedin: ['shake', 'Let’s connect! Shake on it?', 'Pleasure to meet you!'],
  github: ['code', 'Curious? Have a look at the code.', 'Enjoy the code!'],
};
const claps = ['High five!', 'Yes! One more!', 'Okay, now pick one of those links.'];

export function meet(root, { robot, burst, home }) {
  const place = root.querySelector('.meet'),
    bubble = place.querySelector('.bubble'),
    links = [...root.querySelectorAll('#contact .reach a')];
  let here = false,
    timer = 0,
    turn = 0,
    clapped = 0;

  function say(words) {
    const list = words.split(' ');
    bubble.innerHTML = list.map((w, i) => `<span style="--i:${i}">${w}</span>`).join(' ');
    bubble.classList.remove('on');
    void bubble.offsetWidth; // so that the bubble pops again
    bubble.classList.add('on');
    robot()?.speak(0.35 + list.length * 0.13);
  }
  function show([pose, words], more) {
    // The links are beside the robot on a wide screen, and above it on a narrow one.
    robot()?.pose(pose === 'point' && innerWidth < 900 ? 'up' : pose, more);
    say(words);
  }
  // Knocking on the glass leaves rings where the hand lands.
  function hit(x, y) {
    const r = place.getBoundingClientRect(),
      ring = document.createElement('i');
    ring.className = 'ripple';
    ring.style.cssText = `left:${x - r.left}px;top:${y - r.top}px`;
    ring.addEventListener('animationend', () => ring.remove());
    place.append(ring);
  }
  function later(seconds) {
    clearTimeout(timer);
    if (here && !calm.matches) timer = setTimeout(next, seconds * 1000);
  }
  function next() {
    const step = act[turn++ % act.length];
    show(step, { hit });
    later(step[2]);
  }
  function arrive() {
    if (here || !robot()) return;
    here = true;
    robot().host(place, true);
    place.classList.add('on');
    turn = 0;
    show(hello, { winks: true });
    later(6);
  }
  function leave() {
    here = false;
    clearTimeout(timer);
  }

  const wayOf = (a) =>
    ways[a.protocol.slice(0, -1)] ?? ways[a.hostname.includes('linkedin') ? 'linkedin' : 'github'];
  for (const a of links) {
    const way = wayOf(a),
      react = () => {
        if (!here) return;
        clearTimeout(timer);
        show(way);
      };
    a.addEventListener('pointerenter', (e) => {
      if (e.pointerType === 'mouse') react();
    });
    a.addEventListener('focus', () => {
      if (a.matches(':focus-visible')) react();
    });
    a.addEventListener('pointerleave', () => later(2.2));
    a.addEventListener('blur', () => later(2.2));
    a.addEventListener('click', () => {
      if (!here) return;
      const r = a.getBoundingClientRect();
      robot()?.pose(way[0]);
      robot()?.send();
      say(way[2]);
      burst(r.left + r.width / 2, r.top + r.height / 2);
      later(5);
    });
  }
  place.querySelector('.five').addEventListener('click', (e) => {
    const r = place.getBoundingClientRect();
    clearTimeout(timer);
    show(['five', claps[clapped++ % claps.length]]);
    if (e.clientX) burst(e.clientX, e.clientY);
    else burst(r.left + r.width * 0.6, r.top + r.height * 0.4);
    later(4.5);
  });

  // It leaves the top of the page when the visitor gets here, and is back there before they are.
  new IntersectionObserver((all) => (all.at(-1).isIntersecting ? arrive() : leave()), {
    rootMargin: '0px 0px -22%',
  }).observe(place);
  new IntersectionObserver(
    (all) => {
      if (!all.at(-1).isIntersecting) return;
      leave();
      robot()?.host(home, false);
      place.classList.remove('on');
      bubble.classList.remove('on');
    },
    { rootMargin: '300px' },
  ).observe(home);
  return {
    // The robot has loaded after the visitor was already here.
    ready() {
      const r = place.getBoundingClientRect();
      if (r.top < innerHeight * 0.78 && r.bottom > 0) arrive();
    },
  };
}
