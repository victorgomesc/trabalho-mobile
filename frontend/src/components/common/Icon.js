import { Platform } from 'react-native';
import Svg, { Path } from 'react-native-svg';
const paths = {
  home: 'M3 10.5 12 3l9 7.5V21h-6v-7H9v7H3z',
  trend: 'M3 17l6-6 4 4 8-8 M15 7h6v6',
  wallet: 'M3 8h18v13H3z M8 8V5a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v3',
  logout: 'M10 3H5a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h5 M9 12h12m-5-5 5 5-5 5',
  up: 'M12 20V4m-6 6 6-6 6 6',
  down: 'M12 4v16m-6-6 6 6 6-6',
  right: 'M4 12h16m-6-6 6 6-6 6',
  search: 'M11 4a7 7 0 1 0 0 14 7 7 0 0 0 0-14zm5 12 4 4',
  plus: 'M12 5v14M5 12h14',
  moreVertical: 'M12 5.5a1 1 0 1 0 0-1 1 1 0 0 0 0 1zm0 7a1 1 0 1 0 0-1 1 1 0 0 0 0 1zm0 7a1 1 0 1 0 0-1 1 1 0 0 0 0 1z',
  edit: 'M4 20h4l10.5-10.5a2.12 2.12 0 0 0-3-3L5 17v3z',
  trash: 'M4 7h16M10 11v6M14 11v6M6 7l1 12a2 2 0 0 0 2 2h6a2 2 0 0 0 2-2l1-12M9 7V4a1 1 0 0 1 1-1h4a1 1 0 0 1 1 1v3',
  close: 'M6 6l12 12M18 6 6 18',
};
export default function Icon({ name, size = 22, color = '#191630' }) {
  const nativeAccessibility = Platform.OS === 'web' ? {} : { accessible: false };
  return <Svg width={size} height={size} viewBox="0 0 24 24" {...nativeAccessibility}>
    <Path d={paths[name]} fill="none" stroke={color} strokeWidth={1.8} strokeLinecap="round" strokeLinejoin="round" />
  </Svg>;
}
