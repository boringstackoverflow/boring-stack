// Only values accepted by the CLI can reach a command. Never put a project
// name in a URL, a beacon, or a saved browser preference.
(function () {
  var input = document.getElementById('app-name');
  var block = document.getElementById('run-app');
  var note = document.getElementById('name-error');
  var original = block.dataset.copy;
  function update() {
    var valid = input.validity.valid;
    var command = valid ? original.replaceAll('myapp', input.value) : '';
    input.setAttribute('aria-invalid', String(!valid));
    note.hidden = valid;
    block.hidden = !valid;
    block.dataset.copy = command;
    block.querySelector('code').textContent = command;
  }
  input.addEventListener('input', update);
  document.getElementById('customize').hidden = false;
  update();
})();
