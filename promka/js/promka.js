// Browser side of Promka.Web: speech, voice, camera/photo, receipt OCR, sharing.
window.promka = (() => {
    const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
    let rec = null;

    const loadScript = (src) => new Promise((ok, fail) => {
        if (document.querySelector(`script[src="${src}"]`)) return ok();
        const s = document.createElement('script');
        s.src = src; s.onload = ok; s.onerror = fail;
        document.head.appendChild(s);
    });

    return {
        speechAvailable: () => !!SR,

        listen(dotnet) {
            return new Promise(resolve => {
                if (!SR) return resolve({ text: '', error: 'unsupported' });
                rec = new SR();
                rec.lang = 'pl-PL';
                rec.interimResults = true;
                rec.continuous = true;   // push to talk: keeps listening through pauses until stopListening()
                let last = '', error = null;
                rec.onresult = e => {
                    last = Array.from(e.results).map(r => r[0].transcript).join(' ');
                    dotnet.invokeMethodAsync('Partial', last);
                };
                rec.onerror = e => { error = e.error; };
                rec.onend = () => resolve({ text: last, error: last ? null : error });
                try { rec.start(); } catch { resolve({ text: '', error: 'start' }); }
            });
        },
        stopListening() { try { rec && rec.stop(); } catch { } },

        speak(text) {
            return new Promise(done => {
                if (!('speechSynthesis' in window)) return done();
                const u = new SpeechSynthesisUtterance(text);
                u.lang = 'pl-PL'; u.pitch = 1.05;
                const v = speechSynthesis.getVoices().find(v => v.lang && v.lang.toLowerCase().startsWith('pl'));
                if (v) u.voice = v;
                u.onend = u.onerror = () => done();
                speechSynthesis.cancel();
                speechSynthesis.speak(u);
            });
        },
        stopSpeaking() { try { speechSynthesis.cancel(); } catch { } },

        pickPhoto(capture) {
            return new Promise(done => {
                const input = document.createElement('input');
                input.type = 'file'; input.accept = 'image/*';
                if (capture) input.capture = 'environment';
                input.style.display = 'none';
                document.body.appendChild(input);
                let settled = false;
                const finish = v => { if (settled) return; settled = true; input.remove(); done(v); };
                input.onchange = () => {
                    const f = input.files && input.files[0];
                    if (!f) return finish(null);
                    const r = new FileReader();
                    r.onload = () => finish(String(r.result).split(',')[1]);
                    r.onerror = () => finish(null);
                    r.readAsDataURL(f);
                };
                input.addEventListener('cancel', () => finish(null));
                input.click();
            });
        },

        async ocr(b64) {
            await loadScript('https://cdn.jsdelivr.net/npm/tesseract.js@5.1.1/dist/tesseract.min.js');
            const { data } = await Tesseract.recognize('data:image/jpeg;base64,' + b64, 'pol');
            return data.text.split('\n').map(s => s.trim()).filter(Boolean);
        },

        async share(title, text) {
            // A text that already carries its link (a shared receipt) is sent as it is.
            const url = /https?:\/\//.test(text) ? undefined : document.baseURI;
            if (navigator.share) {
                try { await navigator.share(url ? { title, text, url } : { title, text }); return 'shared'; } catch { return 'cancelled'; }
            }
            try { await navigator.clipboard.writeText(url ? text + ' ' + url : text); alert('Skopiowano. Wklej w wiadomości.'); return 'copied'; } catch { return 'failed'; }
        },
    };
})();

// iOS Safari shifts the page up for the keyboard and doesn't always shift it back.
document.addEventListener('focusout', () => setTimeout(() => window.scrollTo(0, 0), 60));
