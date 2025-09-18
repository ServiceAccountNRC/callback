import { AppState } from '../../states';
import { connect } from 'react-redux';


import { getCompleteCallbackItems, getFlexToken } from '../../states/selectors';
import { RecyclingBinStyled } from './RecyclingBin.Styled';


export interface DispatchToProps {
}

const mapStateToProps = (state: AppState) => ({
    callbacks: getCompleteCallbackItems(state),
    flexToken: getFlexToken(state),
});

export type StateToProps = ReturnType<typeof mapStateToProps>;

export default connect(mapStateToProps)(RecyclingBinStyled);
