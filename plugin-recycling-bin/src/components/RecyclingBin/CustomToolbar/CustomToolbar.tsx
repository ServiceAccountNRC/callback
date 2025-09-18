import React from "react";
import IconButton from "@material-ui/core/IconButton";
import Tooltip from "@material-ui/core/Tooltip";
import { RecycleIcon } from "../../../RecycleIcon";

interface CustomToolbarProps {
  rowsSelected: number[];
  handleOpenModal: () => void;
}

class CustomToolbar extends React.Component<CustomToolbarProps> {

  private handleOpenModal() {
    if (this.props.rowsSelected.length > 0) {
      this.props.handleOpenModal();
    }
  }

  render() {
    return (
      <React.Fragment>
        <Tooltip title={"Restore"}>
          <IconButton onClick={() => this.handleOpenModal()} >
            <RecycleIcon />
          </IconButton>
        </Tooltip>
      </React.Fragment>
    );
  }

}

export default CustomToolbar;