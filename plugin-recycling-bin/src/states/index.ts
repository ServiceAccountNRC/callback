import { AppState as FlexAppState } from '@twilio/flex-ui';
import { combineReducers, Action as ReduxAction } from 'redux';

export type SyncMapState = {
	maps: Partial<Record<string, ISyncMapStateItem>>;
	config: { playSoundOnMapItemAdded: boolean };
}

export interface ISyncMapStateItem {
	items: ISyncMapItem[],
	loadAndSyncItems: boolean
}

export interface ISyncMapItem {
	id: string,
	lastUpdatedAt: Date
}

// Register your redux store under a unique namespace
export const namespace = 'recycling-bin';
export const syncNamespace = "callbacks-sync"



// Extend this payload to be of type that your ReduxAction is
export interface Action extends ReduxAction {
  payload?: any;
}

// Register all component states under the namespace
export interface AppState {
  flex: FlexAppState,
  [syncNamespace]?: {
    syncMap: SyncMapState;
  };
  [namespace]:{
  };
  languages?:{
    app?:{
      selectedLanguage?: string | undefined;
    }
	}
}

export default combineReducers({
});
