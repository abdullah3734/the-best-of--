// --- HTML Elementlerini Seçme ---
const startScreen = document.getElementById('start-screen');
const tournamentScreen = document.getElementById('tournament-screen');
const winnerScreen = document.getElementById('winner-screen');

const songCard1 = document.getElementById('song1');
const songCard2 = document.getElementById('song2');
const winnerSongElement = document.getElementById('winner-song');

// Tur Sayacı Elementleri
const roundNameElement = document.getElementById('round-name');
const matchInfoElement = document.getElementById('match-info');

// Butonlar
document.getElementById('start-16').addEventListener('click', () => startTournament(16));
document.getElementById('start-32').addEventListener('click', () => startTournament(32));
document.getElementById('start-128').addEventListener('click', () => startTournament(128));
document.getElementById('start-full').addEventListener('click', () => startTournament(allSongs.length));
document.getElementById('restart').addEventListener('click', () => {
    winnerScreen.classList.add('hidden');
    startScreen.classList.remove('hidden');
});

// Şarkı Kartlarına Tıklama Olayları
songCard1.addEventListener('click', () => selectSong(0));
songCard2.addEventListener('click', () => selectSong(1));


// --- Turnuva Mantığı Değişkenleri ---
let currentRoundSongs = [];
let nextRoundWinners = [];
let matchIndex = 0;

// Tur Sayacı Değişkenleri
let currentRound = 0;
let totalRounds = 0;


// --- Ana Fonksiyonlar ---

/**
 * Verilen şarkı sayısına göre toplam tur sayısını hesaplar.
 * Örn: 16 şarkı için log2(16) = 4 tur.
 * Küsuratlı sayılar için (örn: 687) yukarı yuvarlayarak hesaplar.
 */
function calculateTotalRounds(songCount) {
    if (songCount <= 1) return 0;
    // Standart turnuva mantığı (2'nin kuvvetleri) için Math.log2 kullanılır.
    // Bizim esnek mantığımız için döngü daha güvenilir.
    let count = songCount;
    let rounds = 0;
    while (count > 1) {
        count = Math.ceil(count / 2);
        rounds++;
    }
    return rounds;
}

/**
 * Ekrondaki tur sayacı bilgisini günceller.
 */
function updateRoundInfo() {
    const remainingRounds = totalRounds - currentRound;
    let roundDisplayName = `Tur ${currentRound} / ${totalRounds}`;

    if (currentRoundSongs.length === 2) {
        roundDisplayName = "🏆 FİNAL 🏆";
    } else if (currentRoundSongs.length === 4) {
        roundDisplayName = "Yarı Final";
    } else if (currentRoundSongs.length === 8) {
        roundDisplayName = "Çeyrek Final";
    }
    
    const totalMatchesInRound = Math.floor(currentRoundSongs.length / 2);
    const currentMatchNumber = (matchIndex / 2) + 1;

    roundNameElement.innerText = roundDisplayName;
    matchInfoElement.innerText = `Maç: ${currentMatchNumber} / ${totalMatchesInRound}`;
}


/**
 * Turnuvayı başlatır, şarkıları karıştırır ve ilk turu hazırlar.
 * @param {number} songCount - Turnuvaya katılacak şarkı sayısı.
 */
function startTournament(songCount) {
    // Şarkıları karıştır ve istenen sayıda şarkıyı seç
    const shuffledSongs = [...allSongs].sort(() => 0.5 - Math.random());
    currentRoundSongs = shuffledSongs.slice(0, songCount);

    // Tek sayıda şarkı varsa, birini direkt sonraki tura geçir (opsiyonel, şimdilik çift sayı varsayıyoruz)
    if (currentRoundSongs.length % 2 !== 0) {
        const luckySong = currentRoundSongs.pop();
        nextRoundWinners.push(luckySong);
    }
    
    // Tur sayacı ayarları
    totalRounds = calculateTotalRounds(songCount);
    currentRound = 1;
    
    // Değişkenleri sıfırla
    matchIndex = 0;
    nextRoundWinners = [];

    // Ekranları yönet
    startScreen.classList.add('hidden');
    winnerScreen.classList.add('hidden');
    tournamentScreen.classList.remove('hidden');
    
    displayNextMatch();
}

/**
 * Ekrana bir sonraki karşılaşmayı getirir.
 */
function displayNextMatch() {
    // Eğer mevcut tur bittiyse, yeni tura geç
    if (matchIndex >= currentRoundSongs.length) {
        currentRoundSongs = [...nextRoundWinners];
        if (currentRoundSongs.length % 2 !== 0 && currentRoundSongs.length > 1) {
            const luckySong = currentRoundSongs.pop();
            nextRoundWinners = [luckySong];
        } else {
            nextRoundWinners = [];
        }
        matchIndex = 0;
        currentRound++;
    }

    // Kazanan belli olduysa turnuvayı bitir
    if (currentRoundSongs.length < 2) {
        showWinner();
        return;
    }

    // Tur bilgisini ve şarkıları ekrana yazdır
    updateRoundInfo();
    songCard1.innerText = currentRoundSongs[matchIndex];
    songCard2.innerText = currentRoundSongs[matchIndex + 1];
}

/**
 * Kullanıcının seçtiği şarkıyı bir sonraki tura taşır.
 * @param {number} winnerIndex - Kazanan şarkının indeksi (0 veya 1).
 */
function selectSong(winnerIndex) {
    const winner = currentRoundSongs[matchIndex + winnerIndex];
    nextRoundWinners.push(winner);
    
    matchIndex += 2;
    displayNextMatch();
}

/**
 * Kazananı ekranda gösterir.
 */
function showWinner() {
    tournamentScreen.classList.add('hidden');
    winnerScreen.classList.remove('hidden');
    winnerSongElement.innerText = `🏆 ${currentRoundSongs[0]}`;
}