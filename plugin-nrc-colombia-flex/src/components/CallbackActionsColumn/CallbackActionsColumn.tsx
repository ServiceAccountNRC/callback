import { Grid, Tooltip } from "@material-ui/core";
import { Done, Phone } from "@material-ui/icons";
import { Actions, Manager } from "@twilio/flex-ui";
import { completeCallback } from "../../api";
import { MUIDataTableMeta } from "mui-datatables";
import React from "react";
import { StateToProps } from "./CallbackActionsColumn.Container";
import { ConfirmCompleteModal } from "../ConfirmCompleteModal/ConfirmCompleteModal";

type CallbackActionsColumnOwnProps = {
  tableMeta: MUIDataTableMeta;
  
}

export type CallbackActionsColumnProps = StateToProps & CallbackActionsColumnOwnProps;

interface CallbackActionsColumnState {
  modalOpen: boolean;
  completing: boolean;
  error: string;
}

export class CallbackActionsColumn extends React.Component<CallbackActionsColumnProps, CallbackActionsColumnState> {

  constructor(props: CallbackActionsColumnProps) {
    super(props);
    this.state = {
      modalOpen: false,
      completing: false,
      error: "",
    }
  }

  handleOpenModal = () => {
    this.setState({
      modalOpen: true,
    });
  }

  handleCloseModal = () => {
    this.setState({
      modalOpen: false,
      error: "",
    });
  }

  handleComplete = async () => {
    this.setState({
      completing: true,
    })

    try {
      await completeCallback(
        this.props.flexToken,
        this.props.tableMeta.rowData[0],
        this.props.tableMeta.rowData[1],
        this.props.tableMeta.rowData[4]
      )
      this.setState({
        completing: false,
      }),
      this.handleCloseModal();
    } catch (err) {
      this.setState({
        completing: false,
        error: "Failed to complete the request item."
      })
    }
  }

  render() {
  return (
    <>
    <Grid container>
      <Grid item xs={6}><Tooltip title="Call" onClick={() => {
        if (Manager.getInstance().store.getState().flex.worker.activity.name !== "Offline") {
          Actions.invokeAction("StartOutboundCall", { destination: this.props.tableMeta.rowData[4]})
        } else {
          alert("Your status must be available to start an outbound call");
        }
      }}><Phone /></Tooltip></Grid>
      <Grid item xs={6}>
        <Tooltip 
          title="Complete" 
          onClick={() => { 
            this.handleOpenModal()
          }}
        >
          <Done />
        </Tooltip>
      </Grid>
    </Grid>
    <ConfirmCompleteModal 
      modalOpen={this.state.modalOpen}
      completing={this.state.completing} 
      error={this.state.error}
      handleCloseModal={this.handleCloseModal}
      handleComplete={this.handleComplete}/>
    </>
  )
  }
}