package com.cleanlauncher.car

import android.Manifest
import android.annotation.SuppressLint
import android.app.Activity
import android.app.role.RoleManager
import android.bluetooth.BluetoothAdapter
import android.bluetooth.BluetoothManager
import android.content.Context
import android.content.Intent
import android.content.IntentFilter
import android.content.pm.PackageManager
import android.graphics.Bitmap
import android.graphics.Canvas
import android.graphics.drawable.Drawable
import android.location.Location
import android.location.LocationListener
import android.location.LocationManager
import android.media.AudioManager
import android.net.Uri
import android.os.BatteryManager
import android.os.Build
import android.os.Bundle
import android.os.Looper
import android.os.SystemClock
import android.provider.Settings
import android.util.Base64
import android.view.KeyEvent
import androidx.core.content.ContextCompat
import com.facebook.react.bridge.ActivityEventListener
import com.facebook.react.bridge.Arguments
import com.facebook.react.bridge.Promise
import com.facebook.react.bridge.ReactApplicationContext
import com.facebook.react.bridge.ReactContextBaseJavaModule
import com.facebook.react.bridge.ReactMethod
import com.facebook.react.modules.core.DeviceEventManagerModule
import java.io.ByteArrayOutputStream
import java.io.File
import java.io.FileOutputStream
import java.util.concurrent.Executors

class CarLauncherModule(reactContext: ReactApplicationContext) :
  ReactContextBaseJavaModule(reactContext), ActivityEventListener, LocationListener {

  companion object {
    private const val REQUEST_CODE_ROLE_HOME = 2001
    private const val REQUEST_CODE_PICK_IMAGE = 2002
    private const val EVENT_CAR_TELEMETRY = "carTelemetry"

    private val NAV_CANDIDATES = listOf(
      "com.google.android.projection.gearhead",
      "gb.xxy.hr",
      "com.zjinnova.zlink",
      "com.suding.speedplay",
      "com.carlink.app",
      "com.autokit.app",
      "com.google.android.apps.maps",
      "com.waze"
    )

    private val CAR_SETTINGS_CANDIDATES = listOf(
      "com.android.car.settings",
      "com.syu.car",
      "com.syu.settings",
      "com.ts.MainUI",
      "com.xyauto.Settings",
      "com.tw.car",
      "com.fyt.car",
      "com.car.settings",
      "com.atc.carsettings",
      "com.microntek.carsettings",
      "com.hct.carsettings"
    )

    private val PHONE_CANDIDATES = listOf(
      "com.google.android.dialer",
      "com.android.dialer",
      "com.syu.bt",
      "com.ts.bt",
      "com.xyauto.bt",
      "com.tw.bt",
      "com.fyt.bt",
      "com.hct.bt",
      "com.car.btphone"
    )
  }

  private val executor = Executors.newSingleThreadExecutor()
  private var pendingImagePickerPromise: Promise? = null
  private var isTrackingLocation = false

  init {
    reactContext.addActivityEventListener(this)
  }

  override fun getName(): String = "CarLauncher"

  override fun invalidate() {
    MediaSessionTracker.stop()
    stopTelemetry()
    reactApplicationContext.removeActivityEventListener(this)
    executor.shutdownNow()
    super.invalidate()
  }

  override fun onNewIntent(intent: Intent) {
    // No-op
  }

  override fun onActivityResult(
    activity: Activity,
    requestCode: Int,
    resultCode: Int,
    data: Intent?
  ) {
    if (requestCode != REQUEST_CODE_PICK_IMAGE) return

    val promise = pendingImagePickerPromise ?: return
    pendingImagePickerPromise = null

    val uri = data?.data
    if (resultCode != Activity.RESULT_OK || uri == null) {
      promise.resolve(null)
      return
    }

    executor.execute {
      try {
        val context = reactApplicationContext
        val filesDir = context.filesDir
        filesDir.listFiles { file ->
          file.name.startsWith("car_wallpaper_") && file.name.endsWith(".jpg")
        }?.forEach { it.delete() }

        val destFile = File(filesDir, "car_wallpaper_${System.currentTimeMillis()}.jpg")
        context.contentResolver.openInputStream(uri)?.use { input ->
          FileOutputStream(destFile).use { output ->
            input.copyTo(output)
          }
        } ?: run {
          promise.resolve(null)
          return@execute
        }

        promise.resolve("file://${destFile.absolutePath}")
      } catch (e: Exception) {
        promise.reject(
          "IMAGE_PICK_ERROR",
          e.localizedMessage ?: "Failed to save wallpaper image",
          e
        )
      }
    }
  }

  @ReactMethod
  fun addListener(eventName: String) {
    // Required for NativeEventEmitter compatibility
  }

  @ReactMethod
  fun removeListeners(count: Int) {
    // Required for NativeEventEmitter compatibility
  }

  @ReactMethod
  fun getInstalledApps(promise: Promise) {
    executor.execute {
      try {
        val context = reactApplicationContext
        val pm = context.packageManager
        val selfPkg = context.packageName

        val launcherIntent = Intent(Intent.ACTION_MAIN).apply {
          addCategory(Intent.CATEGORY_LAUNCHER)
        }
        val resolveInfos = pm.queryIntentActivities(launcherIntent, 0)
        val appMap = LinkedHashMap<String, android.content.pm.ResolveInfo>()

        for (info in resolveInfos) {
          val pkg = info.activityInfo.packageName
          if (pkg != selfPkg && !appMap.containsKey(pkg)) {
            appMap[pkg] = info
          }
        }

        val records = appMap.values
          .map { info ->
            val pkg = info.activityInfo.packageName
            val label = try {
              info.loadLabel(pm).toString().trim().ifEmpty { pkg }
            } catch (_: Exception) {
              pkg
            }
            val category = classifyApp(pkg, label)
            val iconDrawable = try {
              info.loadIcon(pm)
            } catch (_: Exception) {
              null
            }
            Triple(pkg, label, Pair(category, drawableToBase64(iconDrawable, 160, 160)))
          }
          .sortedBy { it.second.lowercase() }

        val result = Arguments.createArray()
        for ((pkg, label, meta) in records) {
          val item = Arguments.createMap().apply {
            putString("packageName", pkg)
            putString("name", label)
            putString("category", meta.first)
            if (meta.second != null) {
              putString("icon", meta.second)
            }
          }
          result.pushMap(item)
        }

        promise.resolve(result)
      } catch (e: Exception) {
        promise.reject("GET_APPS_ERROR", e.localizedMessage ?: "Failed to list apps", e)
      }
    }
  }

  @ReactMethod
  fun launchApp(packageName: String, promise: Promise) {
    try {
      val launched = startPackage(packageName)
      if (launched) {
        promise.resolve(true)
      } else {
        promise.reject("APP_NOT_FOUND", "No launchable intent for $packageName")
      }
    } catch (e: Exception) {
      promise.reject("LAUNCH_ERROR", e.localizedMessage ?: "Failed to launch $packageName", e)
    }
  }

  @ReactMethod
  fun openAppSettings(packageName: String) {
    try {
      val intent = Intent(Settings.ACTION_APPLICATION_DETAILS_SETTINGS).apply {
        data = Uri.parse("package:$packageName")
        addFlags(Intent.FLAG_ACTIVITY_NEW_TASK)
      }
      reactApplicationContext.startActivity(intent)
    } catch (_: Exception) {
      // Ignored if unavailable
    }
  }

  @ReactMethod
  fun openBluetoothSettings(promise: Promise) {
    try {
      val btIntent = Intent(Settings.ACTION_BLUETOOTH_SETTINGS).apply {
        addFlags(Intent.FLAG_ACTIVITY_NEW_TASK)
      }
      reactApplicationContext.startActivity(btIntent)
      promise.resolve(true)
    } catch (_: Exception) {
      try {
        val fallback = Intent(Settings.ACTION_SETTINGS).apply {
          addFlags(Intent.FLAG_ACTIVITY_NEW_TASK)
        }
        reactApplicationContext.startActivity(fallback)
        promise.resolve(true)
      } catch (e: Exception) {
        promise.reject("BT_SETTINGS_ERROR", e.localizedMessage ?: "Unavailable", e)
      }
    }
  }

  @ReactMethod
  fun openSystemSettings(promise: Promise) {
    try {
      val intent = Intent(Settings.ACTION_SETTINGS).apply {
        addFlags(Intent.FLAG_ACTIVITY_NEW_TASK)
      }
      reactApplicationContext.startActivity(intent)
      promise.resolve(true)
    } catch (e: Exception) {
      promise.reject("SETTINGS_ERROR", e.localizedMessage ?: "Unavailable", e)
    }
  }

  @ReactMethod
  fun openNavigationApp(preferredPackage: String?, promise: Promise) {
    try {
      if (!preferredPackage.isNullOrBlank() && startPackage(preferredPackage)) {
        promise.resolve(preferredPackage)
        return
      }
      for (pkg in NAV_CANDIDATES) {
        if (startPackage(pkg)) {
          promise.resolve(pkg)
          return
        }
      }
      promise.resolve(null)
    } catch (e: Exception) {
      promise.reject("NAV_ERROR", e.localizedMessage ?: "Failed to open navigation", e)
    }
  }

  @ReactMethod
  fun openCarSettings(preferredPackage: String?, promise: Promise) {
    try {
      if (!preferredPackage.isNullOrBlank() && startPackage(preferredPackage)) {
        promise.resolve(preferredPackage)
        return
      }
      for (pkg in CAR_SETTINGS_CANDIDATES) {
        if (startPackage(pkg)) {
          promise.resolve(pkg)
          return
        }
      }
      promise.resolve(null)
    } catch (e: Exception) {
      promise.reject("CAR_SETTINGS_ERROR", e.localizedMessage ?: "Failed to open car settings", e)
    }
  }

  @ReactMethod
  fun openPhoneApp(preferredPackage: String?, promise: Promise) {
    try {
      if (!preferredPackage.isNullOrBlank() && startPackage(preferredPackage)) {
        promise.resolve(preferredPackage)
        return
      }
      for (pkg in PHONE_CANDIDATES) {
        if (startPackage(pkg)) {
          promise.resolve(pkg)
          return
        }
      }
      val dialIntent = Intent(Intent.ACTION_DIAL).apply {
        addFlags(Intent.FLAG_ACTIVITY_NEW_TASK)
      }
      if (dialIntent.resolveActivity(reactApplicationContext.packageManager) != null) {
        reactApplicationContext.startActivity(dialIntent)
        promise.resolve("android.intent.action.DIAL")
        return
      }
      promise.resolve(null)
    } catch (e: Exception) {
      promise.reject("PHONE_ERROR", e.localizedMessage ?: "Failed to open phone app", e)
    }
  }

  @SuppressLint("MissingPermission")
  @ReactMethod
  fun startTelemetry() {
    val context = reactApplicationContext
    if (isTrackingLocation || !hasLocationPermission()) return

    val locationManager =
      context.getSystemService(Context.LOCATION_SERVICE) as? LocationManager ?: return

    reactApplicationContext.runOnUiQueueThread {
      try {
        if (locationManager.isProviderEnabled(LocationManager.GPS_PROVIDER)) {
          locationManager.requestLocationUpdates(
            LocationManager.GPS_PROVIDER,
            1000L,
            0f,
            this,
            Looper.getMainLooper()
          )
          locationManager.getLastKnownLocation(LocationManager.GPS_PROVIDER)?.let {
            emitTelemetry(it)
          }
        }
        if (locationManager.isProviderEnabled(LocationManager.NETWORK_PROVIDER)) {
          locationManager.requestLocationUpdates(
            LocationManager.NETWORK_PROVIDER,
            3000L,
            5f,
            this,
            Looper.getMainLooper()
          )
        }
        isTrackingLocation = true
      } catch (_: Exception) {
        isTrackingLocation = false
      }
    }
  }

  @ReactMethod
  fun stopTelemetry() {
    val locationManager =
      reactApplicationContext.getSystemService(Context.LOCATION_SERVICE) as? LocationManager
        ?: return
    try {
      locationManager.removeUpdates(this)
    } catch (_: Exception) {
      // Ignore
    }
    isTrackingLocation = false
  }

  override fun onLocationChanged(location: Location) {
    emitTelemetry(location)
  }

  @Deprecated("Deprecated in Android API 29")
  override fun onStatusChanged(provider: String?, status: Int, extras: Bundle?) {
    // No-op
  }

  override fun onProviderEnabled(provider: String) {
    // No-op
  }

  override fun onProviderDisabled(provider: String) {
    // No-op
  }

  private fun emitTelemetry(location: Location) {
    val map = Arguments.createMap().apply {
      putDouble("speedMps", if (location.hasSpeed()) location.speed.toDouble() else 0.0)
      if (location.hasBearing()) {
        putDouble("bearingDeg", location.bearing.toDouble())
      } else {
        putNull("bearingDeg")
      }
      if (location.hasAltitude()) {
        putDouble("altitudeM", location.altitude)
      } else {
        putNull("altitudeM")
      }
      if (location.hasAccuracy()) {
        putDouble("accuracyM", location.accuracy.toDouble())
      } else {
        putNull("accuracyM")
      }
      putDouble("latitude", location.latitude)
      putDouble("longitude", location.longitude)
      putBoolean("hasGpsFix", true)
    }
    reactApplicationContext
      .getJSModule(DeviceEventManagerModule.RCTDeviceEventEmitter::class.java)
      .emit(EVENT_CAR_TELEMETRY, map)
  }

  @ReactMethod
  fun getVehicleDeviceInfo(promise: Promise) {
    try {
      val context = reactApplicationContext
      val batteryIntent = context.registerReceiver(null, IntentFilter(Intent.ACTION_BATTERY_CHANGED))
      val level = batteryIntent?.getIntExtra(BatteryManager.EXTRA_LEVEL, -1) ?: -1
      val scale = batteryIntent?.getIntExtra(BatteryManager.EXTRA_SCALE, -1) ?: -1
      val voltageMv = batteryIntent?.getIntExtra(BatteryManager.EXTRA_VOLTAGE, -1) ?: -1
      val tempTenthsC = batteryIntent?.getIntExtra(BatteryManager.EXTRA_TEMPERATURE, -1) ?: -1
      val status = batteryIntent?.getIntExtra(BatteryManager.EXTRA_STATUS, -1) ?: -1
      val isCharging =
        status == BatteryManager.BATTERY_STATUS_CHARGING ||
          status == BatteryManager.BATTERY_STATUS_FULL

      val batteryPct = if (level >= 0 && scale > 0) (level * 100) / scale else null
      val voltageV = if (voltageMv > 0) voltageMv / 1000.0 else null
      val tempC = if (tempTenthsC > -100) tempTenthsC / 10.0 else null

      var btEnabled = false
      var btDeviceName: String? = null
      try {
        val btManager = context.getSystemService(Context.BLUETOOTH_SERVICE) as? BluetoothManager
        val adapter: BluetoothAdapter? = btManager?.adapter
        if (adapter != null) {
          btEnabled = adapter.isEnabled
          val canReadBt =
            Build.VERSION.SDK_INT < Build.VERSION_CODES.S ||
              ContextCompat.checkSelfPermission(
                context,
                Manifest.permission.BLUETOOTH_CONNECT
              ) == PackageManager.PERMISSION_GRANTED
          if (btEnabled && canReadBt) {
            @SuppressLint("MissingPermission")
            val bonded = adapter.bondedDevices
            btDeviceName = bonded?.firstOrNull()?.name
          }
        }
      } catch (_: Exception) {
        // Safe fallback when Bluetooth permission is restricted
      }

      val result = Arguments.createMap().apply {
        if (voltageV != null) putDouble("voltageV", voltageV) else putNull("voltageV")
        if (batteryPct != null) putInt("batteryPct", batteryPct) else putNull("batteryPct")
        if (tempC != null) putDouble("tempC", tempC) else putNull("tempC")
        putBoolean("isCharging", isCharging)
        putBoolean("btEnabled", btEnabled)
        if (btDeviceName != null) putString("btDeviceName", btDeviceName) else putNull("btDeviceName")
      }
      promise.resolve(result)
    } catch (e: Exception) {
      promise.reject("DEVICE_INFO_ERROR", e.localizedMessage ?: "Failed to read device info", e)
    }
  }

  @ReactMethod
  fun hasMediaListenerAccess(promise: Promise) {
    try {
      promise.resolve(MediaSessionTracker.hasNotificationAccess(reactApplicationContext))
    } catch (e: Exception) {
      promise.reject("MEDIA_ACCESS_ERROR", e.localizedMessage ?: "Failed to check access", e)
    }
  }

  @ReactMethod
  fun openNotificationListenerSettings(promise: Promise) {
    val intents = listOf(
      Intent(Settings.ACTION_NOTIFICATION_LISTENER_SETTINGS),
      Intent(Settings.ACTION_SETTINGS)
    )
    for (intent in intents) {
      try {
        intent.addFlags(Intent.FLAG_ACTIVITY_NEW_TASK)
        reactApplicationContext.startActivity(intent)
        promise.resolve(true)
        return
      } catch (_: Exception) {
        // Try next fallback
      }
    }
    promise.resolve(false)
  }

  @ReactMethod
  fun getNowPlaying(promise: Promise) {
    try {
      promise.resolve(MediaSessionTracker.getCurrentSnapshot(reactApplicationContext).toWritableMap())
    } catch (e: Exception) {
      promise.reject("NOW_PLAYING_ERROR", e.localizedMessage ?: "Failed to read media", e)
    }
  }

  @ReactMethod
  fun startMediaSessionTracking() {
    MediaSessionTracker.start(reactApplicationContext) { snapshot ->
      try {
        reactApplicationContext
          .getJSModule(DeviceEventManagerModule.RCTDeviceEventEmitter::class.java)
          .emit("mediaSessionChanged", snapshot.toWritableMap())
      } catch (_: Exception) {
        // Ignore if JS bridge is tearing down
      }
    }
  }

  @ReactMethod
  fun stopMediaSessionTracking() {
    MediaSessionTracker.stop()
  }

  @ReactMethod
  fun sendMediaKey(action: String, promise: Promise) {
    try {
      if (MediaSessionTracker.controlMedia(reactApplicationContext, action)) {
        promise.resolve(true)
        return
      }

      val keyCode = when (action.uppercase()) {
        "PLAY_PAUSE" -> KeyEvent.KEYCODE_MEDIA_PLAY_PAUSE
        "NEXT" -> KeyEvent.KEYCODE_MEDIA_NEXT
        "PREVIOUS" -> KeyEvent.KEYCODE_MEDIA_PREVIOUS
        "STOP" -> KeyEvent.KEYCODE_MEDIA_STOP
        else -> {
          promise.reject("INVALID_MEDIA_KEY", "Unsupported media action: $action")
          return
        }
      }

      val audioManager =
        reactApplicationContext.getSystemService(Context.AUDIO_SERVICE) as AudioManager
      val eventTime = SystemClock.uptimeMillis()
      audioManager.dispatchMediaKeyEvent(
        KeyEvent(eventTime, eventTime, KeyEvent.ACTION_DOWN, keyCode, 0)
      )
      audioManager.dispatchMediaKeyEvent(
        KeyEvent(eventTime, eventTime + 20, KeyEvent.ACTION_UP, keyCode, 0)
      )
      promise.resolve(true)
    } catch (e: Exception) {
      promise.reject("MEDIA_KEY_ERROR", e.localizedMessage ?: "Failed to send media key", e)
    }
  }

  @ReactMethod
  fun toggleMute(promise: Promise) {
    try {
      val audioManager =
        reactApplicationContext.getSystemService(Context.AUDIO_SERVICE) as AudioManager
      if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.M) {
        audioManager.adjustStreamVolume(
          AudioManager.STREAM_MUSIC,
          AudioManager.ADJUST_TOGGLE_MUTE,
          AudioManager.FLAG_SHOW_UI
        )
        promise.resolve(audioManager.isStreamMute(AudioManager.STREAM_MUSIC))
      } else {
        promise.resolve(false)
      }
    } catch (e: Exception) {
      promise.reject("MUTE_ERROR", e.localizedMessage ?: "Failed to toggle mute", e)
    }
  }

  @ReactMethod
  fun isDefaultLauncher(promise: Promise) {
    try {
      promise.resolve(isCurrentlyDefaultLauncher())
    } catch (e: Exception) {
      promise.reject("DEFAULT_CHECK_ERROR", e.localizedMessage ?: "Check failed", e)
    }
  }

  @ReactMethod
  fun requestDefaultLauncher(promise: Promise) {
    try {
      if (isCurrentlyDefaultLauncher()) {
        promise.resolve("already_default")
        return
      }

      if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.Q) {
        val roleManager = reactApplicationContext.getSystemService(RoleManager::class.java)
        val activity = reactApplicationContext.currentActivity
        if (
          roleManager != null &&
          roleManager.isRoleAvailable(RoleManager.ROLE_HOME) &&
          !roleManager.isRoleHeld(RoleManager.ROLE_HOME) &&
          activity != null
        ) {
          activity.startActivityForResult(
            roleManager.createRequestRoleIntent(RoleManager.ROLE_HOME),
            REQUEST_CODE_ROLE_HOME
          )
          promise.resolve("role_dialog")
          return
        }
      }

      val fallbacks = mutableListOf<Pair<String, Intent>>(
        "home_settings" to Intent(Settings.ACTION_HOME_SETTINGS)
      )
      if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.N) {
        fallbacks.add("default_apps_settings" to Intent(Settings.ACTION_MANAGE_DEFAULT_APPS_SETTINGS))
      }
      fallbacks.add(
        "chooser" to Intent.createChooser(
          Intent(Intent.ACTION_MAIN).addCategory(Intent.CATEGORY_HOME),
          "Select Home Screen"
        )
      )
      fallbacks.add("system_settings" to Intent(Settings.ACTION_SETTINGS))

      for ((source, intent) in fallbacks) {
        try {
          intent.addFlags(Intent.FLAG_ACTIVITY_NEW_TASK)
          reactApplicationContext.startActivity(intent)
          promise.resolve(source)
          return
        } catch (_: Exception) {
          // Try next fallback
        }
      }

      promise.reject("DEFAULT_LAUNCHER_ERROR", "No default launcher prompt available")
    } catch (e: Exception) {
      promise.reject("DEFAULT_LAUNCHER_ERROR", e.localizedMessage ?: "Failed", e)
    }
  }

  @ReactMethod
  fun pickBackgroundImage(promise: Promise) {
    val activity = reactApplicationContext.currentActivity
    if (activity == null) {
      promise.reject("NO_ACTIVITY", "No active Activity available")
      return
    }

    pendingImagePickerPromise?.resolve(null)
    pendingImagePickerPromise = promise

    val openDocIntent = Intent(Intent.ACTION_OPEN_DOCUMENT).apply {
      addCategory(Intent.CATEGORY_OPENABLE)
      type = "image/*"
    }

    try {
      activity.startActivityForResult(openDocIntent, REQUEST_CODE_PICK_IMAGE)
    } catch (_: Exception) {
      try {
        val getContentIntent = Intent(Intent.ACTION_GET_CONTENT).apply {
          addCategory(Intent.CATEGORY_OPENABLE)
          type = "image/*"
        }
        activity.startActivityForResult(getContentIntent, REQUEST_CODE_PICK_IMAGE)
      } catch (e: Exception) {
        pendingImagePickerPromise = null
        promise.reject("IMAGE_PICKER_UNAVAILABLE", e.localizedMessage ?: "Unavailable", e)
      }
    }
  }

  private fun startPackage(packageName: String): Boolean {
    val intent = reactApplicationContext.packageManager.getLaunchIntentForPackage(packageName)
      ?: return false
    intent.addFlags(Intent.FLAG_ACTIVITY_NEW_TASK)
    reactApplicationContext.startActivity(intent)
    return true
  }

  private fun hasLocationPermission(): Boolean {
    val context = reactApplicationContext
    return ContextCompat.checkSelfPermission(context, Manifest.permission.ACCESS_FINE_LOCATION) ==
      PackageManager.PERMISSION_GRANTED ||
      ContextCompat.checkSelfPermission(context, Manifest.permission.ACCESS_COARSE_LOCATION) ==
      PackageManager.PERMISSION_GRANTED
  }

  private fun isCurrentlyDefaultLauncher(): Boolean {
    val context = reactApplicationContext
    if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.Q) {
      val roleManager = context.getSystemService(RoleManager::class.java)
      if (roleManager != null && roleManager.isRoleAvailable(RoleManager.ROLE_HOME)) {
        return roleManager.isRoleHeld(RoleManager.ROLE_HOME)
      }
    }
    val intent = Intent(Intent.ACTION_MAIN).addCategory(Intent.CATEGORY_HOME)
    val resolved = context.packageManager.resolveActivity(intent, PackageManager.MATCH_DEFAULT_ONLY)
    return resolved?.activityInfo?.packageName == context.packageName
  }

  private fun classifyApp(packageName: String, label: String): String {
    val lower = "$packageName $label".lowercase()
    return when {
      lower.contains("map") ||
        lower.contains("waze") ||
        lower.contains("gearhead") ||
        lower.contains("android auto") ||
        lower.contains("zlink") ||
        lower.contains("carlink") ||
        lower.contains("speedplay") ||
        lower.contains("headunit") ||
        lower.contains("nav") ||
        lower.contains("sygic") ||
        lower.contains("osmand") -> "navigation"

      lower.contains("spotify") ||
        lower.contains("music") ||
        lower.contains("radio") ||
        lower.contains("audio") ||
        lower.contains("poweramp") ||
        lower.contains("youtube") ||
        lower.contains("vlc") ||
        lower.contains("podcast") ||
        lower.contains("plex") -> "media"

      lower.contains("car") ||
        lower.contains("obd") ||
        lower.contains("torque") ||
        lower.contains("mcu") ||
        lower.contains("syu.") ||
        lower.contains("fyt.") ||
        lower.contains("tpms") ||
        lower.contains("dashcam") ||
        lower.contains("dvr") ||
        lower.contains("settings") -> "car"

      else -> "apps"
    }
  }

  private fun drawableToBase64(drawable: Drawable?, maxWidth: Int, maxHeight: Int): String? {
    if (drawable == null) return null
    return try {
      val intrinsicWidth = drawable.intrinsicWidth.takeIf { it > 0 } ?: maxWidth
      val intrinsicHeight = drawable.intrinsicHeight.takeIf { it > 0 } ?: maxHeight
      val scale = minOf(
        maxWidth.toFloat() / intrinsicWidth.toFloat(),
        maxHeight.toFloat() / intrinsicHeight.toFloat(),
        1f
      )
      val width = (intrinsicWidth * scale).toInt().coerceAtLeast(1)
      val height = (intrinsicHeight * scale).toInt().coerceAtLeast(1)

      val bitmap = Bitmap.createBitmap(width, height, Bitmap.Config.ARGB_8888)
      val canvas = Canvas(bitmap)
      drawable.setBounds(0, 0, width, height)
      drawable.draw(canvas)

      val stream = ByteArrayOutputStream()
      bitmap.compress(Bitmap.CompressFormat.PNG, 90, stream)
      val encoded = Base64.encodeToString(stream.toByteArray(), Base64.NO_WRAP)
      bitmap.recycle()
      "data:image/png;base64,$encoded"
    } catch (_: Exception) {
      null
    }
  }
}
