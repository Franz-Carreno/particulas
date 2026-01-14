document.addEventListener('DOMContentLoaded', () => {
    const noBtn = document.getElementById('no-btn');
    const yesBtn = document.getElementById('yes-btn');
    const questionContainer = document.getElementById('question-container');
    const confirmationCard = document.getElementById('confirmation-card');
    // El audio empezará por defecto en el segundo 25
    const DEFAULT_START_AT = 25; // seconds

    // No hay controles visibles del tiempo: usamos DEFAULT_START_AT.

    // No hay controles visibles del tiempo; usamos DEFAULT_START_AT.

    // Helper: reproducir audio desde una marca de tiempo (segundos)
    function playAudioFrom(startAt) {
        const audio = document.getElementById('song');
        console.debug('playAudioFrom called, audio element:', !!audio, 'startAt:', startAt);
        // Si no hay fuente (o la fuente no es válida), usar fallback remoto para probar
        const fallback = 'TinkerBell - A las Hadas Reunirán (letra  latino).mp3';
        if (!audio) {
            console.warn('No se encontró el elemento audio con id "song"');
            return;
        }
        // Si no hay fuente, asignar el fallback para asegurar reproducción
        if (!audio.currentSrc || audio.currentSrc.trim() === '') {
            console.debug('Asignando fallback de audio:', fallback);
            audio.src = fallback;
        }
        // si la fuente falla, reasignar el fallback y reintentar reproducir
        const onErrorSrc = () => {
            console.debug('Audio source error, re-asignando fallback');
            audio.src = fallback;
            audio.removeEventListener('error', onErrorSrc);
            try { audio.load(); } catch (e) { /* ignore */ }
            // play again cuando se pueda
            if (audio.readyState > 0 && !isNaN(audio.duration)) {
                try { audio.currentTime = startAt; } catch (e) { /* ignore */ }
                audio.play().catch(err => console.warn('Reproducción fallida en retry:', err));
            }
        };
        audio.addEventListener('error', onErrorSrc, { once: true });
        const setAndPlay = () => {
            const dur = isFinite(audio.duration) ? audio.duration : NaN;
            if (!isNaN(dur) && dur > 0) {
                if (startAt > dur) startAt = Math.max(0, dur - 0.1);
            }
            try { audio.currentTime = startAt; } catch (e) { /* ignore */ }
            audio.volume = 0.8;
                        const playPromise = audio.play();
            if (playPromise !== undefined) playPromise.catch(err => {
                console.warn('Reproducción de audio bloqueada o fallida:', err);
                // Mostrar toast con mensaje de error para el usuario
                const errToast = document.createElement('div');
                errToast.textContent = 'No fue posible reproducir el audio (ver consola)';
                errToast.style.position = 'fixed';
                errToast.style.bottom = '20px';
                errToast.style.left = '50%';
                errToast.style.transform = 'translateX(-50%)';
                errToast.style.background = 'rgba(255,0,0,0.8)';
                errToast.style.color = '#fff';
                errToast.style.padding = '0.6rem 1rem';
                errToast.style.borderRadius = '20px';
                errToast.style.zIndex = '9999';
                errToast.style.fontFamily = 'Outfit, sans-serif';
                document.body.appendChild(errToast);
                setTimeout(() => { errToast.remove(); }, 3000);
            });
        };

            if (audio.readyState > 0 && !isNaN(audio.duration)) {
            setAndPlay();
        } else {
            audio.addEventListener('loadedmetadata', function loaded() { setAndPlay(); audio.removeEventListener('loadedmetadata', loaded); }, { once: true });
            try { audio.load(); } catch (e) { /* ignore */ }
        }
    }

    // Optional: preview button handler (reproducir sin cambiar interfaz)
    // No hay boton de previsualización en la UI, por lo que no añadimos listeners.

    // Function to move the 'No' button
    const moveButton = () => {
        const btnRect = noBtn.getBoundingClientRect();

        // Si el botón no es fijo, crea un espacio para evitar el salto de layout
        if (window.getComputedStyle(noBtn).position !== 'fixed') {
            const spacer = document.createElement('div');
            spacer.style.width = `${btnRect.width}px`;
            spacer.style.height = `${btnRect.height}px`;
            noBtn.parentNode.insertBefore(spacer, noBtn);
            noBtn.style.position = 'fixed';
            noBtn.style.zIndex = '1000';
        }

        // Limitar el movimiento a un área nominal de 1257x699 px.
        // Si la ventana es más pequeña, el área se ajusta para que siempre quede dentro de la ventana.
        const nominalAreaWidth = 1257;
        const nominalAreaHeight = 699;
        const windowWidth = window.innerWidth;
        const windowHeight = window.innerHeight;

        // Tamaño efectivo del área (no mayor que la ventana)
        const areaWidth = Math.min(nominalAreaWidth, windowWidth);
        const areaHeight = Math.min(nominalAreaHeight, windowHeight);
        const maxX = areaWidth - btnRect.width;
        const maxY = areaHeight - btnRect.height;

        // Evita valores negativos
        const safeMaxX = Math.max(0, maxX);
        const safeMaxY = Math.max(0, maxY);

        const randomX = Math.floor(Math.random() * safeMaxX);
        const randomY = Math.floor(Math.random() * safeMaxY);

        // Centrar el área nominal dentro de la ventana (si el área es menor que la ventana)
        const offsetX = Math.max(0, Math.floor((windowWidth - areaWidth) / 2));
        const offsetY = Math.max(0, Math.floor((windowHeight - areaHeight) / 2));

        noBtn.style.left = `${offsetX + randomX}px`;
        noBtn.style.top = `${offsetY + randomY}px`;
    };

    // Keep button in bounds on resize
    window.addEventListener('resize', () => {
        if (noBtn.style.position === 'fixed') {
            moveButton();
        }
    });

    // Event listeners for 'No' button
    // Use mouseover for desktop
    noBtn.addEventListener('mouseover', moveButton);

    // Optional: click handler just in case they manage to click it (mobile maybe)
    noBtn.addEventListener('click', (e) => {
        e.preventDefault();
        moveButton();
    });

    // Event listener for 'Yes' button
    yesBtn.addEventListener('click', () => {
        console.debug('yesBtn clicked');
        try { playAudioFrom(DEFAULT_START_AT); } catch (e) { console.warn('Error al intentar reproducir audio en click:', e); }
        // Hide the question container
        questionContainer.style.display = 'none';

        // Show the confirmation card
        confirmationCard.classList.remove('hidden');
        // Small delay to allow display:block to apply before adding visible class for transition
        setTimeout(() => {
            confirmationCard.classList.add('visible');
            createConfetti();
            // Reproducir la canción al hacer clic en 'Si' desde la marca de tiempo seleccionada
            // Empieza desde el segundo 25
            try { playAudioFrom(DEFAULT_START_AT); } catch (e) { console.warn('No se pudo reproducir el audio:', e); }
        }, 10);
        // Mostrar toast corto de confirmación de reproducción para feedback al usuario
        const toast = document.createElement('div');
        toast.textContent = 'Reproduciendo…';
        toast.style.position = 'fixed';
        toast.style.bottom = '20px';
        toast.style.left = '50%';
        toast.style.transform = 'translateX(-50%)';
        toast.style.background = 'rgba(0,0,0,0.6)';
        toast.style.color = '#fff';
        toast.style.padding = '0.6rem 1rem';
        toast.style.borderRadius = '20px';
        toast.style.zIndex = '9999';
        toast.style.fontFamily = 'Outfit, sans-serif';
        document.body.appendChild(toast);
        setTimeout(() => { toast.remove(); }, 2500);
    });

    // Simple confetti effect for extra flair
    function createConfetti() {
        const colors = ['#ff4d6d', '#ff8fa3', '#c9184a', '#fff'];

        for (let i = 0; i < 50; i++) {
            const confetti = document.createElement('div');
            confetti.style.position = 'fixed';
            confetti.style.width = '10px';
            confetti.style.height = '10px';
            confetti.style.backgroundColor = colors[Math.floor(Math.random() * colors.length)];
            confetti.style.left = Math.random() * 100 + 'vw';
            confetti.style.top = '-10px';
            confetti.style.borderRadius = '50%';
            confetti.style.zIndex = '999';
            confetti.style.transition = 'all 3s ease-out';

            document.body.appendChild(confetti);

            setTimeout(() => {
                confetti.style.top = '100vh';
                confetti.style.transform = `rotate(${Math.random() * 360}deg)`;
            }, 100);

            // Cleanup
            setTimeout(() => {
                confetti.remove();
            }, 3000);
        }
    }
});
