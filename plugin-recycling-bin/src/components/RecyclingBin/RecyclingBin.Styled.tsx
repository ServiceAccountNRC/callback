import { createMuiTheme, MuiThemeProvider } from "@material-ui/core";
import React from "react";
import { RecyclingBin, Props } from "./RecyclingBin";

export const RecyclingBinStyled: React.FC<Props> = (
  props
) => {
  return (
    <MuiThemeProvider
      theme={(outerTheme) =>
        createMuiTheme({
          ...outerTheme,
          typography: {
            useNextVariants: true,
          },
          overrides: {
            MuiTableCell: {
              root: {
                fontSize: "30rem",
              },
            }
          },
        })
      }
    >
      <RecyclingBin {...props} />
    </MuiThemeProvider>
  );
};