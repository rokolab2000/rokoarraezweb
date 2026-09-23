const fs = require('fs');
const path = require('path');

const targetHtml = path.join(__dirname, '..', 'public', 'roko-portfolio-6.html');
let html = fs.readFileSync(targetHtml, 'utf8');

// ════════════════════════════════════════════════════════════════
// Switch from Web3Forms to Formsubmit.co (no API key, no sign-up,
// works 100% client-side, confirmed via first-email only)
// ════════════════════════════════════════════════════════════════

const DEST_EMAIL = 'luisarraez66@gmail.com';

// ─── MAIN FORM ───────────────────────────────────────────────────
const mainSubmitRegex = /contactForm\?\.addEventListener\('submit',[\s\S]*?resetFormBtn\?\.addEventListener/;

const newMainBlock = `contactForm?.addEventListener('submit', async (e) => {
            e.preventDefault();

            // Honeypot
            const honeypotVal = document.getElementById('formHoneypot')?.value;
            if (honeypotVal) { console.warn('Bot detected.'); return; }

            // CAPTCHA
            const userCaptchaVal = parseInt(document.getElementById('formCaptcha')?.value || '0', 10);
            const errorEl = document.getElementById('captchaError');
            if (userCaptchaVal !== captchaAnswer) {
                if (errorEl) errorEl.style.display = 'block';
                return;
            }
            if (errorEl) errorEl.style.display = 'none';

            const submitBtn = contactForm.querySelector('.form-submit');
            const submitText = submitBtn?.querySelector('.form-submit__text');
            if (submitBtn) submitBtn.disabled = true;
            if (submitText) submitText.textContent = 'Enviando...';

            const name     = document.getElementById('formName')?.value || '';
            const email    = document.getElementById('formEmail')?.value || '';
            const phone    = document.getElementById('formPhone')?.value || '';
            const project  = document.getElementById('formProjectName')?.value || '';
            const interest = document.getElementById('formInterest')?.value || '';
            const priority = document.getElementById('formPriority')?.value || '';
            const website  = document.getElementById('formWebsite')?.value || '';
            const message  = document.getElementById('formMessage')?.value || '';

            try {
                const res = await fetch('https://formsubmit.co/ajax/${DEST_EMAIL}', {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json', 'Accept': 'application/json' },
                    body: JSON.stringify({
                        _subject: \`Nuevo contacto de \${name} - rokoarraez.com\`,
                        nombre:   name,
                        email:    email,
                        telefono: phone,
                        proyecto: project,
                        interes:  interest,
                        prioridad:priority,
                        web:      website,
                        mensaje:  message,
                        _template: 'table',
                        _captcha: 'false'
                    })
                });
                const data = await res.json();
                console.log('Formsubmit response:', data);

                if (data.success === 'true' || data.success === true) {
                    contactForm.style.display = 'none';
                    formSuccess?.classList.add('is-visible');
                } else {
                    if (submitBtn) submitBtn.disabled = false;
                    if (submitText) submitText.textContent = 'Enviar mensaje';
                    alert('No se pudo enviar el mensaje. Escríbenos a luisarraez66@gmail.com');
                }
            } catch (err) {
                console.error('Form error:', err);
                if (submitBtn) submitBtn.disabled = false;
                if (submitText) submitText.textContent = 'Enviar mensaje';
                alert('Error de conexión. Escríbenos directamente a luisarraez66@gmail.com');
            }
        });

        resetFormBtn?.addEventListener`;

if (mainSubmitRegex.test(html)) {
    html = html.replace(mainSubmitRegex, newMainBlock);
    console.log('✅ Main form → Formsubmit.co');
} else {
    console.log('❌ Main form regex not matched');
}

// ─── BIO FORM ────────────────────────────────────────────────────
const bioSubmitRegex = /contactFormBio\?\.addEventListener\('submit',[\s\S]*?resetFormBtnBio\?\.addEventListener/;

const newBioBlock = `contactFormBio?.addEventListener('submit', async (e) => {
            e.preventDefault();

            // Honeypot
            const honeypotVal = document.getElementById('formHoneypotBio')?.value;
            if (honeypotVal) { console.warn('Bot detected.'); return; }

            // CAPTCHA
            const userCaptchaVal = parseInt(document.getElementById('formCaptchaBio')?.value || '0', 10);
            const errorEl = document.getElementById('captchaErrorBio');
            if (userCaptchaVal !== captchaAnswerBio) {
                if (errorEl) errorEl.style.display = 'block';
                return;
            }
            if (errorEl) errorEl.style.display = 'none';

            const submitBtn = contactFormBio.querySelector('.form-submit');
            const submitText = submitBtn?.querySelector('.form-submit__text');
            if (submitBtn) submitBtn.disabled = true;
            if (submitText) submitText.textContent = 'Enviando...';

            const nameBio     = document.getElementById('formNameBio')?.value || '';
            const emailBio    = document.getElementById('formEmailBio')?.value || '';
            const phoneBio    = document.getElementById('formPhoneBio')?.value || '';
            const projectBio  = document.getElementById('formProjectNameBio')?.value || '';
            const interestBio = document.getElementById('formInterestBio')?.value || '';
            const priorityBio = document.getElementById('formPriorityBio')?.value || '';
            const websiteBio  = document.getElementById('formWebsiteBio')?.value || '';
            const messageBio  = document.getElementById('formMessageBio')?.value || '';

            try {
                const res = await fetch('https://formsubmit.co/ajax/${DEST_EMAIL}', {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json', 'Accept': 'application/json' },
                    body: JSON.stringify({
                        _subject: \`Nuevo contacto de \${nameBio} - System Bio rokoarraez.com\`,
                        nombre:   nameBio,
                        email:    emailBio,
                        telefono: phoneBio,
                        proyecto: projectBio,
                        interes:  interestBio,
                        prioridad:priorityBio,
                        web:      websiteBio,
                        mensaje:  messageBio,
                        _template: 'table',
                        _captcha: 'false'
                    })
                });
                const data = await res.json();
                console.log('Formsubmit Bio response:', data);

                if (data.success === 'true' || data.success === true) {
                    contactFormBio.style.display = 'none';
                    formSuccessBio?.classList.add('is-visible');
                } else {
                    if (submitBtn) submitBtn.disabled = false;
                    if (submitText) submitText.textContent = 'Enviar mensaje';
                    alert('No se pudo enviar el mensaje. Escríbenos a luisarraez66@gmail.com');
                }
            } catch (err) {
                console.error('Form Bio error:', err);
                if (submitBtn) submitBtn.disabled = false;
                if (submitText) submitText.textContent = 'Enviar mensaje';
                alert('Error de conexión. Escríbenos directamente a luisarraez66@gmail.com');
            }
        });

        resetFormBtnBio?.addEventListener`;

if (bioSubmitRegex.test(html)) {
    html = html.replace(bioSubmitRegex, newBioBlock);
    console.log('✅ Bio form → Formsubmit.co');
} else {
    console.log('❌ Bio form regex not matched');
}

fs.writeFileSync(targetHtml, html, 'utf8');
console.log('Done. Both forms now use Formsubmit.co');
