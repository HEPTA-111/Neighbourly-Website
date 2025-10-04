const STORAGE_KEY = 'neighbourly_events_v1';

document.addEventListener('DOMContentLoaded', () => {
  const eventsContainer = document.getElementById('events-container');
  const categorySelect = document.getElementById('category');
  const sortSelect = document.getElementById('sort');
  const searchInput = document.getElementById('search');
  const noResults = document.getElementById('no-results');

  if (!getEvents().length) seedSampleEvents();

  const allEvents = getEvents();
  let updated = false;
  allEvents.forEach(ev => {
    if (!ev.image) {
      ev.image = 'assets/images/placeholder-event.jpg';
      updated = true;
    }
  });
  if (updated) saveEvents(allEvents);

  renderEvents();

  categorySelect?.addEventListener('change', renderEvents);
  sortSelect?.addEventListener('change', renderEvents);
  searchInput?.addEventListener('input', () => {
    clearTimeout(window._searchTimer);
    window._searchTimer = setTimeout(renderEvents, 200);
  });

  function getEvents() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      return raw ? JSON.parse(raw) : [];
    } catch (e) {
      console.error('Error reading events from storage', e);
      return [];
    }
  }

  function saveEvents(list) {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(list));
  }

  function seedSampleEvents() {
    const today = new Date();
    const inDays = (d) => {
      const copy = new Date(today);
      copy.setDate(copy.getDate() + d);
      return copy.toISOString().split('T')[0];
    };
    const samples = [
      {
        id: cuid(),
        title: 'Community Garden Day',
        date: inDays(4),
        time: '09:00',
        category: 'community',
        location: 'Park North',
        description: 'Help plant flowers and meet neighbours. Bring gloves and small tools if you can. All ages welcome.',
        image: 'assets/images/event1.jpeg'
      },
      {
        id: cuid(),
        title: 'Mini Book Swap',
        date: inDays(6),
        time: '14:00',
        category: 'education',
        location: 'Library Hall',
        description: 'Bring 1–3 books to swap. Tea and biscuits will be provided. Great way to meet other readers.',
        image: 'assets/images/event2.jpeg'
      },
      {
        id: cuid(),
        title: 'Street Art Walk',
        date: inDays(10),
        time: '17:30',
        category: 'arts',
        location: 'Riverside',
        description: 'Guided walk to see new murals by local artists. Wear comfortable shoes and bring a camera.',
        image: 'assets/images/event3.jpeg'
      },
      {
        id: cuid(),
        title: 'Neighbourhood Fun Run',
        date: inDays(15),
        time: '08:00',
        category: 'sports',
        location: 'Community Track',
        description: '5K community run — all ages and speeds welcome. Strollers OK. Small prize for top finishers.',
        image: 'assets/images/event4.jpeg'
      },
      {
        id: cuid(),
        title: 'Beginner Coding Workshop',
        date: inDays(17),
        time: '18:00',
        category: 'education',
        location: 'Community Centre Room 2',
        description: 'Free intro to HTML & CSS for beginners. Laptops encouraged but not required. Materials provided.',
        image: 'assets/images/event5.jpeg'
      },
      {
        id: cuid(),
        title: 'Coffee & Conversation',
        date: inDays(22),
        time: '10:30',
        category: 'community',
        location: 'Community Centre',
        description: 'Casual meet-up to welcome new neighbours. Drop in for coffee and friendly chat.',
        image: 'assets/images/event6.jpeg'
      }
    ];
    saveEvents(samples);
  }

  function renderEvents() {
    const all = getEvents();
    const q = (searchInput?.value || '').trim().toLowerCase();
    const category = categorySelect?.value || 'all';
    const sort = sortSelect?.value || 'date-asc';

    let filtered = all.filter(ev => {
      if (category !== 'all' && ev.category !== category) return false;
      if (q) {
        return (ev.title + ' ' + ev.description + ' ' + (ev.location || '')).toLowerCase().includes(q);
      }
      return true;
    });

    filtered.sort((a, b) => {
      const da = new Date(a.date);
      const db = new Date(b.date);
      return sort === 'date-desc' ? db - da : da - db;
    });

    eventsContainer.innerHTML = '';
    if (!filtered.length) {
      noResults.hidden = false;
      return;
    }
    noResults.hidden = true;

    filtered.forEach(ev => {
      if (!ev.image) ev.image = 'assets/images/placeholder-event.jpg';

      const card = document.createElement('div');
      card.className = 'event-card';
      card.setAttribute('data-id', ev.id);

      const left = document.createElement('div');
      left.className = 'event-main';

      const img = document.createElement('img');
      img.className = 'event-thumb';
      img.alt = ev.title + ' image';
      img.src = ev.image;

      const info = document.createElement('div');
      info.className = 'event-info';
      const h3 = document.createElement('h3');
      h3.textContent = ev.title;
      const pDate = document.createElement('p');
      const dateText = new Date(ev.date).toLocaleDateString(undefined, { weekday: 'short', month: 'short', day: 'numeric' });
      pDate.textContent = `${dateText} • ${ev.time || ''} • ${ev.location || ''}`;
      const desc = document.createElement('p');
      desc.className = 'muted';
      desc.textContent = ev.description;

      info.appendChild(h3);
      info.appendChild(pDate);
      info.appendChild(desc);

      left.appendChild(img);
      left.appendChild(info);

      const right = document.createElement('div');
      right.className = 'event-actions';
      const viewBtn = document.createElement('button');
      viewBtn.className = 'small-btn';
      viewBtn.textContent = 'Show more';
      viewBtn.addEventListener('click', () => toggleDetails(ev.id, desc, viewBtn));
      const delBtn = document.createElement('button');
      delBtn.className = 'small-btn';
      delBtn.textContent = 'Delete';
      delBtn.addEventListener('click', () => deleteEvent(ev.id));

      right.appendChild(viewBtn);
      right.appendChild(delBtn);

      card.appendChild(left);
      card.appendChild(right);
      eventsContainer.appendChild(card);
    });

    saveEvents(all);
  }

  function toggleDetails(id, descEl, btn) {
    if (descEl.dataset.expanded === 'true') {
      descEl.textContent = descEl.dataset.short;
      descEl.dataset.expanded = 'false';
      btn.textContent = 'Show more';
    } else {
      descEl.dataset.short = descEl.textContent;
      descEl.textContent = descEl.dataset.short + ' — For more details contact the event organiser or check the community board.';
      descEl.dataset.expanded = 'true';
      btn.textContent = 'Show less';
    }
  }

  function deleteEvent(id) {
    if (!confirm('Delete this event? This action cannot be undone.')) return;
    let list = getEvents();
    list = list.filter(ev => ev.id !== id);
    saveEvents(list);
    renderEvents();
  }

  function cuid() {
    return 'ev-' + Date.now().toString(36) + '-' + Math.random().toString(36).slice(2, 8);
  }
});
