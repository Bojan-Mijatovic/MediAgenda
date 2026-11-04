import { Injectable, inject, signal } from '@angular/core';
import { forkJoin } from 'rxjs';
import { AgendaResource, Structure, TimeSlot } from '../../../shared/models/agenda.models';
import { AgendaApiService } from '../services/agenda-api.service';

/** State of the Agenda search mask. Provided per search-mask instance. */
@Injectable()
export class AgendaSearchStore {
  private readonly api = inject(AgendaApiService);

  /** Structures used for the search (DEM-2: the time slot service accepts several). */
  readonly selectedStructureIds = signal<string[]>([]);
  readonly resources = signal<AgendaResource[]>([]);
  readonly timeSlots = signal<TimeSlot[]>([]);
  readonly loading = signal(false);

  selectStructure(structure: Structure): void {
    if (!this.selectedStructureIds().includes(structure.id)) {
      this.selectedStructureIds.update((ids) => [...ids, structure.id]);
    }
    this.load();
  }

  /** The operator edited the Struttura field away from a picked structure (DEM-10): stop using it. */
  deselectStructure(structure: Structure): void {
    this.selectedStructureIds.update((ids) => ids.filter((id) => id !== structure.id));
    if (this.selectedStructureIds().length) {
      this.load();
    } else {
      this.resources.set([]);
      this.timeSlots.set([]);
    }
  }

  load(): void {
    const ids = this.selectedStructureIds();
    if (!ids.length) return;
    this.loading.set(true);
    forkJoin({ resources: this.api.resources(ids), slots: this.api.structureTimeSlots(ids) }).subscribe({
      next: ({ resources, slots }) => {
        this.resources.set(resources);
        this.timeSlots.set(slots);
      },
      complete: () => this.loading.set(false),
      error: () => this.loading.set(false),
    });
  }

  /** PULISCI: clears the results and the structure selection (DEM-5). */
  reset(): void {
    this.selectedStructureIds.set([]);
    this.resources.set([]);
    this.timeSlots.set([]);
  }
}
