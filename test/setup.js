// Native modules aren't in the Jest runtime. Replace the native bridge for the
// local DeviceInfo module (not its index.ts, so the JS wrapper is still tested).
jest.mock('../modules/device-info/src/DeviceInfoModule', () => ({
  __esModule: true,
  default: {
    getDeviceInfo: () => ({
      model: 'Test Device',
      systemName: 'iOS',
      systemVersion: '18.0',
      appVersion: '1.0.0',
      buildNumber: '1',
    }),
  },
}));
