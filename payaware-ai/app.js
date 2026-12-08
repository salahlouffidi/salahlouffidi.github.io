import { inspectPaymentURL } from './inspect.js';

const element = id => document.getElementById(id);
const form = element('link-form');
const input = element('payment-url');
const verdict = element('verdict');
const host = element('host');
const signals = element('signals');

form.addEventListener('submit', event => {
  event.preventDefault();
  const result = inspectPaymentURL(input.value);
  verdict.textContent = result.verdict;
  verdict.dataset.tone = result.tone;
  host.textContent = result.host ?? '';
  host.hidden = !result.host;
  signals.replaceChildren(...result.signals.map(signal => {
    const item = document.createElement('li');
    item.textContent = signal;
    return item;
  }));
  signals.hidden = result.signals.length === 0;
  element('guidance').textContent = result.guidance;
});

for (const button of document.querySelectorAll('[data-example]')) {
  button.addEventListener('click', () => {
    input.value = button.dataset.example;
    form.requestSubmit();
  });
}

const imageInputs = [element('image-file'), element('camera-file')];
const preview = element('image-preview');
const imageStatus = element('image-status');
const clearButton = element('clear-image');
const imageTypes = new Set(['image/jpeg', 'image/png', 'image/webp']);
let imageURL;

function clearPreview() {
  if (imageURL) URL.revokeObjectURL(imageURL);
  imageURL = undefined;
  preview.removeAttribute('src');
  preview.hidden = true;
  clearButton.hidden = true;
  for (const picker of imageInputs) picker.value = '';
}

for (const picker of imageInputs) {
  picker.addEventListener('change', () => {
    const file = picker.files[0];
    if (!file) return;
    clearPreview();
    if (!imageTypes.has(file.type) || file.size > 10 * 1024 * 1024) {
      imageStatus.textContent = 'Choose a JPEG, PNG or WebP image up to 10 MB.';
      return;
    }
    imageURL = URL.createObjectURL(file);
    preview.src = imageURL;
    imageStatus.textContent = 'Opening the image on this device…';
  });
}
preview.addEventListener('load', () => {
  preview.hidden = false;
  clearButton.hidden = false;
  imageStatus.textContent = 'Image preview ready. The image stays on this device.';
});
preview.addEventListener('error', () => {
  clearPreview();
  imageStatus.textContent = 'This image could not be opened. Try another file.';
});
clearButton.addEventListener('click', () => {
  clearPreview();
  imageStatus.textContent = 'JPEG, PNG or WebP up to 10 MB.';
  imageInputs[0].focus();
});
