import { styled } from "@twilio/flex-ui";
import { MuiThemeProvider, createMuiTheme } from "@material-ui/core";
import React from "react";
import { CallbacksTable, CallbacksTableProps } from "./CallbacksTable"

const theme = createMuiTheme({
	typography: {
		useNextVariants: true,
	},
	overrides: {
		MuiTableCell: {
			root: {
				fontSize: "30rem"
			}
		}
	}
});

export const TableWrapperStyled = styled('div')`
	z-index: 5;
	table {
    	table-layout: fixed;
	 }
`;

export const AudioStyled = styled('audio')`
	display: block;
	width: 16em;
	left: -5em;

	@media (max-width: 1200px) {
		width: 13em;
	}

	@media (max-width: 1000px) {
		width: 9em;
		left: -2em;
	}
`

export const CallbacksTableStyled: React.FC<CallbacksTableProps> = (props) => {
	return (
		<MuiThemeProvider theme={theme}>
			<TableWrapperStyled>
				<CallbacksTable {...props} />
			</TableWrapperStyled>
		</MuiThemeProvider>
	);
}