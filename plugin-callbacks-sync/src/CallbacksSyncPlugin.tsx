import React from 'react';
import * as Flex from '@twilio/flex-ui';
import { FlexPlugin } from 'flex-plugin';
import { namespace, SyncClientReducer } from './states';
import { register, removeMapItem, mutateMapItem, reloadWindow } from './services/callbacksSyncService';
import { Actions, NotificationBar } from '@twilio/flex-ui';

const PLUGIN_NAME = 'CallbacksSyncPlugin';


export default class CallbacksSyncPlugin extends FlexPlugin {
  constructor() {
    super(PLUGIN_NAME);
  }

  /**
   * This code is run when your plugin is being started
   * Use this to modify any UI components or attach to the actions framework
   *
   * @param flex { typeof Flex }
   * @param manager { Flex.Manager }
   */
  init(flex: typeof Flex, manager: Flex.Manager) {
    this.registerReducers(manager);

    // Registers a sync connector client
    register(flex, manager);

    Actions.registerAction("CallbackSyncRemoveMapItem", removeMapItem)
    Actions.registerAction("CallbackSyncMutateMapItem", mutateMapItem)

    Flex.Notifications.registerNotification({
      id: "SYNC_RELOAD_NOTIFICATION",
      closeButton: true,
      content: "User permissions have changed, please reload the page for changes to take effect.",
      timeout: 0,
      type: Flex.NotificationType.warning,
      actions: [
          <NotificationBar.Action
              onClick={() => reloadWindow()}
              label="Refresh Page"
          />
      ],
      options: {
        browser: {
            title: "Custom Notification",
            body: "Permissions changed, Please refresh the page."
        }
    }
  });

  }

  /**
   * Registers the plugin reducers
   *
   * @param manager { Flex.Manager }
   */
  private registerReducers(manager: Flex.Manager) {
    if (!manager.store.addReducer) {
      // tslint: disable-next-line
      console.error(`You need FlexUI > 1.9.0 to use built-in redux; you are currently on ${Flex.VERSION}`);
      return;
    }

    manager.store.addReducer(namespace, SyncClientReducer);
  }
}
