import { signal } from '@angular/core';
import { reducedMotion } from './browser';

const LINE_PAUSE = 0.09;

/** Kodu karakter karakter açar. `typed` sonsuzken metnin tamamı görünür. */
export class Typewriter {
  readonly typed = signal(Infinity);
  readonly writing = signal(false);
  private frame = 0;

  constructor(private readonly charsPerSecond = 110) {}

  start(code: string): void {
    this.stop();
    if (reducedMotion()) return this.typed.set(Infinity);
    let position = 0;
    let budget = 0;
    let last = performance.now();
    this.typed.set(0);
    this.writing.set(true);
    const step = (now: number) => {
      budget += Math.min(0.05, (now - last) / 1000);
      last = now;
      while (position < code.length) {
        // Girintiler tek seferde gelir, satır sonlarında kısa bir nefes payı bırakılır.
        const indent = /^\n? +/.exec(code.slice(position))?.[0].length ?? 0;
        const cost = code[position] === '\n' ? LINE_PAUSE : 1 / this.charsPerSecond;
        if (budget < cost) break;
        budget -= cost;
        position += Math.max(1, indent);
      }
      this.typed.set(position);
      if (position < code.length) this.frame = requestAnimationFrame(step);
      else this.stop();
    };
    this.frame = requestAnimationFrame(step);
  }

  stop(): void {
    if (this.frame) cancelAnimationFrame(this.frame);
    this.frame = 0;
    this.writing.set(false);
  }

  /** Yazarken durdurur, dururken baştan başlatır. */
  toggle(code: string): void {
    if (this.writing()) this.stop();
    else this.start(code);
  }
}
