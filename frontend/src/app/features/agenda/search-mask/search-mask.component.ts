import { DOCUMENT } from '@angular/common';
import { Component, OnDestroy, Renderer2, ViewChild, inject } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { LABELS } from '../../../core/i18n/labels';
import { FooterActionsComponent } from '../../../shared/components/footer-actions/footer-actions.component';
import { StructureAutocompleteComponent } from '../../../shared/components/structure-autocomplete/structure-autocomplete.component';
import { Structure } from '../../../shared/models/agenda.models';
import { ResourcesListComponent } from '../results/resources-list.component';
import { TimeSlotTableComponent } from '../results/timeslot-table.component';
import { AgendaSearchStore } from '../state/agenda-search.store';

type SearchBy = 'struttura' | 'agenda' | 'erogatore';

/** Agenda search mask: pick a structure, see its providers ("Risorse") and time slots. */
@Component({
  selector: 'app-agenda-search-mask',
  standalone: true,
  imports: [FormsModule, StructureAutocompleteComponent, FooterActionsComponent, ResourcesListComponent, TimeSlotTableComponent],
  providers: [AgendaSearchStore],
  templateUrl: './search-mask.component.html',
})
export class SearchMaskComponent implements OnDestroy {
  readonly store = inject(AgendaSearchStore);
  readonly labels = LABELS;
  searchBy: SearchBy = 'struttura';

  private readonly renderer = inject(Renderer2);
  private readonly body = inject(DOCUMENT).body;

  @ViewChild(StructureAutocompleteComponent) structureField?: StructureAutocompleteComponent;

  constructor() {
    // DEM-11: red page background only while the Agenda page is shown.
    this.renderer.addClass(this.body, 'agenda-page');
  }

  ngOnDestroy(): void {
    this.renderer.removeClass(this.body, 'agenda-page');
  }

  onStructureSelected(structure: Structure): void {
    this.store.selectStructure(structure);
  }

  /** Footer PULISCI (DEM-5): reset the store and empty the Struttura field. */
  onClean(): void {
    this.store.reset();
    this.structureField?.clear();
  }

  onSearch(): void {
    this.store.load();
  }
}
