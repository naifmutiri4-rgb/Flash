/* The few things the pieces cannot do with HTML and CSS alone. Works on the document or on a shadow root: start(root). */
export function start(root = document) {
  root.addEventListener('click', (e) => {
    const link = e.target.closest('a[href="#"]');
    if (link) e.preventDefault();
    const button = e.target.closest('button');
    if (!button) return;
    const input = button.parentElement?.querySelector(':scope > input[inputmode="numeric"]:not([maxlength="1"])');
    if (input) return step(button, input);
    if (/__fav$/.test(button.className)) return button.setAttribute('aria-pressed', String(button.getAttribute('aria-pressed') !== 'true'));
    // A close button removes the message it sits in; menus, drawers and dialogs belong to the page that opens them.
    if (/__(close|x|undo)$/.test(button.className)) button.closest('.o-alerts__item, .o-toasts__toast')?.remove();
    if (/^o-cookie__(yes|min)$/.test(button.className)) button.closest('.o-cookie__card').remove();
  });
  root.addEventListener('submit', (e) => { if (e.target.getAttribute('action') === '#') e.preventDefault(); });
  root.addEventListener('input', (e) => {
    const box = e.target;
    if (box.maxLength !== 1 || box.inputMode !== 'numeric') return;
    box.value = box.value.replace(/\D/g, '');
    if (box.value) boxes(box)[boxes(box).indexOf(box) + 1]?.focus();
  });
  root.addEventListener('keydown', (e) => {
    const box = e.target;
    if (e.key === 'Backspace' && box.maxLength === 1 && !box.value) boxes(box)[boxes(box).indexOf(box) - 1]?.focus();
  });
  // A code pasted into any box fills them all.
  root.addEventListener('paste', (e) => {
    const box = e.target;
    if (box.maxLength !== 1 || box.inputMode !== 'numeric') return;
    const digits = (e.clipboardData.getData('text').match(/\d/g) ?? []);
    if (!digits.length) return;
    e.preventDefault();
    boxes(box).forEach((b, i) => { b.value = digits[i] ?? ''; });
    boxes(box)[Math.min(digits.length, boxes(box).length) - 1].focus();
  });
}

const boxes = (box) => [...box.closest('fieldset, form').querySelectorAll('input[maxlength="1"]')];

function step(button, input) {
  const buttons = [...input.parentElement.querySelectorAll(':scope > button')];
  const up = buttons.indexOf(button) === buttons.length - 1;
  const next = Math.max(1, (Number.parseInt(input.value, 10) || 1) + (up ? 1 : -1));
  input.value = String(next);
  input.dispatchEvent(new Event('change', { bubbles: true }));
}
