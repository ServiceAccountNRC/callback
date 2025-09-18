import { connect } from 'react-redux';
import { AppState } from '../../states';
import { getWorkerIsAvailable, getFlexToken } from '../../states/selectors';
import { CallbackActionsColumn } from "./CallbackActionsColumn";

const mapStateToProps = (state: AppState) => ({
  workerIsAvailable: getWorkerIsAvailable(state),
  flexToken: getFlexToken(state)
});
export type StateToProps = ReturnType<typeof mapStateToProps>;

export default connect(mapStateToProps)(CallbackActionsColumn);