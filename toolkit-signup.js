const freebieForm = document.querySelector('#freebie-form');
const signupButton = freebieForm.querySelector('button[type="submit"]');
const signupStatus = document.querySelector('#signup-status');
const signupSection = document.querySelector('#toolkit-signup');
const toolkitContent = document.querySelector('#toolkit-content');
const toolkitAccessKey = 'build-between-toolkit-signup-v1';

const klaviyoEndpoint = 'https://a.klaviyo.com/client/subscriptions?company_id=VCwE24';
const buildBetweenListId = 'XuUE8t';

function openToolkit(fromSignup = false) {
  toolkitContent.hidden = false;
  signupSection.hidden = true;

  const requestedSection = document.getElementById(location.hash.slice(1));
  if (requestedSection && toolkitContent.contains(requestedSection)) {
    requestedSection.scrollIntoView();
  } else if (fromSignup) {
    document.querySelector('#chapter-title').focus();
  }
}

try {
  if (localStorage.getItem(toolkitAccessKey) === 'accepted') openToolkit();
} catch {
  // Signup still works during this visit if browser storage is unavailable.
}

signupButton.disabled = false;

freebieForm.addEventListener('submit', async event => {
  event.preventDefault();
  if (signupButton.disabled) return;

  const email = freebieForm.elements.email.value.trim();
  signupButton.disabled = true;
  signupStatus.textContent = 'Submitting your email…';

  try {
    const response = await fetch(klaviyoEndpoint, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/vnd.api+json',
        Accept: 'application/vnd.api+json',
        revision: '2026-10-15'
      },
      body: JSON.stringify({
        data: {
          type: 'subscription',
          attributes: {
            custom_source: 'Build Between website – 90-day investor toolkit',
            profile: { data: { type: 'profile', attributes: { email } } }
          },
          relationships: {
            list: { data: { type: 'list', id: buildBetweenListId } }
          }
        }
      }),
      signal: AbortSignal.timeout(12000)
    });

    if (response.status !== 202) {
      signupStatus.textContent = response.status === 429
        ? 'Too many attempts. Wait a moment and try again.'
        : 'We couldn’t submit your email. Check it and try again.';
      return;
    }

    try {
      localStorage.setItem(toolkitAccessKey, 'accepted');
    } catch {
      // The toolkit can still open for the current visit.
    }
    freebieForm.reset();
    openToolkit(true);
  } catch {
    signupStatus.textContent = 'We couldn’t reach the signup service. Please try again.';
  } finally {
    signupButton.disabled = false;
  }
});
