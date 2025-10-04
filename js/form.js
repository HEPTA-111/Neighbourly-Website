const STORAGE_KEY = 'neighbourly_events_v1';

document.addEventListener('DOMContentLoaded', () => {
  const form = document.getElementById('event-form');
  if (!form) return;

  form.addEventListener('submit', function (e) {
    e.preventDefault();
    clearErrors();

    const data = {
      title: form.title.value.trim(),
      date: form.date.value,
      time: form.time.value,
      category: form.category.value,
      location: form.location.value.trim(),
      image: form.image.value.trim(),
      description: form.description.value.trim()
    };

    const errors = validate(data);
    if (Object.keys(errors).length) {
      showErrors(errors);
      return;
    }

    const events = getEvents();
    const newEvent = {
      id: cuid(),
      ...data
    };
    events.push(newEvent);
    saveEvents(events);
    document.getElementById('form-success').hidden = false;
    form.reset();
  });

  function validate(d) {
    const errs = {};
    if (!d.title) errs.title = 'Please enter a title.';
    if (!d.date) errs.date = 'Please select a date.';
    else {
      const selected = new Date(d.date);
      const today = new Date();
      today.setHours(0,0,0,0);
      if (selected < today) errs.date = 'Date cannot be in the past.';
    }
    if (!d.category) errs.category = 'Choose a category.';
    if (!d.location) errs.location = 'Add a location.';
    if (!d.description || d.description.length < 10) errs.description = 'Add a short description (10+ chars).';
    return errs;
  }

  function showErrors(errors) {
    Object.keys(errors).forEach(k => {
      const el = document.getElementById('error-' + k);
      if (el) el.textContent = errors[k];
    });
    const first = Object.keys(errors)[0];
    if (first) {
      const fld = form[first];
      if (fld) fld.focus();
    }
  }

  function clearErrors() {
    ['title','date','category','location','description'].forEach(k => {
      const el = document.getElementById('error-' + k);
      if (el) el.textContent = '';
    });
    document.getElementById('form-success').hidden = true;
  }

  function getEvents() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      return raw ? JSON.parse(raw) : [];
    } catch {
      return [];
    }
  }
  function saveEvents(list) {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(list));
  }
  function cuid() {
    return 'ev-' + Date.now().toString(36) + '-' + Math.random().toString(36).slice(2,8);
  }
});
