export type DeviceInfo = {
  /** Hardware model: "iPhone16,2" on iOS, "Google Pixel 8" on Android. */
  model: string;
  systemName: 'iOS' | 'Android';
  /** OS version, e.g. "18.2" or "15". */
  systemVersion: string;
  /** CFBundleShortVersionString / versionName, e.g. "1.0.0". */
  appVersion: string;
  /** CFBundleVersion / versionCode, e.g. "42". */
  buildNumber: string;
};
