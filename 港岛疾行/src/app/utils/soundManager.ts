// 8-bit风格音效管理器
class SoundManager {
  private audioContext: AudioContext | null = null;
  private masterVolume = 0.3;

  constructor() {
    // 延迟初始化，等待用户交互
  }

  private initAudioContext() {
    if (!this.audioContext) {
      this.audioContext = new (window.AudioContext || (window as any).webkitAudioContext)();
    }
  }

  // 创建8-bit风格的音效
  private playTone(frequency: number, duration: number, type: OscillatorType = 'square') {
    this.initAudioContext();
    if (!this.audioContext) return;

    const oscillator = this.audioContext.createOscillator();
    const gainNode = this.audioContext.createGain();

    oscillator.connect(gainNode);
    gainNode.connect(this.audioContext.destination);

    oscillator.type = type;
    oscillator.frequency.value = frequency;

    gainNode.gain.setValueAtTime(this.masterVolume, this.audioContext.currentTime);
    gainNode.gain.exponentialRampToValueAtTime(0.01, this.audioContext.currentTime + duration);

    oscillator.start(this.audioContext.currentTime);
    oscillator.stop(this.audioContext.currentTime + duration);
  }

  // 点击音效
  click() {
    this.playTone(800, 0.05);
  }

  // 消除音效
  pop() {
    this.initAudioContext();
    if (!this.audioContext) return;

    const frequencies = [400, 500, 600];
    frequencies.forEach((freq, index) => {
      setTimeout(() => {
        this.playTone(freq, 0.1);
      }, index * 30);
    });
  }

  // 完成订单金币音效
  coin() {
    this.initAudioContext();
    if (!this.audioContext) return;

    const frequencies = [523, 659, 784, 1047];
    frequencies.forEach((freq, index) => {
      setTimeout(() => {
        this.playTone(freq, 0.1);
      }, index * 50);
    });
  }

  // 升级音效
  fanfare() {
    this.initAudioContext();
    if (!this.audioContext) return;

    const melody = [
      { freq: 523, dur: 0.15 },
      { freq: 659, dur: 0.15 },
      { freq: 784, dur: 0.15 },
      { freq: 1047, dur: 0.3 },
    ];

    melody.forEach((note, index) => {
      setTimeout(() => {
        this.playTone(note.freq, note.dur);
      }, index * 150);
    });
  }

  // 配送完成叮咚音效
  ding() {
    this.initAudioContext();
    if (!this.audioContext) return;

    this.playTone(1047, 0.1);
    setTimeout(() => {
      this.playTone(784, 0.2);
    }, 100);
  }

  // 通关庆祝音效
  victory() {
    this.initAudioContext();
    if (!this.audioContext) return;

    const melody = [
      523, 587, 659, 698, 784, 880, 988, 1047
    ];

    melody.forEach((freq, index) => {
      setTimeout(() => {
        this.playTone(freq, 0.15);
      }, index * 100);
    });
  }

  // 错误音效
  error() {
    this.playTone(200, 0.2, 'sawtooth');
  }

  // 打通隧道音效
  breakthrough() {
    this.initAudioContext();
    if (!this.audioContext) return;

    for (let i = 0; i < 5; i++) {
      setTimeout(() => {
        this.playTone(300 + i * 100, 0.05);
      }, i * 50);
    }
  }

  // 2倍分数音效
  doubleScore() {
    this.playTone(880, 0.15);
    setTimeout(() => {
      this.playTone(1100, 0.15);
    }, 80);
  }
}

export const soundManager = new SoundManager();
