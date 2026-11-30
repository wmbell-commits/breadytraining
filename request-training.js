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
    if (!courses.length) { show('Please select at least one training type.', true); courses.length || form.querySelector('input[name="course"]').focus(); return; }
    const data = Object.fromEntries(new FormData(form));
    data.course = courses.map(c => c.value).join(', ');
    delete data._next;
    pending = true;
    button.disabled = true;
    button.textContent = 'SENDING…';
    show('Sending your training request. Please wait.', false);
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 20000);
    try {
      const response = await fetch('https://formsubmit.co/ajax/wayne@breadytraining.com', {
        method: 'POST', headers: {'Content-Type':'application/json','Accept':'application/json'},
        body: JSON.stringify(data), signal: controller.signal
      });
      const result = await response.json();
      if (!response.ok || !(result.success === true || result.success === 'true')) throw new Error('Not confirmed');
      form.reset();
      show('Thank you! Your training request has been accepted for processing. B-Ready will contact you to confirm. If you do not hear back, call 586-646-3950.', false);
    } catch (error) {
      show('We could not confirm your submission. Your information is still here. To avoid duplicate requests, please contact wayne@breadytraining.com or call 586-646-3950 to check whether it arrived before retrying.', true);
    } finally {
      clearTimeout(timer);
      pending = false;
      button.disabled = false;
      button.textContent = 'SEND TRAINING REQUEST';
    }
  });
});