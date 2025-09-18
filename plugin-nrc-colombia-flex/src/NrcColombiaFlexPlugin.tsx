import React from "react";
import * as Flex from "@twilio/flex-ui";
import { FlexPlugin } from "flex-plugin";
import CallbacksTable from "./components/CallbacksTable/CallbacksTable.Container";
import UpdateCallbackStatus from "./components/UpdateCallbackStatus/UpdateCallbackStatusAndHistory.Container";
import reducers, { namespace } from "./states";

const PLUGIN_NAME = "NrcColombiaFlexPlugin";

export default class NrcColombiaFlexPlugin extends FlexPlugin {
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

    // add callbacks to panel 2
    flex.AgentDesktopView.defaultProps.showPanel2 = true;
    flex.AgentDesktopView.Panel2.Content.replace(
      <CallbacksTable key="callback-panel2" />
    );
    flex.AgentDesktopView.Content.add(
      <UpdateCallbackStatus key="update-callback-status" />
    );

    flex.AgentDesktopView.defaultProps.splitterOptions = {
      initialFirstPanelSize: "30%",
    };
    flex.AgentDesktopView.Panel1.defaultProps.splitterOrientation =
      Flex.SplitterOrientation.vertical;

    flex.Notifications.registerNotification({
      id: "errorNotification",
      content: "NotificationMessage", // string
      type: Flex.NotificationType.error,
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
      console.error(
        `You need FlexUI > 1.9.0 to use built-in redux; you are currently on ${Flex.VERSION}`
      );
      return;
    }

    manager.store.addReducer(namespace, reducers);
  }
}
