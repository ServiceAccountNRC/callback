import React from "react";
import MUIDataTable, { MUIDataTableColumn } from "mui-datatables";
import { StateToProps, DispatchToProps } from "./RecyclingBin.Container";
import { Callback } from "../../models";
import { recycleCallback } from "../../api";
import { RestoreModal } from "../RestoreModal/RestoreModal";
import {
  filterDateByRange,
  formatDateToLocale,
  convertNumberToPhoneNumber
} from "../../utils";
import CustomToolbar from "./CustomToolbar/CustomToolbar";

// Props should be a combination of StateToProps, DispatchToProps
export type Props = StateToProps & DispatchToProps;

interface RecyclingBinState {
  rowsExpanded: number[];
  restoring: boolean;
  modalOpen: boolean;
  callbacks: Callback[];
  heldCallbacks: Callback[];
  error: string;
  rowsSelected: number[];
  selectedItems: string[];
}

const columns: MUIDataTableColumn[] = [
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
      customBodyRender: (value) => <audio
      style={{display: "block"}}
      controls={true}
      src={value}
      />
      
    }
  },
  {
    name: "phoneNumber",
    label: "PhoneNumber",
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
    name: "completedBy",
    label: "Completed By",
    options: {
      display: "true",
      customBodyRender: (value: string) => <span>{value.replace("_2E", " ")}</span>
    },
  }
];


export class RecyclingBin extends React.Component<Props, RecyclingBinState> {
  constructor(props: Props) {
    super(props);

    this.handleOpenModal = this.handleOpenModal.bind(this);
    this.handleCloseModal = this.handleCloseModal.bind(this);
    this.handleRestore = this.handleRestore.bind(this);

    this.state = {
      rowsExpanded: [],
      restoring: false,
      modalOpen: false,
      callbacks: [],
      heldCallbacks: [],
      error: "",
      rowsSelected: [],
      selectedItems: []
    };
  }

  componentDidMount() {
    // We now store the table data in state allowing us to control updates
    // depending on if the user is interacting
    this.setState({
      callbacks: this.props.callbacks
    })
  }

  componentDidUpdate(prevProps: Props) {
    if (this.props.callbacks.length < prevProps.callbacks.length) {
      // items removed from table, might need to remove index from rows expanded and selected
      const removedItems = prevProps.callbacks.filter(
        (prevItem) =>
          !this.props.callbacks.find(
            (currentItem) => prevItem.mapItemId === currentItem.mapItemId
          )
      );

      const removedIndexes = removedItems.map((removedItem) =>
        prevProps.callbacks.findIndex(
          (prevItem) => prevItem.mapItemId === removedItem.mapItemId
        )
      );

      this.setState((prevState) => {
        const rowsExpanded = prevState.rowsExpanded;
        const rowsSelected = prevState.rowsSelected;

        removedIndexes.forEach((index) => {
          const expandedIndex = rowsExpanded.findIndex(
            (expandedIndex) => expandedIndex === index
          );
          if (expandedIndex !== -1) {
            rowsExpanded.splice(expandedIndex, 1);
          }

          const selectedIndex = rowsSelected.findIndex(
            (selectedIndex) => selectedIndex === index
          );
          if (selectedIndex !== -1) {
            rowsSelected.splice(selectedIndex, 1);
          }
        });

        return {
          callbacks: this.props.callbacks,
          rowsExpanded,
          rowsSelected
        };
      });
    }

    if (this.props.callbacks.length > prevProps.callbacks.length) {
      const addedItem = this.props.callbacks.filter(item => 
        !prevProps.callbacks.some(prevItem => item.mapItemId === prevItem.mapItemId))[0];

      // if the user currently has no rows selected or expanded, safe to update the table without selection
      // conflicts
      if (this.state.rowsSelected.length === 0 && this.state.rowsExpanded.length === 0) {
        this.setState({
          callbacks: this.props.callbacks
        })
      } else { // Otherwise store the item to be included once the user is done interacting
        this.setState(prevState => ({
          heldCallbacks: [...prevState.heldCallbacks, addedItem]
        }))
      }
    }

    // If there is updates to be made and interaction is finished then update table
    if (this.state.heldCallbacks.length > 0 
        && this.state.rowsSelected.length === 0 
        && this.state.rowsExpanded.length === 0)
    {
      this.setState(prevState => ({
        callbacks: [...prevState.callbacks, ...this.state.heldCallbacks],
        heldCallbacks: []
      }))
    }
  }

  private onRowsSelect = (
    currentRowsSelected: {index: number, dataIndex: number}[],
    allRowsSelected: { index: number, dataIndex: number}[]) => 
  {
    let rowsSelected: number[] = [];
    let selectedItems: string[] = [];

    // Keep track of the selected rows and the relevant mapId's required if items
    // are recycled
    allRowsSelected.forEach(row => {
      const item = this.state.callbacks[row.dataIndex];
      rowsSelected.push(row.index);
      selectedItems.push(item.mapItemId)
    })
    this.setState({
      rowsSelected: rowsSelected,
      selectedItems: selectedItems
    })
  }

  handleOpenModal() {
    this.setState({
      modalOpen: true,
    });
  }

  handleCloseModal() {
    this.setState({
      modalOpen: false,
      error: "",
    });
  }

  // Restores a callback item or displays error if it was unable to
  handleRestore(e: React.MouseEvent<HTMLElement, MouseEvent>) {
    e.preventDefault();
    this.setState({
      restoring: true,
    });

    if (this.state.rowsSelected.length !== 0) {

      this.state.selectedItems.forEach(async (rowItem, index, items) => {
        const toRecycle = this.props.callbacks.find(item => item.mapItemId === rowItem)
        if (toRecycle) {
          try {
            const res = await recycleCallback(
              this.props.flexToken,
              toRecycle.mapId,
              toRecycle.mapItemId,
              toRecycle.phoneNumber
            );

            if (res.statusCode === 403) {
              alert("Unable to recycle request for help. The beneficiary already has an active request for help logged.")
            }
          } catch (err) {
            console.error(err);
            this.setState({
              error: "Failed to recycle item.",
            });
          }
        } else {
          this.setState({
            error: "Could not find items to restore"
          });
        }

        // On the last element & when no error exists, finish the
        // restoring and close the modal 
        if (index === items.length - 1 && 
          this.state.error == "") {
            this.setState({
              restoring: false,
            });
            this.handleCloseModal();
        }
      })
      // Clear up the selected items as they have now been
      // removed and none should still be selected
      if (this.state.error === "") {
        this.setState({
          rowsSelected: [],
          selectedItems: []
        })
      }
    } else {
      this.setState({
        error: "Could not find items to restore.",
      });
    }
  }

  render() {
    return (
      <div style={{overflow: "hidden", overflowY: "scroll",maxHeight: "80vh", paddingBottom: "3rem", width: "100%", zIndex: 0 }}>
        <MUIDataTable
          title="Completed Requests"
          data={this.props.callbacks}
          columns={columns}
          options={{
            selectableRows: "multiple",
            disableToolbarSelect: true,
            onRowsSelect: this.onRowsSelect,
            rowsSelected: this.state.rowsSelected,
            customToolbarSelect: () => {
              return <CustomToolbar
                rowsSelected={this.state.rowsSelected}
                handleOpenModal={this.handleOpenModal}
                />
            },
            viewColumns: false,
            download: false,
            print: false,
          }}
        />

        {/* Modal pop up to confirm user action */}
        <RestoreModal
          modalOpen={this.state.modalOpen}
          restoring={this.state.restoring}
          handleCloseModal={this.handleCloseModal}
          handleRestore={this.handleRestore}
          error={this.state.error}
        />
      </div>
    );
  }
}

export default RecyclingBin;
