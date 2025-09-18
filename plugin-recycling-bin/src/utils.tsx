import Warning from "@material-ui/icons/Warning";
import moment from "moment";
import React from "react";

export const formatDateToLocale = (isoDateString: string): string => {
  try {
    return new Date(isoDateString).toLocaleString(
      navigator.language || "en-US"
    );
  } catch (err) {
    console.error(err);
    return "???";
  }
};

export const delayAsync = (millisecondsToDelay: number): Promise<void> => {
  return new Promise<void>((resolve) => {
    window.setTimeout(() => {
      resolve();
    }, millisecondsToDelay);
  });
};

//takes in a number and returns either the same number or a substring with whatsapp: removed
export const convertNumberToPhoneNumber = (number: string): string => {
  if (number.startsWith("whatsapp:")) {
    return number.substring(9);
  } else {
    return number;
  }
};

//takes in a nunber and returns either the same number or with the prefix whatsapp: added
export const convertNumberToWhatsapp = (number: string): string => {
  if (number.startsWith("whatsapp:")) {
    return number;
  } else {
    return `whatsapp:${number}`;
  }
};

//Prop - date that item received at as a string
//Filter Value - array that contains time range e.g ["This Month"]
//Potential filter values are
// - Today
// - This Week
// - This Month
//If an item is in this range we want to return false
//Otherwise return true
export const filterDateByRange = (prop: string, filterValue: any[]) => {
  //convert props into a moment (switch around the dates) and then get filter value
  const dateRange = filterValue[0];
  const itemDate = moment(prop, "DD-MM-YYYY");
  const now = moment();

  if (dateRange === "Today") {
    //return only results that are from today
    return itemDate.format("YYYY-MM-DD") !== now.format("YYYY-MM-DD");
  } else if (dateRange === "This Week") {
    //return only results that are from within today and 7 days ago inclusive
    const weekAgo = moment().subtract(7, "days");
    return !itemDate.isBetween(weekAgo, now, "dates", "[]");
  } else if (dateRange === "This Month") {
    //return only results from now to 30 days ago
    const monthAgo = moment().subtract(1, "month");
    return !itemDate.isBetween(monthAgo, now, "dates", "[]");
  }

  return false;
};
