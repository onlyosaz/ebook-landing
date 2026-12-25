// Same Klaviyo list as the investor toolkit. Records which Reel or DM the person came from.
const form = document.querySelector('#agent-form');
const button = form.querySelector('button');
const statusLine = document.querySelector('#status');
const utm = new URLSearchParams(location.search);
const from = ['utm_source', 'utm_campaign'].map(k => (utm.get(k) || '').replace(/[^\w-]/g, '').slice(0, 40)).filter(Boolean).join(' / ');

form.addEventListener('submit', async event => {
  event.preventDefault();
  if (button.disabled) return;
  button.disabled = true;
  statusLine.textContent = 'Submitting your email…';
  try {
    const response = await fetch('https://a.klaviyo.com/client/subscriptions?company_id=VCwE24', {
      method: 'POST',
      headers: { 'Content-Type': 'application/vnd.api+json', Accept: 'application/vnd.api+json', revision: '2026-10-15' },
      body: JSON.stringify({ data: {
        type: 'subscription',
        attributes: {
          custom_source: 'Your First AI Agent guide' + (from ? ' - ' + from : ''),
          profile: { data: { type: 'profile', attributes: { email: form.elements.email.value.trim() } } }
        },
        relationships: { list: { data: { type: 'list', id: 'XuUE8t' } } }
      } }),
      signal: AbortSignal.timeout(12000)
    });
    if (response.status !== 202) {
      statusLine.textContent = response.status === 429 ? 'Too many attempts. Wait a moment and try again.' : 'We couldn’t submit your email. Check it and try again.';
      return;
    }
    document.querySelector('#signup').hidden = true;
    document.querySelector('#ready').hidden = false;
    document.querySelector('#ready-title').focus();
  } catch {
    statusLine.textContent = 'We couldn’t reach the signup service. Please try again.';
  } finally {
    button.disabled = false;
  }
});
