package com.cleanlauncher.car

import android.content.ComponentName
import android.content.Context
import android.graphics.Bitmap
import android.media.MediaMetadata
import android.media.session.MediaController
import android.media.session.MediaSessionManager
import android.media.session.PlaybackState
import android.os.Handler
import android.os.Looper
import android.provider.Settings
import android.util.Base64
import com.facebook.react.bridge.Arguments
import com.facebook.react.bridge.WritableMap
import java.io.ByteArrayOutputStream

object MediaSessionTracker {
  data class MediaSnapshot(
    val hasPermission: Boolean,
    val hasActiveSession: Boolean,
    val title: String?,
    val artist: String?,
    val album: String?,
    val sourceApp: String?,
    val packageName: String?,
    val isPlaying: Boolean,
    val artwork: String?
  ) {
    fun toWritableMap(): WritableMap = Arguments.createMap().apply {
      putBoolean("hasPermission", hasPermission)
      putBoolean("hasActiveSession", hasActiveSession)
      if (title != null) putString("title", title) else putNull("title")
      if (artist != null) putString("artist", artist) else putNull("artist")
      if (album != null) putString("album", album) else putNull("album")
      if (sourceApp != null) putString("sourceApp", sourceApp) else putNull("sourceApp")
      if (packageName != null) putString("packageName", packageName) else putNull("packageName")
      putBoolean("isPlaying", isPlaying)
      if (artwork != null) putString("artwork", artwork) else putNull("artwork")
    }
  }

  private val mainHandler = Handler(Looper.getMainLooper())
  private var sessionManager: MediaSessionManager? = null
  private var activeController: MediaController? = null
  private var onChanged: ((MediaSnapshot) -> Unit)? = null
  private var appContext: Context? = null
  private var isListening = false

  private val sessionsListener =
    MediaSessionManager.OnActiveSessionsChangedListener { controllers ->
      attachToBestController(controllers)
    }

  private val controllerCallback = object : MediaController.Callback() {
    override fun onMetadataChanged(metadata: MediaMetadata?) {
      emitCurrentSnapshot()
    }

    override fun onPlaybackStateChanged(state: PlaybackState?) {
      emitCurrentSnapshot()
    }

    override fun onSessionDestroyed() {
      val ctx = appContext ?: return
      refresh(ctx)
    }
  }

  fun hasNotificationAccess(context: Context): Boolean {
    return try {
      val flat = Settings.Secure.getString(
        context.contentResolver,
        "enabled_notification_listeners"
      ) ?: return false
      flat.contains("${context.packageName}/")
    } catch (_: Exception) {
      false
    }
  }

  fun start(context: Context, listener: (MediaSnapshot) -> Unit) {
    appContext = context.applicationContext
    onChanged = listener

    mainHandler.post {
      registerIfPermitted(context.applicationContext)
      emitCurrentSnapshot()
    }
  }

  fun stop() {
    mainHandler.post {
      detachController()
      if (isListening) {
        try {
          sessionManager?.removeOnActiveSessionsChangedListener(sessionsListener)
        } catch (_: Exception) {
          // Ignore
        }
        isListening = false
      }
      onChanged = null
    }
  }

  fun refresh(context: Context) {
    appContext = context.applicationContext
    mainHandler.post {
      if (onChanged != null) {
        registerIfPermitted(context.applicationContext)
        emitCurrentSnapshot()
      }
    }
  }

  fun getCurrentSnapshot(context: Context): MediaSnapshot {
    val hasPerm = hasNotificationAccess(context)
    if (!hasPerm) {
      return MediaSnapshot(
        hasPermission = false,
        hasActiveSession = false,
        title = null,
        artist = null,
        album = null,
        sourceApp = null,
        packageName = null,
        isPlaying = false,
        artwork = null
      )
    }

    val controller = activeController ?: queryBestController(context)
    return buildSnapshotFromController(context, controller, true)
  }

  fun controlMedia(context: Context, action: String): Boolean {
    if (!hasNotificationAccess(context)) return false
    val controller = activeController ?: queryBestController(context) ?: return false
    return try {
      when (action.uppercase()) {
        "PLAY_PAUSE" -> {
          if (isControllerPlaying(controller)) {
            controller.transportControls.pause()
          } else {
            controller.transportControls.play()
          }
        }
        "NEXT" -> controller.transportControls.skipToNext()
        "PREVIOUS" -> controller.transportControls.skipToPrevious()
        "STOP" -> controller.transportControls.stop()
        else -> return false
      }
      true
    } catch (_: Exception) {
      false
    }
  }

  private fun registerIfPermitted(context: Context) {
    if (!hasNotificationAccess(context)) {
      detachController()
      if (isListening) {
        try {
          sessionManager?.removeOnActiveSessionsChangedListener(sessionsListener)
        } catch (_: Exception) {
          // Ignore
        }
        isListening = false
      }
      return
    }

    val mgr =
      sessionManager ?: context.getSystemService(Context.MEDIA_SESSION_SERVICE) as? MediaSessionManager
        ?: return
    sessionManager = mgr

    val component = ComponentName(context, MediaNotificationListenerService::class.java)
    if (!isListening) {
      try {
        mgr.addOnActiveSessionsChangedListener(sessionsListener, component, mainHandler)
        isListening = true
      } catch (_: Exception) {
        isListening = false
      }
    }

    val controllers = try {
      mgr.getActiveSessions(component)
    } catch (_: Exception) {
      emptyList()
    }
    attachToBestController(controllers, emit = false)
  }

  private fun queryBestController(context: Context): MediaController? {
    return try {
      val mgr = context.getSystemService(Context.MEDIA_SESSION_SERVICE) as? MediaSessionManager
        ?: return null
      val component = ComponentName(context, MediaNotificationListenerService::class.java)
      selectBestController(mgr.getActiveSessions(component))
    } catch (_: Exception) {
      null
    }
  }

  private fun selectBestController(controllers: List<MediaController>?): MediaController? {
    if (controllers.isNullOrEmpty()) return null
    return controllers.firstOrNull { isControllerPlaying(it) }
      ?: controllers.firstOrNull {
        !extractTitle(it.metadata).isNullOrBlank()
      }
      ?: controllers.firstOrNull()
  }

  private fun attachToBestController(controllers: List<MediaController>?, emit: Boolean = true) {
    val best = selectBestController(controllers)
    if (activeController?.sessionToken != best?.sessionToken) {
      detachController()
      activeController = best
      try {
        best?.registerCallback(controllerCallback, mainHandler)
      } catch (_: Exception) {
        // Ignore registration errors
      }
    }
    if (emit) {
      emitCurrentSnapshot()
    }
  }

  private fun detachController() {
    try {
      activeController?.unregisterCallback(controllerCallback)
    } catch (_: Exception) {
      // Ignore
    }
    activeController = null
  }

  private fun emitCurrentSnapshot() {
    val ctx = appContext ?: return
    val listener = onChanged ?: return
    listener(getCurrentSnapshot(ctx))
  }

  private fun isControllerPlaying(controller: MediaController): Boolean {
    val state = controller.playbackState?.state ?: return false
    return state == PlaybackState.STATE_PLAYING || state == PlaybackState.STATE_BUFFERING
  }

  private fun extractTitle(metadata: MediaMetadata?): String? {
    if (metadata == null) return null
    return metadata.getString(MediaMetadata.METADATA_KEY_TITLE)
      ?.takeIf { it.isNotBlank() }
      ?: metadata.getString(MediaMetadata.METADATA_KEY_DISPLAY_TITLE)
        ?.takeIf { it.isNotBlank() }
  }

  private fun extractArtist(metadata: MediaMetadata?): String? {
    if (metadata == null) return null
    return metadata.getString(MediaMetadata.METADATA_KEY_ARTIST)
      ?.takeIf { it.isNotBlank() }
      ?: metadata.getString(MediaMetadata.METADATA_KEY_ALBUM_ARTIST)
        ?.takeIf { it.isNotBlank() }
      ?: metadata.getString(MediaMetadata.METADATA_KEY_DISPLAY_SUBTITLE)
        ?.takeIf { it.isNotBlank() }
      ?: metadata.getString(MediaMetadata.METADATA_KEY_WRITER)
        ?.takeIf { it.isNotBlank() }
  }

  private fun extractArtwork(metadata: MediaMetadata?): String? {
    if (metadata == null) return null
    val bitmap = metadata.getBitmap(MediaMetadata.METADATA_KEY_ALBUM_ART)
      ?: metadata.getBitmap(MediaMetadata.METADATA_KEY_ART)
      ?: metadata.getBitmap(MediaMetadata.METADATA_KEY_DISPLAY_ICON)
    if (bitmap != null) {
      return bitmapToBase64(bitmap, 128)
    }
    return metadata.getString(MediaMetadata.METADATA_KEY_ALBUM_ART_URI)
      ?.takeIf { it.isNotBlank() }
      ?: metadata.getString(MediaMetadata.METADATA_KEY_ART_URI)
        ?.takeIf { it.isNotBlank() }
  }

  private fun bitmapToBase64(bitmap: Bitmap, maxSize: Int): String? {
    return try {
      val scale = minOf(maxSize.toFloat() / bitmap.width, maxSize.toFloat() / bitmap.height, 1f)
      val w = (bitmap.width * scale).toInt().coerceAtLeast(1)
      val h = (bitmap.height * scale).toInt().coerceAtLeast(1)
      val scaled = if (scale < 1f) Bitmap.createScaledBitmap(bitmap, w, h, true) else bitmap
      val stream = ByteArrayOutputStream()
      scaled.compress(Bitmap.CompressFormat.PNG, 85, stream)
      val encoded = Base64.encodeToString(stream.toByteArray(), Base64.NO_WRAP)
      "data:image/png;base64,$encoded"
    } catch (_: Exception) {
      null
    }
  }

  private fun buildSnapshotFromController(
    context: Context,
    controller: MediaController?,
    hasPerm: Boolean
  ): MediaSnapshot {
    if (controller == null) {
      return MediaSnapshot(
        hasPermission = hasPerm,
        hasActiveSession = false,
        title = null,
        artist = null,
        album = null,
        sourceApp = null,
        packageName = null,
        isPlaying = false,
        artwork = null
      )
    }

    val pkg = controller.packageName
    val appLabel = try {
      val pm = context.packageManager
      val appInfo = pm.getApplicationInfo(pkg, 0)
      pm.getApplicationLabel(appInfo).toString()
    } catch (_: Exception) {
      pkg
    }

    val metadata = controller.metadata
    val title = extractTitle(metadata)
    val artist = extractArtist(metadata)
    val album = metadata?.getString(MediaMetadata.METADATA_KEY_ALBUM)?.takeIf { it.isNotBlank() }

    return MediaSnapshot(
      hasPermission = hasPerm,
      hasActiveSession = true,
      title = title,
      artist = artist,
      album = album,
      sourceApp = appLabel,
      packageName = pkg,
      isPlaying = isControllerPlaying(controller),
      artwork = extractArtwork(metadata)
    )
  }
}
