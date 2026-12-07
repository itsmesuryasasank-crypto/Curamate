/**
 * CuraMate Medical Alarm Audio & Notification Service
 * Uses Web Audio API to synthesize medical chime alarms reliably without external audio assets.
 */

class AlarmAudioService {
  private audioCtx: AudioContext | null = null;
  private isAlarmPlaying: boolean = false;
  private loopTimer: any = null;
  private activeGainNodes: GainNode[] = [];

  private getAudioContext(): AudioContext {
    if (!this.audioCtx) {
      const AudioContextClass = window.AudioContext || (window as any).webkitAudioContext;
      this.audioCtx = new AudioContextClass();
    }
    if (this.audioCtx.state === 'suspended') {
      this.audioCtx.resume();
    }
    return this.audioCtx;
  }

  /**
   * Plays a single harmonious medical chime (C5 - E5 - G5 - C6)
   */
  public playSingleChimeTest(): void {
    try {
      const ctx = this.getAudioContext();
      const now = ctx.currentTime;

      // Frequencies for a pleasant, uplifting medical alert: C5, E5, G5, C6
      const chord = [
        { freq: 523.25, time: 0.0, dur: 0.5 },
        { freq: 659.25, time: 0.15, dur: 0.5 },
        { freq: 783.99, time: 0.30, dur: 0.6 },
        { freq: 1046.50, time: 0.45, dur: 0.9 },
      ];

      chord.forEach(({ freq, time, dur }) => {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();

        osc.type = 'sine';
        osc.frequency.setValueAtTime(freq, now + time);

        // Soft attack and smooth exponential decay
        gain.gain.setValueAtTime(0.001, now + time);
        gain.gain.exponentialRampToValueAtTime(0.22, now + time + 0.04);
        gain.gain.exponentialRampToValueAtTime(0.001, now + time + dur);

        osc.connect(gain);
        gain.connect(ctx.destination);

        osc.start(now + time);
        osc.stop(now + time + dur);
      });
    } catch (err) {
      console.warn('AudioContext playback error:', err);
    }
  }

  /**
   * Starts an active repeating alarm loop (medical chime pattern every 2.5 seconds)
   */
  public startAlarm(): void {
    if (this.isAlarmPlaying) return;
    this.isAlarmPlaying = true;

    // Immediately play the first chime
    this.playChimePattern();

    // Repeat every 2.4 seconds while alarm is active
    this.loopTimer = setInterval(() => {
      if (this.isAlarmPlaying) {
        this.playChimePattern();
      }
    }, 2400);
  }

  private playChimePattern(): void {
    try {
      const ctx = this.getAudioContext();
      const now = ctx.currentTime;

      // 4-note rhythmic medical pulse: C5, G5, E5, C6
      const pattern = [
        { freq: 523.25, time: 0.00, dur: 0.4 },
        { freq: 659.25, time: 0.18, dur: 0.4 },
        { freq: 783.99, time: 0.36, dur: 0.4 },
        { freq: 1046.50, time: 0.54, dur: 0.8 },
      ];

      pattern.forEach(({ freq, time, dur }) => {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();

        osc.type = 'sine';
        osc.frequency.setValueAtTime(freq, now + time);

        // Pleasant volume curve
        gain.gain.setValueAtTime(0.001, now + time);
        gain.gain.exponentialRampToValueAtTime(0.25, now + time + 0.05);
        gain.gain.exponentialRampToValueAtTime(0.001, now + time + dur);

        osc.connect(gain);
        gain.connect(ctx.destination);

        osc.start(now + time);
        osc.stop(now + time + dur);

        this.activeGainNodes.push(gain);
      });

      // Cleanup finished gain nodes
      setTimeout(() => {
        this.activeGainNodes = this.activeGainNodes.slice(-10);
      }, 1500);
    } catch (err) {
      console.warn('Alarm audio error:', err);
    }
  }

  /**
   * Stops the active repeating alarm and silences all current oscillators
   */
  public stopAlarm(): void {
    this.isAlarmPlaying = false;
    if (this.loopTimer) {
      clearInterval(this.loopTimer);
      this.loopTimer = null;
    }

    if (this.audioCtx) {
      // Gently ramp down any active sounds
      this.activeGainNodes.forEach((gain) => {
        try {
          gain.gain.setValueAtTime(gain.gain.value, this.audioCtx!.currentTime);
          gain.gain.exponentialRampToValueAtTime(0.0001, this.audioCtx!.currentTime + 0.08);
        } catch {
          // ignore
        }
      });
      this.activeGainNodes = [];
    }
  }

  public isPlaying(): boolean {
    return this.isAlarmPlaying;
  }

  /**
   * Request browser Desktop Notification permissions
   */
  public async requestNotificationPermission(): Promise<boolean> {
    if (!('Notification' in window)) return false;
    if (Notification.permission === 'granted') return true;
    if (Notification.permission !== 'denied') {
      const res = await Notification.requestPermission();
      return res === 'granted';
    }
    return false;
  }

  /**
   * Show a system notification if permitted
   */
  public sendNotification(title: string, body: string): void {
    if ('Notification' in window && Notification.permission === 'granted') {
      try {
        new Notification(title, {
          body,
          icon: '/favicon.ico',
          tag: 'curamate-medication-alarm',
        });
      } catch (err) {
        console.warn('Notification dispatch failed:', err);
      }
    }
  }
}

export const alarmAudioService = new AlarmAudioService();

/**
 * Format 24-hour "HH:mm" to user-friendly "h:mm A" (e.g. "08:00" -> "8:00 AM")
 */
export function formatTime12Hour(time24?: string): string {
  if (!time24) return 'Not set';
  const parts = time24.split(':');
  if (parts.length !== 2) return time24;
  let hours = parseInt(parts[0], 10);
  const minutes = parts[1];
  if (isNaN(hours)) return time24;
  const ampm = hours >= 12 ? 'PM' : 'AM';
  hours = hours % 12;
  hours = hours ? hours : 12; // '0' becomes '12'
  return `${hours}:${minutes} ${ampm}`;
}

/**
 * Provide sensible default reminder times based on clinical prescription timing
 */
export function getDefaultReminderTime(
  timing: 'Morning' | 'Afternoon' | 'Evening' | 'Night' | 'With Meals' | 'Before Sleep' | string
): string {
  switch (timing) {
    case 'Morning':
      return '08:00';
    case 'Afternoon':
      return '13:00';
    case 'Evening':
      return '18:30';
    case 'Night':
    case 'Before Sleep':
      return '21:30';
    case 'With Meals':
      return '12:30';
    default:
      return '08:00';
  }
}
