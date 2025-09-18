import * as Flex from "@twilio/flex-ui";
import { addOrReplaceItemInStore, addOrReplaceItemsInStore, removeItemFromStore } from "../states/SyncMapState";
import { SyncClient, SyncMap, SyncMapItem } from "twilio-sync";
import { Paginator } from "twilio-sync/lib/paginator";


const EVENT_ITEM_ADDED = "itemAdded";
const EVENT_ITEM_UPDATED = "itemUpdated";
const EVENT_ITEM_REMOVED = "itemRemoved";

export const SyncMapConnector = async (manager: Flex.Manager, client: SyncClient, mapId: string, loadAndSyncItems: boolean, setActionHandlers: (map: SyncMap) => void, clearActionHandlers: (map: SyncMap) => void) => {

    let mounted: boolean = false;
    let map: SyncMap | undefined;

    const setupMap = async () => {
        if (map) {
            //clear existing
            removeMap();
        }
        try {
            //connect to map
            map = await client.map(mapId);


            //set map event handlers (if we want to load and sync data)
            if (loadAndSyncItems) {
                map.on(EVENT_ITEM_ADDED, itemAddedOrUpdated);
                map.on(EVENT_ITEM_UPDATED, itemAddedOrUpdated);
                map.on(EVENT_ITEM_REMOVED, itemRemoved);
            }

        } catch (err) {
            //failed to connect to map (bomb out)
            console.error(`error connecting to sync map with id: ${mapId}`);
            console.error(err);
            return;
        }

        //set pointer in parent for action handlers
        setActionHandlers(map);

        if (loadAndSyncItems) {
            //do intial load of data, (if requested)
            const mapIdLocal = mapId;
            try {
                await loadDataIntoStore(mapIdLocal, await map.getItems(), true);
            } catch (err) {
                console.error(`failed to load data for map: ${mapIdLocal}`);
                console.error(err);
            }
        }
    }

    await setupMap();

    async function loadDataIntoStore(mapIdLocal: string, paginator: Paginator<SyncMapItem>, clearExistingItems: boolean): Promise<void> {
        console.log(`IN LOAD DATA FOR MAP: ${mapId}, with page length: ${paginator.items.length} and next page: ${paginator.hasNextPage}`)
        if (mounted || mapId !== mapIdLocal) {
            console.log(`${mounted}: mapId (${mapId}) local: (${mapIdLocal})`)
            return;
        }

        //set page into store
        manager.store.dispatch(addOrReplaceItemsInStore(mapId, paginator.items.map(e => ({ ...e.value, id: e.key, lastUpdatedAt: e.dateUpdated })), clearExistingItems));

        // recurse arround until have all pages
        if (paginator.hasNextPage) {
            await loadDataIntoStore(mapId, await paginator.nextPage(), false);
        }

        mounted = true;
    }

    function removeMap() {
        if (map) {
            //clear pointer in parent for action handlers
            clearActionHandlers(map);
            //close conneciton (this removes event listeners for us)
            map.close();
            //unassign objects
            map = undefined;
        }
    }

    function itemAddedOrUpdated(event: { item: SyncMapItem, isLocal: boolean }) {
        if (mounted) {
            manager.store.dispatch(addOrReplaceItemInStore(mapId, { ...event.item.value, id: event.item.key, lastUpdatedAt: event.item.dateUpdated }));
        }
    }

    function itemRemoved (event: { key: string, isLocal: boolean, value: unknown }) {
        if (mounted) {
            manager.store.dispatch(removeItemFromStore(mapId, event.key));
        }
    }
}