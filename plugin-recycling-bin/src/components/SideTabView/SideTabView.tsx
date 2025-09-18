import React from 'react';
import { Actions, SideLink } from '@twilio/flex-ui';
import { SideTabViewStyles } from './SideTabViewsStyles';
interface OwnProps {
  forViewName: string;
  label: string;
  activeView?: string;
  icon: string | React.ReactNode;
  iconActive: string | React.ReactNode;
}
type Props = OwnProps;
const SideTabView: React.FC<Props> = ({
  forViewName,
  label,
  activeView,
  icon,
  iconActive,
}) => {
  const goToView = () => {
    Actions.invokeAction('NavigateToView', { viewName: forViewName });
  };
  return (
    <SideTabViewStyles>
      <SideLink
        showLabel={true}
        icon={icon}
        iconActive={iconActive}
        isActive={activeView === forViewName}
        onClick={goToView}
      >
        {label}
      </SideLink>
    </SideTabViewStyles>
  );
};
export default SideTabView;