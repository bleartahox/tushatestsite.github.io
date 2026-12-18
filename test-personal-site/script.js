/* Tusha — site interactions */
{
  document.documentElement.classList.add('js');

  /* ---------- Settings ----------
     FORM_ENDPOINT: paste a form service URL (for example a Formspree
     endpoint such as https://formspree.io/f/xxxxxxx) to receive inquiries
     directly. Left empty, the form opens the visitor's email app instead. */
  const FORM_ENDPOINT = '';
  const CONTACT_EMAIL = 'hello@tusha.com';

  const $ = (s, el = document) => el.querySelector(s);
  const $$ = (s, el = document) => [...el.querySelectorAll(s)];
  const icon = id => `<svg class="i" aria-hidden="true"><use href="#${id}"/></svg>`;

  /* ---------- Content ---------- */
  const services = [
    { ic: 'compass', t: 'Digital strategy', d: 'Clear roadmaps that connect technology investment to measurable business outcomes.', tags: ['Roadmaps', 'Audits', 'Transformation'] },
    { ic: 'cloud', t: 'Cloud and infrastructure', d: 'Secure, scalable platforms designed, migrated and optimised for cost and performance.', tags: ['Migration', 'DevOps', 'Cost control'] },
    { ic: 'chart', t: 'Data and analytics', d: 'Reliable data foundations and dashboards that help leaders decide with confidence.', tags: ['Data platforms', 'BI', 'AI readiness'] },
    { ic: 'code', t: 'Custom software', d: 'Web platforms, internal tools and integrations built to fit the way you work.', tags: ['Web apps', 'APIs', 'Integrations'] },
    { ic: 'shield', t: 'Cybersecurity', d: 'Risk assessments, hardening and policies that protect your people, data and reputation.', tags: ['Assessments', 'Compliance', 'Training'] },
    { ic: 'headset', t: 'Managed support', d: 'Proactive monitoring and a responsive team that keeps everything running after launch.', tags: ['Monitoring', 'Help desk', 'SLAs'] }
  ];

  const reasons = [
    { ic: 'users', t: 'Senior-led teams', d: 'Experienced specialists do the work, not just the pitch.' },
    { ic: 'target', t: 'Outcome focused', d: 'Every project starts with the business result it must deliver.' },
    { ic: 'clock', t: 'Predictable delivery', d: 'Fixed scopes, weekly progress and no surprise invoices.' },
    { ic: 'lock', t: 'Secure by default', d: 'Security and compliance are built in from day one.' }
  ];

  // Placeholder figures: replace with Tusha's verified numbers.
  const stats = [
    { n: 250, s: '+', l: 'Projects delivered for clients across industries' },
    { n: 12, s: '', l: 'Years helping businesses modernise' },
    { n: 98, s: '%', l: 'Of clients continue with us after their first project' },
    { n: 40, s: '+', l: 'Strategists, engineers and analysts on the team' }
  ];

  // Sample testimonials for layout: replace with real, approved client quotes.
  const quotes = [
    { q: 'Tusha turned a stalled migration into a calm, well-run project. We knew exactly where things stood every week.', n: 'Client name', r: 'Chief Operating Officer, Company' },
    { q: 'They challenged our assumptions in the best way and delivered a platform our own team can confidently maintain.', n: 'Client name', r: 'Head of Technology, Company' },
    { q: 'The same people who scoped the work built it. That alone made Tusha different from every agency we had used.', n: 'Client name', r: 'Founder, Company' },
    { q: 'Our reporting went from spreadsheets to live dashboards in one quarter, with training that actually stuck.', n: 'Client name', r: 'Finance Director, Company' }
  ];

  const star = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 2l3.1 6.3 6.9 1-5 4.9 1.2 6.8L12 17.8 5.8 21l1.2-6.8-5-4.9 6.9-1z"/></svg>';

  $('#service-cards').innerHTML = services.map(s => `
    <article class="card">
      <div class="ic">${icon(s.ic)}</div>
      <h3>${s.t}</h3>
      <p>${s.d}</p>
      <ul>${s.tags.map(t => `<li>${t}</li>`).join('')}</ul>
    </article>`).join('');

  $('#reasons').innerHTML = reasons.map(r => `
    <div class="reason">
      <div class="ic">${icon(r.ic)}</div>
      <h3>${r.t}</h3>
      <p>${r.d}</p>
    </div>`).join('');

  $('#stat-grid').innerHTML = stats.map(s => `
    <div class="stat">
      <dt>${s.l}</dt>
      <dd><b data-n="${s.n}">${s.n}</b><span>${s.s}</span></dd>
    </div>`).join('');

  $('#slider').innerHTML = quotes.map(q => `
    <figure class="quote">
      <div class="stars" aria-label="5 out of 5">${star.repeat(5)}</div>
      <blockquote>“${q.q}”</blockquote>
      <figcaption class="who">
        <div class="av" aria-hidden="true">${q.n.split(' ').map(w => w[0]).join('').toUpperCase()}</div>
        <div><b>${q.n}</b><span>${q.r}</span></div>
      </figcaption>
    </figure>`).join('');

  /* ---------- Navigation ---------- */
  const nav = $('.nav');
  const burger = $('#burger');
  const menu = $('#menu');
  const setMenu = open => {
    menu.classList.toggle('open', open);
    burger.setAttribute('aria-expanded', open);
    burger.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
  };
  burger.addEventListener('click', () => setMenu(!menu.classList.contains('open')));
  $$('a', menu).forEach(a => a.addEventListener('click', () => setMenu(false)));
  document.addEventListener('keydown', e => { if (e.key === 'Escape') setMenu(false); });

  const onScroll = () => nav.classList.toggle('scrolled', scrollY > 8);
  addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  // Highlight the link of the section in view
  const navLinks = $$('.links a:not(.btn)');
  const sectionSpy = new IntersectionObserver(entries => {
    entries.forEach(en => {
      if (!en.isIntersecting) return;
      navLinks.forEach(a => a.classList.toggle('active', a.getAttribute('href') === '#' + en.target.id));
    });
  }, { rootMargin: '-45% 0px -50% 0px' });
  $$('main section[id]').forEach(s => sectionSpy.observe(s));

  /* ---------- Reveal on scroll ---------- */
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const revealSpy = new IntersectionObserver(entries => {
    entries.forEach(en => {
      if (!en.isIntersecting) return;
      const el = en.target;
      el.classList.add('in');
      $$('.card, .reason', el).forEach((c, i) => { c.style.transitionDelay = `${i * 80}ms`; });
      setTimeout(() => $$('.card, .reason', el).forEach(c => { c.style.transitionDelay = ''; }), 1400);
      revealSpy.unobserve(el);
    });
  }, { threshold: 0, rootMargin: '0px 0px -12% 0px' });
  $$('.reveal, .cards, .reasons').forEach(el => revealSpy.observe(el));

  /* ---------- Counting statistics ---------- */
  const countSpy = new IntersectionObserver(entries => {
    entries.forEach(en => {
      if (!en.isIntersecting) return;
      countSpy.unobserve(en.target);
      if (reduce) return;
      $$('[data-n]', en.target).forEach(el => {
        const end = +el.dataset.n, dur = 1600, t0 = performance.now();
        const tick = now => {
          const p = Math.min((now - t0) / dur, 1);
          el.textContent = Math.round(end * (1 - (1 - p) ** 3));
          if (p < 1) requestAnimationFrame(tick);
        };
        el.textContent = '0';
        requestAnimationFrame(tick);
      });
    });
  }, { threshold: .4 });
  countSpy.observe($('#stat-grid'));

  /* ---------- Testimonial slider ---------- */
  const slider = $('#slider');
  const step = dir => {
    const card = $('.quote', slider);
    const gap = parseFloat(getComputedStyle(slider).columnGap) || 20;
    const max = slider.scrollWidth - slider.clientWidth;
    let x = slider.scrollLeft + dir * (card.offsetWidth + gap);
    if (dir > 0 && slider.scrollLeft >= max - 4) x = 0;
    if (dir < 0 && slider.scrollLeft <= 4) x = max;
    slider.scrollTo({ left: x, behavior: reduce ? 'auto' : 'smooth' });
  };
  $('#prev').addEventListener('click', () => step(-1));
  $('#next').addEventListener('click', () => step(1));
  slider.addEventListener('keydown', e => {
    if (e.key === 'ArrowRight') { e.preventDefault(); step(1); }
    if (e.key === 'ArrowLeft') { e.preventDefault(); step(-1); }
  });

  /* ---------- Inquiry form ---------- */
  const form = $('#inquiry');
  const status = $('#status');
  const submit = $('#submit');
  const emailOk = v => /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v);

  const rules = {
    'f-name': v => v.trim().length >= 2 || 'Please enter your name.',
    'f-email': v => emailOk(v.trim()) || 'Please enter a valid email address.',
    'f-service': v => !!v || 'Please choose a service.',
    'f-msg': v => v.trim().length >= 10 || 'Please add a few words about your project.'
  };

  const check = id => {
    const el = $('#' + id);
    const res = rules[id](el.value);
    const field = el.closest('.field');
    const msg = res === true ? '' : res;
    field.classList.toggle('invalid', !!msg);
    $('.err', field).textContent = msg;
    el.setAttribute('aria-invalid', !!msg);
    return !msg;
  };
  Object.keys(rules).forEach(id => {
    const el = $('#' + id);
    el.addEventListener('blur', () => { if (el.value) check(id); });
    el.addEventListener('input', () => { if (el.closest('.field').classList.contains('invalid')) check(id); });
  });

  const say = (text, kind) => { status.className = 'status ' + kind; status.textContent = text; };

  form.addEventListener('submit', async e => {
    e.preventDefault();
    status.textContent = ''; status.className = 'status';
    const ok = Object.keys(rules).map(check).every(Boolean);
    const consent = $('#f-consent').checked;
    $('#consent-err').textContent = consent ? '' : 'Please confirm we may contact you.';
    if (!ok || !consent) {
      const first = $('.invalid input, .invalid select, .invalid textarea', form) || (!consent && $('#f-consent'));
      first && first.focus();
      return;
    }

    const data = Object.fromEntries(new FormData(form));
    data.budget = data.budget || 'Not specified';

    if (FORM_ENDPOINT) {
      submit.disabled = true;
      submit.firstChild.textContent = 'Sending… ';
      try {
        const r = await fetch(FORM_ENDPOINT, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
          body: JSON.stringify(data)
        });
        if (!r.ok) throw new Error(r.status);
        form.reset();
        say(`Thank you, ${data.name.split(' ')[0]}. Your inquiry has been sent and we'll reply within one business day.`, 'ok');
      } catch {
        say(`Sorry, the message could not be sent. Please email us at ${CONTACT_EMAIL}.`, 'bad');
      } finally {
        submit.disabled = false;
        submit.firstChild.textContent = 'Send inquiry ';
      }
      return;
    }

    // No endpoint configured: hand the inquiry to the visitor's email app.
    const body = [
      `Name: ${data.name}`, `Email: ${data.email}`, `Company: ${data.company || '-'}`,
      `Service: ${data.service}`, `Budget: ${data.budget}`, '', data.message
    ].join('\n');
    location.href = `mailto:${CONTACT_EMAIL}?subject=${encodeURIComponent('New inquiry: ' + data.service)}&body=${encodeURIComponent(body)}`;
    say(`Your email app should open with this inquiry filled in. Press send there to reach us, or write to ${CONTACT_EMAIL}.`, 'ok');
  });

  /* ---------- Footer year ---------- */
  $('#year').textContent = new Date().getFullYear();
}
