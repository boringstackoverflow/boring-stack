// Keep the command readable and selectable even without clipboard permission.
document.querySelectorAll('pre.terminal[data-copy]').forEach(function (pre) {
  var button = document.createElement('button');
  button.type = 'button';
  button.className = 'copy-btn';
  var label = pre.getAttribute('aria-label');
  button.setAttribute('aria-label', 'Copy ' + label);
  button.textContent = 'Copy';
  button.setAttribute('aria-live', 'polite');
  var reset;
  button.addEventListener('click', async function () {
    clearTimeout(reset);
    try {
      await navigator.clipboard.writeText(pre.dataset.copy);
      button.textContent = 'Copied';
      button.setAttribute('aria-label', label + ' copied');
      // Only actual installs and badge copies have an analytics event.
      var event = pre.dataset.copyEvent;
      if (event && typeof bsEvent === 'function') {
        try { bsEvent(event, { label: label }); } catch (_) {}
      }
    } catch (_) {
      var range = document.createRange();
      range.selectNodeContents(pre);
      range.setEndBefore(button);
      window.getSelection().removeAllRanges();
      window.getSelection().addRange(range);
      button.textContent = 'Selected';
      button.setAttribute('aria-label', 'Copy manually from the selection');
    }
    reset = setTimeout(function () {
      button.textContent = 'Copy';
      button.setAttribute('aria-label', 'Copy ' + label);
    }, 2200);
  });
  pre.appendChild(button);
});
