// Both forms work as ordinary POSTs without JS. The API allows this site's
// origins to read its HTML response. An opaque response cannot prove success.
(function () {
  if (!window.fetch || !window.URLSearchParams || !window.AbortController) return;
  document.querySelectorAll('#signup-form, #showcase-form').forEach(function (form) {
    var result = form.parentElement.querySelector('[role=status]');
    var button = form.querySelector('button[type=submit]');
    var newsletter = form.id === 'signup-form';

    form.addEventListener('submit', async function (ev) {
      ev.preventDefault();
      if (button.disabled) return;
      var label = button.textContent;
      var body = new URLSearchParams(new FormData(form));
      // Attribution is optional. Never include the subscriber's address in a beacon.
      try {
        var first = bsFirstTouch();
        if (first.id) body.set('attribution_id', first.id);
        if (first.src) body.set('utm_source', first.src);
        if (first.campaign) body.set('utm_campaign', first.campaign);
        if (first.ref) body.set('ref', first.ref);
      } catch (_) {}

      var controller = new AbortController();
      var timer = setTimeout(function () { controller.abort(); }, 15000);
      button.disabled = true;
      button.textContent = 'Sending…';
      result.textContent = '';
      result.hidden = false;
      result.dataset.state = 'error';
      try {
        var response = await fetch(form.action, {method: 'POST', body: body, signal: controller.signal});
        if (response.status === 429) {
          result.textContent = 'Too many attempts. Please wait a while before trying again.';
          return;
        }
        var page = new DOMParser().parseFromString(await response.text(), 'text/html');
        var heading = page.querySelector('h1')?.textContent.trim();
        if (!response.ok) {
          var detail = page.querySelector('h1 + p')?.textContent;
          result.textContent = (response.status === 400 || response.status === 409) && detail
            ? detail : 'We couldn’t save your request. Try again or email hello@boringstack.org.';
          return;
        }
        if (newsletter && heading === "You're already subscribed") {
          result.textContent = 'You’re already subscribed to Boring Stack Weekly.';
        } else if (heading === 'Check your inbox') {
          result.textContent = newsletter
            ? 'Check your inbox. Click the confirmation link to finish subscribing. If it’s missing, check your spam folder.'
            : 'Check your inbox. Confirm your email to put your project in the review queue.';
        } else {
          result.textContent = 'We couldn’t verify the response. Check your inbox before trying again.';
          return;
        }
        result.dataset.state = 'success';
        form.reset();
      } catch (_) {
        result.textContent = 'We couldn’t confirm your request. Check your connection and inbox, then try again.';
      } finally {
        clearTimeout(timer);
        button.disabled = false;
        button.textContent = label;
      }
    });
  });
})();
