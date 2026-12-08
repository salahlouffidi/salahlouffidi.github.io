export function inspectPaymentURL(input) {
  const value = input.trim();
  const invalid = {
    verdict: 'Check the address',
    tone: 'warning',
    guidance: 'Enter a complete URL that starts with https:// or http://.',
    signals: [],
  };
  const address = /^https?:\/\/([^/?#]+)/i.exec(value);
  if (!address || /[\\\s\u0000-\u001f\u007f]/u.test(value)) return invalid;

  let url;
  try {
    url = new URL(value);
  } catch {
    return invalid;
  }
  if (!url.hostname) return invalid;

  const host = url.hostname.toLowerCase().replace(/\.$/, '');
  const paypal = host === 'paypal.com' || host.endsWith('.paypal.com');
  const lookalike = !paypal && host.includes('paypal');
  const hasUserInfo = address[1].includes('@');
  const international = host.split('.').some(label => label.startsWith('xn--'));
  const encrypted = url.protocol === 'https:';
  const signals = [encrypted ? 'HTTPS encrypts the connection. A deceptive site can still use HTTPS.' : 'This URL uses HTTP, which sends traffic without HTTPS encryption.'];

  if (hasUserInfo) signals.push('This URL includes a username field. The hostname listed above is where the connection goes.');
  if (lookalike) signals.push('This hostname contains “paypal” outside the paypal.com domain.');
  if (international) signals.push('The browser encoded an internationalized hostname. Check it carefully for lookalike characters.');
  if (url.port) signals.push('This address specifies a non-default network port. Verify the destination before continuing.');

  if (!encrypted || hasUserInfo || lookalike || international || url.port) {
    return {
      host, signals, verdict: 'Pause and verify', tone: 'warning',
      guidance: 'If you expected PayPal, open its app or type its address yourself. Confirm the recipient and total before approving a payment.',
    };
  }
  if (paypal) {
    signals.push('The hostname is paypal.com or a subdomain of paypal.com.');
    return {
      host, signals, verdict: 'Recognized PayPal hostname', tone: 'neutral',
      guidance: 'Confirm the recipient, payment amount, and reason for the request inside PayPal.',
    };
  }
  return {
    host, signals, verdict: 'Verify the merchant', tone: 'neutral',
    guidance: 'Compare the hostname with an address you already trust. Check the seller and payment details before submitting anything.',
  };
}
