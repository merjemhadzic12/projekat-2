let isMuted = false;

const savedMuted = localStorage.getItem('muted');
if (savedMuted === 'true') {
    isMuted = true;
}
const muteBtn = document.getElementById('muteBtn');
const bgMusic = document.getElementById('bgMusic');

// Funkcija za ažuriranje ikone dugmeta
function updateMuteIcon() {
    if (!muteBtn) return;
    muteBtn.textContent = isMuted ? '🔇' : '🔊';
}


function updateBgMusic() {
    if (!bgMusic) return;
    if (isMuted) {
        bgMusic.pause();
    } else {
        bgMusic.play().catch(() => {}); 
    }
}


if (muteBtn) {
    updateMuteIcon();

    muteBtn.addEventListener('click', () => {
        isMuted = !isMuted;
        localStorage.setItem('muted', isMuted);
        updateMuteIcon();
        updateBgMusic();
    });
}

window.addEventListener('load', () => {
    updateBgMusic();
});

// POMOĆNA FUNKCIJA ZA ZVUK
function playSound(audioElement) {
    if (isMuted || !audioElement) return;

    audioElement.currentTime = 0;
    audioElement.play().catch(() => {});
}

