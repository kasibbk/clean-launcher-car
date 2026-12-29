package com.cleanlauncher.car

import android.service.notification.NotificationListenerService

class MediaNotificationListenerService : NotificationListenerService() {
  override fun onListenerConnected() {
    super.onListenerConnected()
    MediaSessionTracker.refresh(applicationContext)
  }

  override fun onListenerDisconnected() {
    super.onListenerDisconnected()
    MediaSessionTracker.refresh(applicationContext)
  }
}
