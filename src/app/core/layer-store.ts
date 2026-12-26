import { Injectable, signal } from '@angular/core';

export type LayerId = 'angular' | 'dotnet' | 'efcore' | 'sql';

/** Açılış sahnesi ile kod bölümünün paylaştığı seçim. */
@Injectable({ providedIn: 'root' })
export class LayerStore {
  readonly selected = signal<LayerId>('angular');
}
