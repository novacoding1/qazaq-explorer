// Premium Futuristic Web Audio Ambient Synthesizer
let audioCtx = null;
let masterGain = null;
let oscillators = [];
let intervals = [];

// Soft chords for space-ambient atmosphere (frequencies in Hz)
// Progression: A min 9, F maj 7, D min 9, G major sus4
const CHORDS = [
  [110.00, 220.00, 329.63, 392.00, 493.88], // A-C-E-G-B (Am9)
  [87.31, 174.61, 261.63, 349.23, 440.00],  // F-A-C-F-A (Fmaj7)
  [73.42, 146.83, 220.00, 293.66, 369.99],  // D-F-A-D-F# (Dmin9/Dmaj9)
  [98.00, 196.00, 293.66, 392.00, 440.00]   // G-B-D-G-A (Gsus4)
];

export const startAmbientSynth = () => {
  if (audioCtx && audioCtx.state !== 'closed') return;

  try {
    // 1. Initialize Context
    const AudioContextClass = window.AudioContext || window.webkitAudioContext;
    audioCtx = new AudioContextClass();
    
    // 2. Master Output & Filter (Low Pass for warm space sound)
    masterGain = audioCtx.createGain();
    masterGain.gain.setValueAtTime(0, audioCtx.currentTime);
    
    const lpFilter = audioCtx.createBiquadFilter();
    lpFilter.type = 'lowpass';
    lpFilter.frequency.setValueAtTime(320, audioCtx.currentTime); // Warm cutoff
    
    // 3. Stereo Delay (Space expansion)
    const delay = audioCtx.createDelay(1.0);
    delay.delayTime.setValueAtTime(0.6, audioCtx.currentTime);
    
    const feedback = audioCtx.createGain();
    feedback.gain.setValueAtTime(0.4, audioCtx.currentTime);
    
    // Wire up delay feedback loop
    delay.connect(feedback);
    feedback.connect(delay);
    
    // Wire overall chain
    masterGain.connect(lpFilter);
    lpFilter.connect(audioCtx.destination);
    
    // Parallel delay feed
    lpFilter.connect(delay);
    delay.connect(audioCtx.destination);

    // 4. Fade in master gain smoothly
    masterGain.gain.linearRampToValueAtTime(0.25, audioCtx.currentTime + 3);

    let activeChordIndex = 0;
    
    const playChord = (chord) => {
      // Clear previous active voices smoothly
      const now = audioCtx.currentTime;
      oscillators.forEach(osc => {
        try {
          osc.gainNode.gain.linearRampToValueAtTime(0, now + 2);
          setTimeout(() => {
            try { osc.stop(); } catch(e) {}
          }, 2500);
        } catch(e) {}
      });
      oscillators = [];

      // Create new voices for the chord
      chord.forEach((freq, idx) => {
        const osc = audioCtx.createOscillator();
        const oscGain = audioCtx.createGain();
        
        // Custom cyber wave mixture (sine & triangle)
        osc.type = idx % 2 === 0 ? 'sine' : 'triangle';
        osc.frequency.setValueAtTime(freq, now);
        
        // Subtle micro-detuning for chorus effect
        osc.detune.setValueAtTime((Math.random() - 0.5) * 8, now);
        
        oscGain.gain.setValueAtTime(0, now);
        // Fade voices in gradually at different speeds
        const fadeTime = 2 + Math.random() * 2;
        const targetVol = (1.5 / chord.length) * (idx === 0 ? 0.8 : 0.4); // Bass is slightly louder
        
        oscGain.gain.linearRampToValueAtTime(targetVol, now + fadeTime);
        
        osc.connect(oscGain);
        oscGain.connect(masterGain);
        
        osc.gainNode = oscGain;
        osc.start(now);
        oscillators.push(osc);
      });
    };

    // Trigger first chord immediately
    playChord(CHORDS[activeChordIndex]);

    // Loop chords every 8 seconds
    const intervalId = setInterval(() => {
      if (!audioCtx || audioCtx.state === 'closed') return;
      activeChordIndex = (activeChordIndex + 1) % CHORDS.length;
      playChord(CHORDS[activeChordIndex]);
      
      // Dynamic Filter Sweep
      const sweepFreq = 280 + Math.sin(Date.now() / 8000) * 120;
      lpFilter.frequency.linearRampToValueAtTime(sweepFreq, audioCtx.currentTime + 4);
    }, 8000);

    intervals.push(intervalId);

  } catch (err) {
    console.error("Web Audio Synth initialization failed:", err);
  }
};

export const stopAmbientSynth = () => {
  intervals.forEach(clearInterval);
  intervals = [];

  if (masterGain && audioCtx) {
    try {
      const now = audioCtx.currentTime;
      masterGain.gain.linearRampToValueAtTime(0, now + 1.5);
      
      setTimeout(() => {
        if (audioCtx) {
          audioCtx.close();
          audioCtx = null;
        }
      }, 1600);
    } catch (e) {
      audioCtx = null;
    }
  }
};
