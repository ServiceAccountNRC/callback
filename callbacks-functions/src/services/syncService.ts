import Client from "twilio/lib/rest/Twilio";
import { ServiceContext } from "twilio/lib/rest/sync/v1/service";
import { backoff } from "../util";

export async function fetchAndRemoveMapItem(
  client: Client,
  serviceId: string,
  mapId: string,
  mapItemId: string,
  workerId: string
): Promise<boolean> {
  const service = client.sync.services(serviceId);

  let attempts = 1;
  let success = false;
  while (success === false && attempts <= 3) {
    //try updating and deleting
    try {
      //fetch item
      const mapItem = await service
        .syncMaps(mapId)
        .syncMapItems(mapItemId)
        .fetch();

      //modify fields locally
      mapItem.data.completed = true;
      mapItem.data.completedBy = workerId;
      mapItem.data.completedAt = new Date().toISOString();

      //call update with new data
      await mapItem.update({
        data: mapItem.data,
        ifMatch: mapItem.revision,
      });

      success = true;
    } catch (e) {
      console.error(e);
      attempts++;
      await backoff(1000)
    }
  }

  if (success) {
    return true;
  } else {
    return false;
  }
}

export async function fetchAndRecycleMapItem(
  client: Client,
  serviceId: string,
  mapId: string,
  mapItemId: string
): Promise<{ success: boolean; error: string }> {
  const service = client.sync.services(serviceId);

  let attempts = 1;
  let success = false;
  const error = "";
  while (success === false && attempts <= 3) {
    //try updating and deleting
    try {
      //fetch item
      const mapItem = await service
        .syncMaps(mapId)
        .syncMapItems(mapItemId)
        .fetch();

      //modify fields locally
      mapItem.data.completed = false;
      mapItem.data.completedBy = "";
      mapItem.data.completedAt = "";

      //call update with new data
      await mapItem.update({
        data: mapItem.data,
        ifMatch: mapItem.revision,
      });

      success = true;
    } catch (e) {
      console.error(e);
      attempts++;
      await backoff(1000)
    }
  }
  return { success, error };
}

export async function updateWorkerDocument(
  service: ServiceContext,
  workerIdentity: string,
  mapId: string,
  action: "add" | "remove"
): Promise<void> {
  //read doc / create new
  const docName = "CallbackMaps_" + workerIdentity;
  let doc;
  try {
    //try fetching
    doc = await service.documents(docName).fetch();
  } catch (err) {
    //create doc since not found
    doc = await service.documents.create({
      uniqueName: docName,
      data: { callbackMapIds: [], config: { playSoundOnMapItemAdded: false } },
    });

    //new doc, set permissions so worker can read it
    await service
      .documents(docName)
      .documentPermissions(workerIdentity)
      .update({ read: true, write: false, manage: false });
  }

  //Change doc data (add/remove mapId from callbackMapIds)
  if (action === "add") {
    //add called
    doc.data.callbackMapIds = [...(doc.data.callbackMapIds || []), mapId];
  } else {
    //remove called
    const matchedIndex = (doc.data.callbackMapIds || []).findIndex(
      (mId: string) => mId === mapId
    );

    //if it finds an index splice the array
    if (matchedIndex !== -1) {
      doc.data.callbackMapIds.splice(matchedIndex, 1);
    }
  }

  //now call the update with the new data
  await service
    .documents(docName)
    .update({ data: doc.data, ifMatch: doc.revision });
}
