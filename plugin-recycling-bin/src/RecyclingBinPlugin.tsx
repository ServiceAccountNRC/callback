import React from 'react';
import * as Flex from '@twilio/flex-ui';
import { FlexPlugin } from 'flex-plugin';

import { addNavigation } from './helper';

import DeleteSweepIcon from '@material-ui/icons/DeleteSweep';
import DeleteSweepOutlinedIcon from "@material-ui/icons/DeleteSweepOutlined";
import reducers, { AppState, namespace } from './states';
import RecyclingBinContainer from './components/RecyclingBin/RecyclingBin.Container';
import { Actions } from '@twilio/flex-ui';

const PLUGIN_NAME = 'RecyclingBinPlugin';

export default class RecyclingBinPlugin extends FlexPlugin {
  constructor() {
    super(PLUGIN_NAME);
  }
  
  private fetchAndLoadPluginStrings = async(manager: Flex.Manager) => {
    try{
      const res = (await Actions.invokeAction("FetchPluginStrings", {
        pluginId: PLUGIN_NAME,
      })) as {[key:string]: string | undefined};
    }catch (err){
      console.warn(`${PLUGIN_NAME} - failed to fetchAndLoadPluginStrings`);
    }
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
    
    addNavigation(
      { label: "Recycling Bin",
        icon: <DeleteSweepOutlinedIcon />,
        iconActive: <DeleteSweepIcon />
      }, {
        name: "Recycling Bin",
        content: <RecyclingBinContainer key="RecyclingBin" />
      }
    ) 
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

    manager.store.addReducer(namespace, reducers);
  }
}
