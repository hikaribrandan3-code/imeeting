document.addEventListener('DOMContentLoaded', () => {

    // ===== NAVBAR SCROLL =====
    const navbar = document.getElementById('navbar');
    window.addEventListener('scroll', () => {
        navbar.classList.toggle('scrolled', window.scrollY > 60);
    });

    // ===== CUSTOM CURSOR =====
    const customCursor = document.getElementById('ai-cursor');
    const cursorBubble = document.getElementById('cursor-bubble');
    let mouseX = -200, mouseY = -200, cursorX = -200, cursorY = -200;
    let bubbleTimeout;

    document.addEventListener('mousemove', (e) => {
        mouseX = e.clientX;
        mouseY = e.clientY;
    });

    function animateCursor() {
        cursorX += (mouseX - cursorX) * 0.18;
        cursorY += (mouseY - cursorY) * 0.18;
        customCursor.style.transform = `translate(${cursorX + 12}px, ${cursorY + 12}px)`;
        requestAnimationFrame(animateCursor);
    }
    animateCursor();

    const phrases = [
        "Transcribiendo...",
        "Grabando reunión...",
        "Generando resumen...",
        "Identificando acciones...",
        "Procesando audio...",
        "Listo para grabar",
        "Analizando contexto...",
        "Whisper AI activo"
    ];

    function showBubble(text) {
        clearTimeout(bubbleTimeout);
        cursorBubble.textContent = text;
        cursorBubble.classList.add('visible');
        bubbleTimeout = setTimeout(() => cursorBubble.classList.remove('visible'), 2800);
    }

    function randomBubble() {
        showBubble(phrases[Math.floor(Math.random() * phrases.length)]);
        setTimeout(randomBubble, 6000 + Math.random() * 5000);
    }
    setTimeout(randomBubble, 2000);

    document.querySelectorAll('.feature-card').forEach(card => {
        const title = card.querySelector('.feature-title');
        card.addEventListener('mouseenter', () => { if (title) showBubble(title.textContent + '...'); });
        card.addEventListener('mouseleave', () => cursorBubble.classList.remove('visible'));
    });

    document.querySelectorAll('[id$="download-btn"], .plan-btn, .btn-primary').forEach(btn => {
        btn.addEventListener('mouseenter', () => showBubble('Descargando iMeeting...'));
        btn.addEventListener('mouseleave', () => cursorBubble.classList.remove('visible'));
    });

    // ===== SCROLL REVEAL =====
    const revealObserver = new IntersectionObserver((entries) => {
        entries.forEach(e => { if (e.isIntersecting) e.target.classList.add('active'); });
    }, { threshold: 0.12 });
    document.querySelectorAll('.reveal').forEach(el => revealObserver.observe(el));

    // ===== STEP HIGHLIGHT =====
    const hiwSteps = document.querySelectorAll('.hiw-step');
    const stepObserver = new IntersectionObserver((entries) => {
        entries.forEach(e => {
            if (e.isIntersecting) {
                hiwSteps.forEach(s => s.classList.remove('active-step'));
                e.target.classList.add('active-step');
            }
        });
    }, { threshold: 0.6 });
    hiwSteps.forEach(s => stepObserver.observe(s));

    // ===== RECORDING TIMER SIMULATION =====
    const timerEl = document.getElementById('rec-timer');
    const recBtn = document.getElementById('rec-btn');
    let seconds = 0;
    let isRecording = false;
    let timerInterval;

    function formatTime(s) {
        const h = Math.floor(s / 3600).toString().padStart(2, '0');
        const m = Math.floor((s % 3600) / 60).toString().padStart(2, '0');
        const sec = (s % 60).toString().padStart(2, '0');
        return `${h}:${m}:${sec}`;
    }

    if (recBtn) {
        recBtn.addEventListener('click', () => {
            if (!isRecording) {
                isRecording = true;
                recBtn.innerHTML = `<svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor"><rect x="6" y="6" width="12" height="12" rx="2"/></svg> Detener`;
                recBtn.style.background = '#374151';
                timerInterval = setInterval(() => {
                    seconds++;
                    if (timerEl) timerEl.textContent = formatTime(seconds);
                }, 1000);
            } else {
                isRecording = false;
                recBtn.innerHTML = `<svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor"><circle cx="12" cy="12" r="8"/></svg> Grabar`;
                recBtn.style.background = '';
                clearInterval(timerInterval);
                seconds = 0;
                if (timerEl) timerEl.textContent = '00:00:00';
            }
        });
    }

    // ===== ANIMATED TRANSCRIPT IN TERMINAL =====
    const terminalBody = document.getElementById('terminal-body');
    if (!terminalBody) return;

    const conversations = [
        {
            lines: [
                { speaker: 'Tu', text: 'necesitamos terminar el modulo de pagos para el viernes' },
                { speaker: 'iMeeting', text: 'Accion registrada: Terminar modulo de pagos — Vence: viernes.' },
                { speaker: 'Tu', text: 'juan se encarga del backend y maria del frontend' },
                { speaker: 'iMeeting', text: 'Asignado: Juan (backend), Maria (frontend).' },
            ]
        },
        {
            lines: [
                { speaker: 'Cliente', text: 'nos gustaria ver una demo la proxima semana' },
                { speaker: 'iMeeting', text: 'Accion: Coordinar demo — Responsable: Tu equipo.' },
                { speaker: 'Tu', text: 'perfecto, les enviamos el link por correo' },
                { speaker: 'iMeeting', text: 'Nota: Enviar link de demo por correo al cliente.' },
            ]
        },
        {
            lines: [
                { speaker: 'Tu', text: 'el presupuesto del Q3 tiene que ser aprobado hoy' },
                { speaker: 'iMeeting', text: 'Alta prioridad: Aprobar presupuesto Q3 — Hoy.' },
                { speaker: 'Tu', text: 'lo presento en la reunion de las 3pm' },
                { speaker: 'iMeeting', text: 'Nota: Presentacion de presupuesto — 3:00 PM.' },
            ]
        }
    ];

    let convIndex = 0;
    let lineIndex = 0;
    let charIndex = 0;
    let currentLineEl = null;
    let isTyping = false;
    let terminalStarted = false;

    function createLine(speaker) {
        const wrap = document.createElement('div');
        wrap.classList.add('t-line-wrap');
        const sp = document.createElement('span');
        sp.classList.add('t-speaker');
        if (speaker === 'iMeeting') sp.classList.add('ai');
        sp.textContent = speaker;
        const txt = document.createElement('span');
        txt.classList.add('t-text');
        const cursor = document.createElement('span');
        cursor.classList.add('t-cursor');
        cursor.textContent = '|';
        wrap.appendChild(sp);
        wrap.appendChild(txt);
        wrap.appendChild(cursor);
        terminalBody.appendChild(wrap);
        terminalBody.scrollTop = terminalBody.scrollHeight;
        return { wrap, txt, cursor };
    }

    function typeLine() {
        const conv = conversations[convIndex];
        const line = conv.lines[lineIndex];

        if (!currentLineEl) {
            currentLineEl = createLine(line.speaker);
            charIndex = 0;
        }

        if (charIndex < line.text.length) {
            currentLineEl.txt.textContent += line.text[charIndex];
            charIndex++;
            terminalBody.scrollTop = terminalBody.scrollHeight;
            const speed = line.speaker === 'iMeeting' ? 20 : 45 + Math.random() * 15;
            setTimeout(typeLine, speed);
        } else {
            currentLineEl.cursor.classList.add('hidden');
            currentLineEl = null;
            lineIndex++;

            if (lineIndex >= conv.lines.length) {
                // End of conversation: pause then restart
                setTimeout(() => {
                    terminalBody.innerHTML = '';
                    convIndex = (convIndex + 1) % conversations.length;
                    lineIndex = 0;
                    setTimeout(typeLine, 400);
                }, 3500);
            } else {
                const delay = line.speaker === 'iMeeting' ? 400 : 800;
                setTimeout(typeLine, delay);
            }
        }
    }

    const terminalEl = document.querySelector('.terminal-mockup');
    const terminalObserver = new IntersectionObserver((entries) => {
        if (entries[0].isIntersecting && !terminalStarted) {
            terminalStarted = true;
            setTimeout(typeLine, 800);
        }
    }, { threshold: 0.3 });
    if (terminalEl) terminalObserver.observe(terminalEl);
});
