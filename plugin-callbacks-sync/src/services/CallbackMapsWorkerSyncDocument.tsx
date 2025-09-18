import * as Flex from "@twilio/flex-ui";
import { getMapKeys, getWorkerIdentity } from "../states/selectors";
import { addMapToStore, removeMapFromStore, setPlaySoundOnMapItemAdded } from "../states/SyncMapState";
import { SyncClient, SyncDocument } from "twilio-sync";
import { initMapWorker } from "../api";
import { namespace } from "../states";

export const CallbackMapsWorkerSyncDocument = async (manager: Flex.Manager, client: SyncClient, showNotification: Function) => {

    let document: SyncDocument;

    const updateMaps = (mapIdsToSync: string[], syncTriggered?: boolean) => {
        console.log(`updateMaps called @ ${new Date()}`);
        console.log(manager.store.getState())
        const currentMapKeys = getMapKeys(manager.store.getState());
        console.log("currentMapKeys: " + currentMapKeys)
        mapIdsToSync.forEach(mapId => {
            const matchedIndex = currentMapKeys.findIndex(e => e === mapId);
            if (matchedIndex === -1) {
                //not found, call action to add
                manager.store.dispatch(addMapToStore(mapId, true));
            } else {
                //remove from array, as found
                currentMapKeys.splice(matchedIndex, 1);
            }
        });
        //items left in the array are in the store but not in the skills list, remove them
        if (currentMapKeys.length > 0) {
            currentMapKeys.forEach(mapIdToRemove => {
                manager.store.dispatch(removeMapFromStore(mapIdToRemove));
            });
        }
    }

    const connectToDocument = async () => {
        try {
            console.log("Worker identity:" + getWorkerIdentity(manager.store.getState()))
            document = await client.document(`CallbackMaps_${getWorkerIdentity(manager.store.getState())}`);
            console.log(document);
            document?.on("updated", (args: { value: any }) => {
                updateMaps(args.value?.callbackMapIds || [], true);

                const v = args.value?.config?.playSoundOnMapItemAdded ? true : false;
                if (v !== manager.store.getState()[namespace].syncMap.config.playSoundOnMapItemAdded) {
                    manager.store.dispatch(setPlaySoundOnMapItemAdded(v));
                } else {
                    console.warn("the same");
                    console.log(args);
                }
            });
            const docValueAsAny = (document.value as any);

            const workerSkills: string[] = manager.workerClient.attributes.routing.skills;
            updateMaps(workerSkills || []);
            if (docValueAsAny?.playSoundOnMapItemAdded !== manager.store.getState()[namespace].syncMap.config.playSoundOnMapItemAdded) {
                manager.store.dispatch(setPlaySoundOnMapItemAdded(docValueAsAny?.config?.playSoundOnMapItemAdded ? true : false));
            }
        } catch (err) {
            console.warn("failed to connect to callback maps worker sync document");
            const initRes = initMapWorker(Flex.Manager.getInstance().user.token);
            if ((await initRes).statusCode === 201) {
                //retry, now doc has been created
                await connectToDocument();
                return;
            }
            console.error(err);
            showNotification("error", "failed to connect to callback maps document for worker, please refresh the page to try again");
        }
    }

    await connectToDocument();
}

