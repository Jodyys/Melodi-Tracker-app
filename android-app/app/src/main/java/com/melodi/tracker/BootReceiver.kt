package com.melodi.tracker

import android.content.BroadcastReceiver
import android.content.Context
import android.content.Intent

// Android clears every scheduled alarm on reboot and app update; re-arm them here.
class BootReceiver : BroadcastReceiver() {
    override fun onReceive(context: Context, intent: Intent) {
        when (intent.action) {
            Intent.ACTION_BOOT_COMPLETED,
            Intent.ACTION_MY_PACKAGE_REPLACED -> {
                NoteReminderReceiver.restoreAll(context)
                DailyReminderReceiver.restore(context)
            }
        }
    }
}
