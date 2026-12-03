/**
 * Sends a form in the background and reports back in the form's status line.
 *
 * mode 'cors':    services that answer with JSON (Web3Forms, Formspree). A non-2xx answer is an error.
 * mode 'no-cors': services that only redirect (Buttondown, Kit). The browser can't read their answer,
 *                 so a send that reaches them counts as done.
 * If the form has no action yet (data-connected="no"), nothing is sent and `soon` is shown.
 */
export interface FormMessages {
  soon: string;
  sending: string;
  done: string;
  failed: string;
}

export function wireForm(form: HTMLFormElement, msgs: FormMessages, onDone?: () => void) {
  const status = form.querySelector<HTMLElement>('[role="status"]');
  const button = form.querySelector<HTMLButtonElement>('button[type="submit"]');
  const say = (t: string) => { if (status) status.textContent = t; };

  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    if (form.dataset.connected !== 'yes') { say(msgs.soon); return; }

    const data = new FormData(form);
    // A filled-in trap field means a bot: act like it worked and send nothing.
    if (data.get('botcheck')) { say(msgs.done); onDone?.(); return; }

    // "redirect" is only for browsers posting without JavaScript (they follow it to our thank-you page).
    // A background send must get the service's JSON answer instead, so leave it out here.
    data.delete('redirect');

    const mode = form.dataset.mode === 'no-cors' ? 'no-cors' : 'cors';
    if (button) button.disabled = true;
    form.setAttribute('aria-busy', 'true');
    say(msgs.sending);
    try {
      const res = await fetch(form.action, {
        method: 'POST',
        body: data,
        mode,
        headers: mode === 'cors' ? { Accept: 'application/json' } : undefined,
      });
      if (mode === 'cors' && !res.ok) throw new Error(String(res.status));
      form.reset();
      say(msgs.done);
      onDone?.();
    } catch {
      say(msgs.failed);
    } finally {
      if (button) button.disabled = false;
      form.removeAttribute('aria-busy');
    }
  });
}
