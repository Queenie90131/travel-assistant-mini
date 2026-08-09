export interface HomeUiState {
  selectedDay: string;
  selectedView: 'map' | 'timeline';
}

export type HomeUiEvent =
  | { type: 'SELECT_DAY'; dayId: string }
  | { type: 'SELECT_VIEW'; view: 'map' | 'timeline' };

export function initialHomeUiState(dayId: string): HomeUiState {
  return { selectedDay: dayId, selectedView: 'map' };
}

export function reduceHomeUi(state: HomeUiState, event: HomeUiEvent): HomeUiState {
  return event.type === 'SELECT_DAY'
    ? { ...state, selectedDay: event.dayId }
    : { ...state, selectedView: event.view };
}
