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

interface RestoreModalProps {
  modalOpen: boolean;
  restoring: boolean;
  handleCloseModal: () => void;
  handleRestore: (e: React.MouseEvent<HTMLElement, MouseEvent>) => void;
  error: string;
}

export class RestoreModal extends React.PureComponent<RestoreModalProps> {
  render() {
    return (
      <Dialog
        open={this.props.modalOpen}
        onClose={() => this.props.handleCloseModal}
      >
        <DialogTitle>Restore requests</DialogTitle>
        <DialogContent>
          <DialogContentText style={{maxWidth: "15em"}}>
            Are you sure you want to restore these 
            callback requests to the agent view?
          </DialogContentText>
          {this.props.error !== "" ? (
            <DialogContentText>{this.props.error}</DialogContentText>
          ) : (
            <></>
          )}
        </DialogContent>
        <DialogActions style={{overflow: "hidden"}}>
          {this.props.restoring &&
            <CircularProgress style={{overflow: "hidden"}}/>
          }
          <Button
            variant="contained"
            type="submit"
            color="primary"
            style={{ color: "white" }}
            onClick={(e) => this.props.handleRestore(e)}
          >
            Restore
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
