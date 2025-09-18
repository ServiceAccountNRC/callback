import { AppState as FlexAppState } from '@twilio/flex-ui';
import { combineReducers, Action as ReduxAction } from 'redux';

import { SyncMapState, reduce as SyncMapReducer } from './SyncMapState';

// Register your redux store under a unique namespace
export const namespace = 'callbacks-sync';

// Extend this payload to be of type that your ReduxAction is
export interface Action extends ReduxAction {
  payload?: any;
}

// Register all component states under the namespace
export interface AppState {
  flex: FlexAppState;
  [namespace]: {
    syncMap: SyncMapState;
    // Other states
  };
}

// Combine the reducers
export const SyncClientReducer = combineReducers({
  syncMap: SyncMapReducer
})
