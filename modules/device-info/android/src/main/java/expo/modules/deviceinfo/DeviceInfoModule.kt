package expo.modules.deviceinfo

import android.content.pm.PackageInfo
import android.os.Build
import expo.modules.kotlin.exception.Exceptions
import expo.modules.kotlin.modules.Module
import expo.modules.kotlin.modules.ModuleDefinition

class DeviceInfoModule : Module() {
  override fun definition() = ModuleDefinition {
    Name("DeviceInfo")

    // Synchronous: returns straight to JS, no Promise.
    Function("getDeviceInfo") {
      val packageInfo = packageInfo()
      mapOf(
        "model" to "${Build.MANUFACTURER} ${Build.MODEL}",
        "systemName" to "Android",
        "systemVersion" to Build.VERSION.RELEASE,
        "appVersion" to (packageInfo.versionName ?: ""),
        "buildNumber" to buildNumber(packageInfo)
      )
    }
  }

  private fun packageInfo(): PackageInfo {
    val context = appContext.reactContext ?: throw Exceptions.ReactContextLost()
    @Suppress("DEPRECATION") // The flags overload needs API 33; minSdk is 24.
    return context.packageManager.getPackageInfo(context.packageName, 0)
  }

  private fun buildNumber(info: PackageInfo): String =
    if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.P) {
      info.longVersionCode.toString()
    } else {
      @Suppress("DEPRECATION")
      info.versionCode.toString()
    }
}
