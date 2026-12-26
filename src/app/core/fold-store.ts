import { Injectable, signal } from '@angular/core';

export type FoldId = 'experience' | 'project' | 'labs' | 'cases' | 'design' | 'about';
const KEY = 'folded';

/** Ziyaretçinin katladığı bölümler. Seçim tarayıcıda saklanır. */
@Injectable({ providedIn: 'root' })
export class FoldStore {
  private readonly folded = signal<ReadonlySet<string>>(new Set());
  private restored = false;
  /** Son değişiklik animasyonla mı gösterilsin? */
  readonly animate = signal(false);

  isFolded(id: string | undefined): boolean {
    return !!id && this.folded().has(id);
  }

  toggle(id: FoldId): void {
    this.set(id, !this.isFolded(id), true);
  }

  /** İçindeki bir yere gidilecekse bölümü beklemeden açar. */
  open(id: FoldId): void {
    if (this.isFolded(id)) this.set(id, false, false);
  }

  /** Statik sayfa hep açık gelir; saklanan seçim tarayıcıda okunur. */
  restore(): void {
    if (this.restored) return;
    this.restored = true;
    try {
      const saved: unknown = JSON.parse(localStorage.getItem(KEY) ?? '[]');
      if (Array.isArray(saved) && saved.length) this.folded.set(new Set(saved.map(String)));
    } catch {
      // Kayıt okunamazsa bölümler açık kalır.
    }
  }

  private set(id: FoldId, folded: boolean, animate: boolean): void {
    const next = new Set(this.folded());
    if (folded) next.add(id);
    else next.delete(id);
    this.animate.set(animate);
    this.folded.set(next);
    try {
      localStorage.setItem(KEY, JSON.stringify([...next]));
    } catch {
      // Depolama kapalıysa seçim yalnızca bu ziyaret için geçerli olur.
    }
  }
}
