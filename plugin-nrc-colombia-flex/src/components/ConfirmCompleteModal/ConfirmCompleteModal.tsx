import {
  Button,
  CircularProgress,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogContentText,
  DialogActions,
} from "@material-ui/core";

import React from "react";

interface ConfirmCompleteModalProps {
  modalOpen: boolean;
  completing: boolean;
  handleCloseModal: () => void;
  handleComplete: () => void;
  error: string;
}

export class ConfirmCompleteModal extends React.PureComponent<ConfirmCompleteModalProps> {
  render() {
    return (
      <Dialog
        open={this.props.modalOpen}
        onClose={() => this.props.handleCloseModal}
      >
        <DialogTitle>Complete request</DialogTitle>
        <DialogContent>
          <DialogContentText style={{maxWidth: "15em"}}>
            Are you sure you want to complete this callback request?
          </DialogContentText>
          {this.props.error !== "" ? (
            <DialogContentText 
              style={{color: "red", marginTop: "1em"}}>
                {this.props.error}
            </DialogContentText>
          ) : (
            <></>
          )}
        </DialogContent>
        <DialogActions style={{overflow: "hidden"}}>
          { this.props.completing &&
            <CircularProgress style={{overflow: "hidden"}}/>
          }
          <Button
            variant="contained"
            type="submit"
            color="secondary"
            style={{ color: "white", backgroundColor: "#f87203" }}
            onClick={() => this.props.handleComplete()}
          >
            Confirm
          </Button>
          <Button
            variant="contained"
            type="submit"
            color="secondary"
            onClick={() => this.props.handleCloseModal()}
          >
            Cancel
          </Button>
        </DialogActions>
      </Dialog>
    );
  }
}
