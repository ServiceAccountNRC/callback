import { AppState, namespace, syncNamespace } from "./index";
import { createCachedSelector } from "re-reselect";
import { Callback, convertToCallbackItem } from "../models";
import { TaskContextProps } from "@twilio/flex-ui";

export const getWorkerIdentity = (state: AppState): string => state.flex.worker.attributes?.contact_uri.substr(7) || "";
export const getWorkerName = (state: AppState): string => state.flex.worker.attributes?.full_name || "";
export const getFlexToken = (state: AppState): string => state.flex.session.ssoTokenPayload.token;
export const getWorkerIsAvailable = (state: AppState): boolean => state.flex.worker.activity?.available ? true : false;


const getMaps = (state: AppState) => state[syncNamespace]?.syncMap.maps || [];
export const getMapEntries = createCachedSelector(
	getMaps,
	(maps) => Object.entries(maps)
)((_) => "map-entries");

export const getMapKeys = createCachedSelector(
	getMaps,
	(maps) => Object.keys(maps)
)((_) => "map-keys");

export const getActiveCallbackItems = createCachedSelector(
	getMapEntries,
	(entries) => entries
		.flatMap(([mapId, mapStoreItemEntry ]) => mapStoreItemEntry?.items?.filter(e => e.id !== "options")
			.map(e => convertToCallbackItem(mapId, e.id, e)) || [])
		.filter(e => !e.completed)
)((_) => "all-map-items");

export const getCompleteCallbackItems = createCachedSelector(
	getMapEntries,
	(entries) => entries
		.flatMap(([mapId, mapStoreItemEntry]) => mapStoreItemEntry?.items?.filter(e => e.id !== "options")
			.map(e => convertToCallbackItem(mapId, e.id, e)) || [])
		.filter(e => e.completed)
)((_) => "all-map-items");

export const getWorkerTasks = (state: AppState) => state.flex.worker.tasks;

export const getActiveChats = createCachedSelector(
    getWorkerTasks,
    (tasks) => {
        const res: {taskSid: string, channelSid: string}[] = [];
        tasks.forEach(e => {
            const channelSid = e.attributes?.channelSid;
            if(channelSid){
                res.push({taskSid: e.sid, channelSid});
            }
        });
        return res;
    }
)((_) => "active-chats");

export const getAllCallbackItems = createCachedSelector(
    getMapEntries,
    (entries) => entries
        .flatMap(([mapId, mapStoreItemEntry]) => 
        mapStoreItemEntry?.items?.map(e => 
            convertToCallbackItem(mapId, e.id, e)) || [])
)((_) => "all-map-items");

export const getCallbackItemForCurrentTask = (state: AppState, props: TaskContextProps): Callback|undefined => {
    const channelSid = props.chatChannel?.source?.sid;
    if(!channelSid){
        return undefined;
    }   
    return getAllCallbackItems(state).find(e => e.channelSid === channelSid);   
}