import { useCallback, useRef } from 'react';

export const useAudio = () => {
  const audioCtxRef = useRef(null);

  const getAudioContext = () => {
    if (!audioCtxRef.current) {
      audioCtxRef.current = new (window.AudioContext || window.webkitAudioContext)();
    }
    // Resume context if suspended (browser security autoplays)
    if (audioCtxRef.current.state === 'suspended') {
      audioCtxRef.current.resume();
    }
    return audioCtxRef.current;
  };

  // 1. Play standard clock ticking sound
  const playTick = useCallback(() => {
    try {
      const ctx = getAudioContext();
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();

      osc.connect(gain);
      gain.connect(ctx.destination);

      osc.type = 'triangle';
      osc.frequency.setValueAtTime(600, ctx.currentTime); // high click

      gain.gain.setValueAtTime(0.04, ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + 0.05);

      osc.start();
      osc.stop(ctx.currentTime + 0.05);
    } catch (e) {
      console.warn('Audio tick error', e);
    }
  }, []);

  // 2. Play success arpeggio
  const playCorrect = useCallback(() => {
    try {
      const ctx = getAudioContext();
      const now = ctx.currentTime;
      
      const playTone = (freq, time, duration) => {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.type = 'sine';
        osc.frequency.setValueAtTime(freq, time);
        gain.gain.setValueAtTime(0.1, time);
        gain.gain.exponentialRampToValueAtTime(0.0001, time + duration);
        osc.start(time);
        osc.stop(time + duration);
      };

      // Triumphant arpeggio (C5 -> E5 -> G5 -> C6)
      playTone(523.25, now, 0.15); // C5
      playTone(659.25, now + 0.08, 0.15); // E5
      playTone(783.99, now + 0.16, 0.15); // G5
      playTone(1046.50, now + 0.24, 0.3); // C6
    } catch (e) {
      console.warn('Audio correct chime error', e);
    }
  }, []);

  // 3. Play failure buzzy tone
  const playIncorrect = useCallback(() => {
    try {
      const ctx = getAudioContext();
      const now = ctx.currentTime;
      
      const osc1 = ctx.createOscillator();
      const osc2 = ctx.createOscillator();
      const gain = ctx.createGain();

      osc1.connect(gain);
      osc2.connect(gain);
      gain.connect(ctx.destination);

      osc1.type = 'sawtooth';
      osc2.type = 'triangle';

      osc1.frequency.setValueAtTime(150, now);
      osc1.frequency.linearRampToValueAtTime(110, now + 0.3);

      osc2.frequency.setValueAtTime(152, now);
      osc2.frequency.linearRampToValueAtTime(111, now + 0.3);

      gain.gain.setValueAtTime(0.08, now);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.35);

      osc1.start(now);
      osc2.start(now);
      osc1.stop(now + 0.35);
      osc2.stop(now + 0.35);
    } catch (e) {
      console.warn('Audio incorrect error', e);
    }
  }, []);

  // 4. Play game start alarm
  const playStart = useCallback(() => {
    try {
      const ctx = getAudioContext();
      const now = ctx.currentTime;

      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.connect(gain);
      gain.connect(ctx.destination);

      osc.type = 'square';
      osc.frequency.setValueAtTime(440, now);
      osc.frequency.setValueAtTime(880, now + 0.15);

      gain.gain.setValueAtTime(0.06, now);
      gain.gain.setValueAtTime(0.06, now + 0.15);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.35);

      osc.start(now);
      osc.stop(now + 0.35);
    } catch (e) {
      console.warn('Audio start error', e);
    }
  }, []);

  // 5. Play victory fanfare
  const playVictory = useCallback(() => {
    try {
      const ctx = getAudioContext();
      const now = ctx.currentTime;
      
      const playTone = (freq, type, time, duration, vol = 0.08) => {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.type = type;
        osc.frequency.setValueAtTime(freq, time);
        gain.gain.setValueAtTime(vol, time);
        gain.gain.exponentialRampToValueAtTime(0.0001, time + duration);
        osc.start(time);
        osc.stop(time + duration);
      };

      // Upbeat victory tune
      playTone(523.25, 'triangle', now, 0.15); // C5
      playTone(523.25, 'triangle', now + 0.15, 0.15); // C5
      playTone(523.25, 'triangle', now + 0.30, 0.15); // C5
      playTone(523.25, 'sine', now + 0.45, 0.4); // C5 (held)
      playTone(659.25, 'sine', now + 0.60, 0.4); // E5
      playTone(783.99, 'sine', now + 0.75, 0.4); // G5
      playTone(1046.50, 'sine', now + 0.90, 0.7, 0.1); // C6 (big finish)
    } catch (e) {
      console.warn('Audio victory error', e);
    }
  }, []);

  return {
    playTick,
    playCorrect,
    playIncorrect,
    playStart,
    playVictory
  };
};
export default useAudio;
