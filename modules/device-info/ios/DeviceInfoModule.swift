import ExpoModulesCore

public class DeviceInfoModule: Module {
  public func definition() -> ModuleDefinition {
    Name("DeviceInfo")

    // Synchronous: returns straight to JS, no Promise.
    Function("getDeviceInfo") { () -> [String: String] in
      let info = Bundle.main.infoDictionary ?? [:]
      return [
        "model": Self.modelIdentifier(),
        "systemName": "iOS",
        "systemVersion": Self.systemVersion(),
        "appVersion": info["CFBundleShortVersionString"] as? String ?? "",
        "buildNumber": info["CFBundleVersion"] as? String ?? ""
      ]
    }
  }

  // Hardware identifier such as "iPhone16,2". The simulator reports its host
  // CPU ("arm64") from uname, so read the simulated model from the environment.
  private static func modelIdentifier() -> String {
    if let simulated = ProcessInfo.processInfo.environment["SIMULATOR_MODEL_IDENTIFIER"] {
      return simulated
    }
    var systemInfo = utsname()
    uname(&systemInfo)
    return withUnsafeBytes(of: &systemInfo.machine) { raw in
      String(decoding: raw.prefix { $0 != 0 }, as: UTF8.self)
    }
  }

  // Same format as UIDevice.systemVersion ("18.2", "18.2.1"), without touching
  // UIKit, which is main-thread only; module functions run on the JS thread.
  private static func systemVersion() -> String {
    let v = ProcessInfo.processInfo.operatingSystemVersion
    return v.patchVersion == 0
      ? "\(v.majorVersion).\(v.minorVersion)"
      : "\(v.majorVersion).\(v.minorVersion).\(v.patchVersion)"
  }
}
