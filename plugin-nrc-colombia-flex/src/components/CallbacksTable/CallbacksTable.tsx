import React from "react";
import MUIDataTable, { MUIDataTableColumn } from "mui-datatables";
import { StateToProps } from "./CallbacksTable.Container";
import {
  filterDateByRange,
  formatDateToLocale,
  convertNumberToPhoneNumber
} from "../../utils";
import CallbackActionsColumn from "../CallbackActionsColumn/CallbackActionsColumn.Container";
import { createMuiTheme, MuiThemeProvider } from "@material-ui/core/styles";
import { AudioStyled } from "./CallbacksTable.Styled";

const getMuiTheme = () =>
  createMuiTheme({
    overrides: {
		MuiGridList:{
			root:{
				width: "200px !important"
			}
		},
		MuiGridListTile: {
			root:{
				marginTop: "-10% !important",
				width: "100% !important"
			}
		}
    },
  });

const columns: MUIDataTableColumn[] = [
  {
    name: "mapId",
    label: "Map ID",
    options: {
      display: "false",
      filter: false,
      sort: false,
    }
  },
  {
    name: "mapItemId",
    label: "ID",
    options: {
      display: "false",
      filter: false,
      sort: false,
    }
  },
  {
    name: "initialCallDate",
    label: "Request Received At",
    options: {
      display: "true",
      customBodyRender: (value) => formatDateToLocale(value),
      filter: true,
      filterType: "dropdown",
      customFilterListOptions: { render: (v) => `View Requests From: ${v}` },
      filterOptions: {
        names: ["This Month", "This Week", "Today"],
        logic: filterDateByRange,
      },
    },
  },
  {
    name: "name",
    label: "Name",
    options: {
      display: "true",
      filter: false,
      sort: false,
      customBodyRender: (value) => <AudioStyled
      style={{ position: "relative" }}
      controls={true}
      src={value}
      />
      
    }
  },
  {
    name: "phoneNumber",
    label: "Phone Number",
    options: {
      display: "true",
      sort: false,
      customBodyRender: (value) => convertNumberToPhoneNumber(value),
    },
  },
  {
    name: "queue",
    label: "Queue",
    options: {
      display: "true"
    }
  },
  {
    name: "actions",
    label: "Actions",
    options: {
      display: "true",
      filter: false,
      sort: false,
      customBodyRender: (value, tableMeta) => <CallbackActionsColumn tableMeta={tableMeta} />
    }
  }
];

export type CallbacksTableProps = StateToProps;

type ColumnVisibility = {
  name: string;
  visible: "true" | "false" | "excluded" | undefined;
};

interface CallbacksTableState {
  rowsExpanded: number[];
  visibleColumns: ColumnVisibility[];
}

export class CallbacksTable extends React.PureComponent<CallbacksTableProps, CallbacksTableState> {
  readonly state = {
    rowsExpanded: [],
    visibleColumns: columns.map((column) => {
      return {
        name: column.name,
        visible: column.options ? column.options.display : "false",
      };
    }),
  };

  componentDidUpdate(prevProps: CallbacksTableProps) {

    if (this.props.items.length < prevProps.items.length) {
      // items removed from table, might need to remove index from rows expanded
      const removedItems = prevProps.items.filter(
        (prevItem) => !this.props.items.find((currentItem) => prevItem.mapItemId === currentItem.mapItemId)
      );

      const removedIndexes = removedItems.map((removedItem) =>
        prevProps.items.findIndex((prevItem) => prevItem.mapItemId === removedItem.mapItemId)
      );

      this.setState((prevState) => {
        const rowsExpanded = prevState.rowsExpanded;

        removedIndexes.forEach((index) => {
          const expandedIndex = rowsExpanded.findIndex((expandedIndex) => expandedIndex === index);
          if (expandedIndex !== -1) {
            rowsExpanded.splice(expandedIndex, 1);
          }
        });

        return {
          rowsExpanded,
        };
      });
    }
  }

  //when we tick show and remove columns we need to keep track of visibilities
  //when state reloads we can then override the defaults with the current state
  private onViewColumnChange = (changedColumn: string, action: string) => {
    console.warn(`COLUMN CHANGE - ${changedColumn} - ${action} `);
    if (action === "add" || action === "remove") {
      //set in state the value of changed columns visibility to be true
      this.setState((prevState) => {
        let newColumnVisibilities = prevState.visibleColumns;
        const colIndex = newColumnVisibilities.findIndex((column) => column.name === changedColumn);
        if (colIndex > -1) {
          newColumnVisibilities[colIndex] = {
            name: changedColumn,
            visible: action === "add" ? "true" : "false",
          };
        }

        return { ...prevState, visibleColumns: newColumnVisibilities };
      });
    } else {
      //should never occur - if it does log out what action was
      console.error(action);
    }
  };

  //since we are now keeping track of column visibility in states when component re-renders we need to update columns with the correct visibilities
  private getVisibleColumns = (columns: MUIDataTableColumn[]) => {
    return columns.map((column, index) => {
      return {
        ...column,
        options: {
          ...column.options,
          display: this.state.visibleColumns[index].visible,
        },
      };
    });
  };

  render() {
    return (
      <div style={{ paddingBottom: "2rem" }}>
        <MuiThemeProvider theme={getMuiTheme()}>
        <MUIDataTable
          title={"Pending Callbacks"}
          data={this.props.items}
          columns={this.getVisibleColumns(columns)}
          options={{
            filterType: "multiselect",
            selectableRows: "none",
            responsive: "scrollFullHeight",
            print: false,
            download: false,
            viewColumns: true,
            onColumnViewChange: this.onViewColumnChange,
          }}
        />
        </MuiThemeProvider>
      </div>
    );
  }
}
