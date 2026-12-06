import { NativeModule, requireNativeModule } from 'expo';

import type { DeviceInfo } from './DeviceInfo.types';

declare class DeviceInfoModule extends NativeModule {
  getDeviceInfo(): DeviceInfo;
}

// Throws at import time if the native side isn't in the binary (Expo Go, or a
// dev client built before this module was added): rebuild the app.
export default requireNativeModule<DeviceInfoModule>('DeviceInfo');
