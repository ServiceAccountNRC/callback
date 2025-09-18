# Recycling Bin Plugin

## Introduction

This plugin is designed as an extension to the callbacks table plugin. Adding this provides the ability to view a table of the callbacks that have been previously completed from the callbacks table. Users can still view the information provided in the standard callbacks table but are unable to make any alterations. The main purpose is to allow a user to 'recycle' a callback which will then cause it to re-appear on the standard callbacks table for example, if it was accidently completed or needs to be re visited. 

## Setup

The use of this plugin assumes use of the callbacks table plugin and that the relevant set up has been done for this. Assuming so, this plugin should retrieve data from the same services and sync maps.

*** NOTE: this plugin has been designed with the stand alone callbacks sync connector plugin in mind. This should also be included to ensure correct functioning ***

Make sure you have [Node.js](https://nodejs.org) as well as [`npm`](https://npmjs.com). We support Node >= 10.12 (and recommend the _even_ versions of Node). Afterwards, install the dependencies by running `npm install`:

```bash
cd recycling-bin

# If you use npm
npm install
```

