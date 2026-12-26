import { Injectable, signal } from '@angular/core';

/** Ana sayfada o an okunan bölüm. Menüdeki işaret için kullanılır. */
@Injectable({ providedIn: 'root' })
export class ActiveSection {
  readonly id = signal('');
}
