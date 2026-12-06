import DeviceInfoModule from './src/DeviceInfoModule';

export type { DeviceInfo } from './src/DeviceInfo.types';

export function getDeviceInfo() {
  return DeviceInfoModule.getDeviceInfo();
}
