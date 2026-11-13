import { DOCUMENT } from '@angular/common';
import { Component, OnDestroy, OnInit, ViewChild, inject } from '@angular/core';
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
export class SearchMaskComponent implements OnInit, OnDestroy {
  readonly store = inject(AgendaSearchStore);
  readonly labels = LABELS;
  private readonly document = inject(DOCUMENT);
  searchBy: SearchBy = 'struttura';

  @ViewChild(StructureAutocompleteComponent) structureField?: StructureAutocompleteComponent;

  /** DEM-39: blue page background while the Agenda is shown (see body.page-agenda in styles.scss). */
  ngOnInit(): void {
    this.document.body.classList.add('page-agenda');
  }

  ngOnDestroy(): void {
    this.document.body.classList.remove('page-agenda');
  }

  onStructureSelected(structure: Structure): void {
    this.store.selectStructure(structure);
  }

  /** DEM-42: Struttura emptied/edited by hand: forget the previous structure, like PULISCI does. */
  onStructureCleared(): void {
    this.store.reset();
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
