document.addEventListener('DOMContentLoaded', () => {
  const form = document.getElementById('trainingForm');
  const status = document.getElementById('success');
  if (!form || !status) return;
  const button = form.querySelector('button[type="submit"]');
  let pending = false;
  function show(message, error) {
    status.textContent = message;
    status.style.display = 'block';
    status.style.borderLeftColor = error ? '#b42318' : '#ffc400';
    status.style.background = error ? '#fff1ef' : '#f8f2d9';
    status.setAttribute('role', error ? 'alert' : 'status');
  }
  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    if (pending) return;
    const courses = [...form.querySelectorAll('input[name="course"]:checked')];
    if (!courses.length) {
      show('Please select at least one training type.', true);
      form.querySelector('input[name="course"]').focus();
      return;
    }
    const data = new FormData(form);
    data.set('course', courses.map(c => c.value).join(', '));
    for (const key of ['_next', '_captcha', '_template']) data.delete(key);
    pending = true;
    button.disabled = true;
    button.textContent = 'SENDING…';
    form.setAttribute('aria-busy', 'true');
    show('Sending your training request. Please wait.', false);
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 15000);
    try {
      const response = await fetch('https://formspree.io/f/mdegrwny', {
        method: 'POST', headers: {'Accept':'application/json'},
        body: data, signal: controller.signal
      });
      const result = await response.json();
      if (!response.ok || result.ok !== true) {
        const detail = Array.isArray(result.errors) ? result.errors.map(x => x.message).filter(Boolean).join(' ') : '';
        show('Your request was not confirmed. ' + (detail ? detail + ' ' : '') + 'Your information is still here. Please contact B-Ready at 586-646-3950 or wayne@breadytraining.com if you need assistance.', true);
        return;
      }
      form.reset();
      show('Thank you! Your training request has been received. B-Ready will contact you to confirm your training needs.', false);
    } catch (error) {
      show('We could not confirm your submission. Your information is still here. Please call 586-646-3950 or email wayne@breadytraining.com to check whether your request arrived before retrying.', true);
    } finally {
      clearTimeout(timer);
      pending = false;
      button.disabled = false;
      button.textContent = 'SEND TRAINING REQUEST';
      form.removeAttribute('aria-busy');
    }
  });
});