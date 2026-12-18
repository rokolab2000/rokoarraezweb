const fs = require('fs');
const path = require('path');

const targetHtml = path.join(__dirname, '..', 'public', 'roko-portfolio-6.html');
let html = fs.readFileSync(targetHtml, 'utf8');

// ─── MAIN FORM ────────────────────────────────────────────────────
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
                const res = await fetch('/mail.php', {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json', 'Accept': 'application/json' },
                    body: JSON.stringify({
                        nombre: name, email, telefono: phone, proyecto: project,
                        interes: interest, prioridad: priority, web: website, mensaje: message
                    })
                });
                const data = await res.json();
                console.log('Mail response:', data);

                if (data.success) {
                    contactForm.style.display = 'none';
                    formSuccess?.classList.add('is-visible');
                } else {
                    if (submitBtn) submitBtn.disabled = false;
                    if (submitText) submitText.textContent = 'Enviar mensaje';
                    alert('No se pudo enviar: ' + (data.message || 'Intenta de nuevo'));
                }
            } catch (err) {
                console.error('Error:', err);
                if (submitBtn) submitBtn.disabled = false;
                if (submitText) submitText.textContent = 'Enviar mensaje';
                alert('Error de conexión. Escríbenos directamente a luisarraez66@gmail.com');
            }
        });

        resetFormBtn?.addEventListener`;

if (mainSubmitRegex.test(html)) {
    html = html.replace(mainSubmitRegex, newMainBlock);
    console.log('✅ Formulario principal → /mail.php');
} else {
    console.log('❌ Regex no encontrado para formulario principal');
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
                const res = await fetch('/mail.php', {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json', 'Accept': 'application/json' },
                    body: JSON.stringify({
                        nombre: nameBio, email: emailBio, telefono: phoneBio, proyecto: projectBio,
                        interes: interestBio, prioridad: priorityBio, web: websiteBio, mensaje: messageBio
                    })
                });
                const data = await res.json();
                console.log('Mail Bio response:', data);

                if (data.success) {
                    contactFormBio.style.display = 'none';
                    formSuccessBio?.classList.add('is-visible');
                } else {
                    if (submitBtn) submitBtn.disabled = false;
                    if (submitText) submitText.textContent = 'Enviar mensaje';
                    alert('No se pudo enviar: ' + (data.message || 'Intenta de nuevo'));
                }
            } catch (err) {
                console.error('Error Bio:', err);
                if (submitBtn) submitBtn.disabled = false;
                if (submitText) submitText.textContent = 'Enviar mensaje';
                alert('Error de conexión. Escríbenos directamente a luisarraez66@gmail.com');
            }
        });

        resetFormBtnBio?.addEventListener`;

if (bioSubmitRegex.test(html)) {
    html = html.replace(bioSubmitRegex, newBioBlock);
    console.log('✅ Formulario Bio → /mail.php');
} else {
    console.log('❌ Regex no encontrado para formulario Bio');
}

fs.writeFileSync(targetHtml, html, 'utf8');
console.log('Listo. Ambos formularios apuntan a /mail.php');
