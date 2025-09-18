# NRC Callbacks Sync Plugin

## Introduction
 This project moves the sync connector logic from a component folder within an existing plugin into its own plugin. This plugin once loaded, will create a slice of state 'callbacks-sync' where the maps will be stored. Other plugins can access this slice in order to retrieve the callback maps.

 ***Using this plugin will mean that other plugins should 'presume' that the slice of state created by this plugin exists. In the event of this plugin not being present or loaded incorrectly then the dependant plugins will fail to work*** 

## Twilio Setup
The following services may be added to your Flex Twilio account in order for a map to exist so you can check the functioning of the plugin.

### Sync Service
1. Create a new Twilio Sync Service using the command below:
    ```bash
    twilio api:sync:v1:services:create /
    --friendly-name "Callbacks Service"  /
    --acl-enabled
    ```
    Make a note of the generated SID you will need this for the following commands and also when setting up the functions service.

2. Create the following sync maps/docs, make a note of each SID generated as you will need some of these when setting up the functions service.
    ```bash
    #note: replace placeholders first

    #callback maps document (used for admin control)
    twilio api:sync:v1:services:documents:create /
    --service-sid <IS...> / #service sid from previous step
    --unique-name CallbackMaps /
    --data="{\"callbackMaps\":[{\"uniqueName\": \""Callbacks Map""\", \"friendlyName\": \"Callbacks Map\"}]}"

    #main items map
    twilio api:sync:v1:services:maps:create /
    --service-sid <IS...> /  #service sid from previous step
    --unique-name Callbacks Map

    ```
3. Use the Twilio console to generate a new standard API Key and Secret. You will need these in the .env file when deploying the functions service.


### Functions Service
To deploy the functions after completing the other prior steps:
1) Run `cd IVRComplete` to navigate into the correct directory
2) Duplicate the `.env.example` file and rename to `.env`
3) Throughout the prior steps you have been making notes of various sids - now you can use these to help you fill out the values in the `.env`
4) Once you have done these steps run `npm i` and then `npm run deploy` and you will have deployed the functions ready for use
## Getting Started Developing

### Twilio CLI
https://www.twilio.com/docs/twilio-cli/quickstart

Be sure to update the Twilio CLI to the latest version.
```bash
# Update the Twilio CLI
npm install twilio-cli@latest -g

# Login to Twilio account
twilio login

# After logging in, switch to correct profile
twilio profiles:use <YOUR-ACCOUNT-NAME>

```
### Plugin

Inside the flex plugin, you'll need to install the dependencies before you'll be able to run the plugin.

```bash
# Install dependencies
npm i

# Start the flex plugin
twilio flex:plugins:start

```


### Twilio Functions

The Version of Twilio has in the dependencies has to be at least version 3.6