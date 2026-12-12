// Keep searches on the device. The URL fragment makes a filtered archive
// shareable without sending search terms to the server or analytics.
(function () {
  var search = document.getElementById('issue-search');
  var input = document.getElementById('filter');
  var clear = document.getElementById('clear-search');
  var results = document.getElementById('results');
  var issues = Array.from(document.querySelectorAll('#issues li'), function (item) {
    return {item: item, text: item.textContent.toLowerCase()};
  });

  function filter() {
    var query = input.value.trim().toLowerCase();
    var terms = query.split(/\s+/);
    var count = 0;
    for (var issue of issues) {
      issue.item.hidden = !terms.every(function (term) {
        return /^#\d+$/.test(term) ? issue.text.includes(term + ' ') : issue.text.includes(term);
      });
      if (!issue.item.hidden) count++;
    }
    clear.hidden = !input.value;
    results.textContent = count ? count + (count === 1 ? ' issue' : ' issues')
      : 'No matches. Try a different keyword.';
  }

  function change() {
    filter();
    var fragment = input.value ? '#q=' + encodeURIComponent(input.value) : '';
    history.replaceState(null, '', location.pathname + location.search + fragment);
  }

  function restore() {
    if (location.hash && !location.hash.startsWith('#q=')) return;
    input.value = new URLSearchParams(location.hash.slice(1)).get('q') || '';
    filter();
  }

  input.addEventListener('input', change);
  clear.addEventListener('click', function () {
    input.value = '';
    change();
    input.focus();
  });
  window.addEventListener('hashchange', restore);
  search.hidden = false;
  filter();
  restore();
})();
