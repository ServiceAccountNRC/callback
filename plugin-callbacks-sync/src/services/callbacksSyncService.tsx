import * as Flex from "@twilio/flex-ui";
import { getSyncToken } from "../api";
import { SyncClient, SyncMap } from "twilio-sync";
import { ConnectionState } from "twilio-sync/lib/client";
import { Mutator } from "twilio-sync/lib/interfaces/mutator";
import { CallbackMapsWorkerSyncDocument } from "./CallbackMapsWorkerSyncDocument";
import { delayAsync } from "../utils";
import { addMapToStore } from "../states/SyncMapState";
import { getMapEntries } from "../states/selectors";
import { SyncMapConnector } from "./SyncMapConnector";

let mapRefs: SyncMap[] = [];

enum SyncClientConnectorState {
  "connecting",
  "connected",
  "error",
}

export const register = async (flex: typeof Flex, manager: Flex.Manager) => {
  const SYNC_NOTIFICATION_ID = "sync-client-notification";
  const SYNC_NOTIFICATION_PREFIX = "SyncClient: ";

  flex.Notifications.registerNotification({
    id: SYNC_NOTIFICATION_ID,
    content: SYNC_NOTIFICATION_PREFIX,
    closeButton: false,
    type: Flex.NotificationType.error,
    timeout: 0,
    actions: [
      <Flex.NotificationBar.Action
        onClick={() => reloadWindow()}
        label="Reload Page"
      />,
    ],
  });

  const hideSyncNotificationBar = () => {
    flex.Notifications.dismissNotificationById(SYNC_NOTIFICATION_ID);
  };

  const showSyncNotificationBar = (
    type: "warning" | "error",
    message: string
  ) => {
    const item =
      flex.Notifications.registeredNotifications.get(SYNC_NOTIFICATION_ID);
    if (item) {
      item.content = SYNC_NOTIFICATION_PREFIX + message;
      item.type =
        type === "warning"
          ? Flex.NotificationType.warning
          : Flex.NotificationType.error;
      flex.Notifications.showNotification(SYNC_NOTIFICATION_ID);
    }
  };

  const updateTokenRes = await getSyncToken(
    Flex.Manager.getInstance().user.token
  );
  
  if (!updateTokenRes.responseObj?.Token) {
    console.error("No Token Bad");
    return;
  }
  const client = new SyncClient(updateTokenRes.responseObj.Token);
  let status = SyncClientConnectorState.connected;

  const connectionErrorHandler = async (error: {
    terminal: boolean;
    message: string;
    httpStatusCode?: number;
    errorCode?: number;
  }) => {
    console.error("SyncClientConnector:connectionError");
    console.error(
      error.message ||
        "terminal connection error occoured, please refresh the page to try again"
    );
    if (error.terminal) {
      showSyncNotificationBar(
        "error",
        "terminal connection error occoured, please refresh the page to try again"
      );
    }
    status = SyncClientConnectorState.error;
  };

  const connectionStateChanged = (connectionState: ConnectionState) => {
    switch (connectionState) {
      case "connecting":
      case "disconnecting":
        status = SyncClientConnectorState.connecting;
        showSyncNotificationBar(
          "warning",
          "connecting to sync service, please wait ..."
        );
        break;
      case "connected":
        status = SyncClientConnectorState.connected;
        hideSyncNotificationBar();
        break;
      default:
        status = SyncClientConnectorState.error;
        showSyncNotificationBar(
          "error",
          `issue connecting to sync service, status is: ${connectionState}. please refresh the page to try again`
        );
    }
  };

  const renewToken = async () => {
    const updateTokenRes = await getSyncToken(
      Flex.Manager.getInstance().user.token
    );
    if (updateTokenRes.responseObj?.Token) {
      await client?.updateToken(updateTokenRes.responseObj?.Token);
    }
  };

  //set client event handlers
  client.on("connectionError", connectionErrorHandler);
  client.on("connectionStateChanged", connectionStateChanged);
  client.on("tokenAboutToExpire", renewToken);

  const tokenRes = await getSyncToken(Flex.Manager.getInstance().user.token);

  if (tokenRes.error || !tokenRes.responseObj?.Token) {
    console.error(tokenRes.error || "failed to get sync token from API");
    showSyncNotificationBar(
      "error",
      "failed to get sync token from API, please refresh the page to try again"
    );
    return;
  }

  if (status == SyncClientConnectorState.connected) {
    {
      client
        ? await CallbackMapsWorkerSyncDocument(
            manager,
            client,
            showSyncNotificationBar
          )
        : null;
    }
    {
      console.log(getMapEntries(manager.store.getState()));
    }
    {
      getMapEntries(manager.store.getState())?.map(
        ([mapStoreItemId, mapStoreItemEntry]) =>
          client
            ? SyncMapConnector(
                manager,
                client,
                mapStoreItemId,
                mapStoreItemEntry?.loadAndSyncItems || false,
                setMapActionHandlers,
                clearMapActionHandlers
              )
            : null
      ) || null;
    }
  } else {
    return;
  }
};

export const reloadWindow = () => {
  if (window && window.location) {
    window.location.reload();
  }
};

export const removeMapItem = async (payload: {
  mapId: string;
  itemKey: string;
}) => {
  const map = await getMapForAction(payload.mapId);
  return map.remove(payload.itemKey);
};

export const mutateMapItem = async (payload: {
  mapId: string;
  itemKey: string;
  mutatorFunction: Mutator;
  newTtl?: number;
}) => {
  console.log("retrieving map");
  const map = await getMapForAction(payload.mapId);
  console.log("Firing mutation");
  return map.mutate(
    payload.itemKey,
    payload.mutatorFunction,
    payload.newTtl ? { ttl: payload.newTtl } : undefined
  );
};

const getMapForAction = async (mapId: string): Promise<SyncMap> => {
  let match = mapRefs.find((e) => e.sid === mapId || e.uniqueName === mapId);
  if (match) {
    return match;
  }
  Flex.Manager.getInstance().store.dispatch(addMapToStore(mapId, false));
  await delayAsync(400);
  match = mapRefs.find((e) => e.sid === mapId || e.uniqueName === mapId);
  if (match) {
    return match;
  }
  throw new Error(`map object with mapId: ${mapId} not found`);
};

const setMapActionHandlers = (map: SyncMap) => {
  clearMapActionHandlers(map);
  mapRefs.push(map);
};

const clearMapActionHandlers = (map: SyncMap) => {
  mapRefs = mapRefs.filter(
    (e) => e.sid !== map.sid && e.uniqueName !== map.uniqueName
  );
};
