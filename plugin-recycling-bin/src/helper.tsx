import * as Flex from "@twilio/flex-ui";
import SideTabView  from "./components/SideTabView/SideTabView";

/**
 *  Function to add side navigation menu with its component
 *
 * @param {({
 *     label: string;
 *     icon: string | React.ReactNode;
 *     iconActive: string | React.ReactNode,
 *     options?: Flex.ContentFragmentProps
 *   })} navigation
 * @param {{
 *     name: string;
 *     content: React.ReactElement<any>,
 *     options?: Flex.ContentFragmentProps
 *   }} view
 */
export const addNavigation = (
  navigation: {
    label: string;
    icon: string | React.ReactNode;
    iconActive: string | React.ReactNode,
    options?: Flex.ContentFragmentProps
  },
  view: {
    name: string;
    content: React.ReactElement<any>,
    options?: Flex.ContentFragmentProps
  }
) => {
  Flex.ViewCollection.Content.add(
    <Flex.View name={view.name} key={`${view.name}-view`} >
      {view.content}
    </Flex.View>,
    view.options
  );
  Flex.SideNav.Content.add(
    <SideTabView
      key={`${view.name}-link`}
      forViewName={view.name}
      label={navigation.label}
      icon={navigation.icon}
      iconActive={navigation.iconActive}
    />,
    navigation.options
  );
};