// --- Configuration ---
const COOLDOWN_SECONDS = 60; // 1 minute cooldown

// --- Note Data ---
const noteMapping = {
    'C': 'C',
    'Cs': 'C♯ / D♭',
    'D': 'D',
    'Eb': 'E♭',
    'E': 'E',
    'F': 'F',
    'Fs': 'F♯ / G♭',
    'G': 'G',
    'Ab': 'A♭',
    'A': 'A',
    'Bb': 'B♭',
    'B': 'B'
};

const noteKeys = Object.keys(noteMapping);

// --- State Variables ---
let currentNoteKey = null;   // Key of the current note
let currentAudio = null;     // Currently loaded Audio object
let noteIsRevealed = true;   // Tracks if the note has been revealed (initially true to start the first note)
let canPlayNewNote = true;   // Tracks if the cooldown has expired
let timerInterval = null;    // Stores the interval ID for the countdown

// --- DOM Element References ---
const playNoteBtn = document.getElementById('playNoteBtn');
const revealBtn = document.getElementById('revealBtn');
const resultDiv = document.getElementById('result');

// --- Timer Functions ---

/**
 * Starts the 1-minute countdown timer.
 */
function startCooldownTimer() {
    let timeLeft = COOLDOWN_SECONDS;
    canPlayNewNote = false; // Block loading a new note

    // Update button text immediately
    playNoteBtn.textContent = `⏳ New Note in ${timeLeft}s`;
    playNoteBtn.disabled = true; // Disable the button immediately

    timerInterval = setInterval(() => {
        timeLeft--;

        if (timeLeft <= 0) {
            clearInterval(timerInterval);
            canPlayNewNote = true; // Allow new note
            playNoteBtn.disabled = false;
            playNoteBtn.textContent = '▶️ Play Next Note'; // Ready to play
        } else {
            playNoteBtn.textContent = `⏳ New Note in ${timeLeft}s`;
        }
    }, 1000);
}

// --- Game Logic Functions ---

/**
 * Loads a new random note, plays it, and updates the state.
 */
function loadAndPlayNote() {
    if (!canPlayNewNote) return; // Prevent loading if cooldown is active

    // 1. Reset state for a NEW flashcard
    resultDiv.classList.add('hidden');
    resultDiv.textContent = '';
    revealBtn.disabled = false;
    noteIsRevealed = false;

    // The play button becomes the replay button
    playNoteBtn.textContent = '🎶 Replay Note';
    playNoteBtn.disabled = false;

    // 2. Select a new random note
    const randomIndex = Math.floor(Math.random() * noteKeys.length);
    currentNoteKey = noteKeys[randomIndex];

    // 3. Load and play the new audio file
    const audioPath = `audio/${currentNoteKey}.mp3`;
    currentAudio = new Audio(audioPath);

    currentAudio.play()
        .catch(error => {
            console.error("Error playing audio. Check file paths.", error);
            alert("Error playing audio. Check the browser's console for details.");
        });
}

/**
 * Replays the currently loaded audio file from the beginning.
 */
function replayNote() {
    if (currentAudio && !noteIsRevealed) {
        currentAudio.currentTime = 0; // Rewind to the start
        currentAudio.play()
            .catch(error => {
                console.error("Error replaying audio.", error);
            });
    }
}

/**
 * Reveals the correct note to the user and starts the cooldown.
 */
function revealNote() {
    if (currentNoteKey && !noteIsRevealed) {
        const noteName = noteMapping[currentNoteKey];
        resultDiv.textContent = `The note was: ${noteName}`;
        resultDiv.classList.remove('hidden');

        revealBtn.disabled = true;
        noteIsRevealed = true; // Mark as revealed

        // START THE COOLDOWN TIMER
        startCooldownTimer();
    }
}

/**
 * Handles the logic for the main button click: New Note or Replay.
 */
function handlePlayButtonClick() {
    if (noteIsRevealed) {
        // If revealed, and we can play a new note, load the next one
        if (canPlayNewNote) {
            loadAndPlayNote();
        }
        // If revealed but can't play, do nothing (timer is running)

    } else {
        // If NOT revealed, clicking the button replays the current one
        replayNote();
    }
}

// --- Event Listeners and Initial Setup ---

playNoteBtn.addEventListener('click', handlePlayButtonClick);
revealBtn.addEventListener('click', revealNote);

// Initial setup
revealBtn.disabled = true;
playNoteBtn.textContent = '▶️ Start Ear Training'; // Initial button text