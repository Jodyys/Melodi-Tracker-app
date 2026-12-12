package com.melodi.tracker

import android.app.AlarmManager
import android.app.NotificationChannel
import android.app.NotificationManager
import android.app.PendingIntent
import android.content.BroadcastReceiver
import android.content.Context
import android.content.Intent
import android.os.Build
import androidx.core.app.NotificationCompat
import org.json.JSONObject

class NoteReminderReceiver : BroadcastReceiver() {

    override fun onReceive(context: Context, intent: Intent) {
        val alarmId = intent.getIntExtra(EXTRA_ALARM_ID, 4000)
        val title = intent.getStringExtra(EXTRA_TITLE) ?: "Pengingat Janji Melodi"
        val body = intent.getStringExtra(EXTRA_BODY) ?: "Waktunya cek catatan pribadimu di Melodi!"
        val repeatDaily = intent.getBooleanExtra(EXTRA_REPEAT_DAILY, false)

        val manager = context.getSystemService(Context.NOTIFICATION_SERVICE) as NotificationManager

        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.O) {
            val channel = NotificationChannel(
                CHANNEL_ID,
                "Alarm Catatan & Janji",
                NotificationManager.IMPORTANCE_HIGH
            ).apply {
                description = "Notifikasi alarm untuk catatan & jadwal janji pribadi di Melodi"
                enableVibration(true)
            }
            manager.createNotificationChannel(channel)
        }

        val notification = NotificationCompat.Builder(context, CHANNEL_ID)
            .setSmallIcon(R.mipmap.ic_launcher)
            .setContentTitle(title)
            .setContentText(body)
            .setStyle(NotificationCompat.BigTextStyle().bigText(body))
            .setPriority(NotificationCompat.PRIORITY_HIGH)
            .setDefaults(NotificationCompat.DEFAULT_ALL)
            .setAutoCancel(true)
            .setContentIntent(openNotesIntent(context, alarmId))
            .build()

        manager.notify(alarmId, notification)
        if (repeatDaily) {
            schedule(context, alarmId, title, body, System.currentTimeMillis() + 24L * 60 * 60 * 1000, true)
        } else {
            removeStored(context, alarmId)
        }
    }

    companion object {
        private const val CHANNEL_ID = "melodi_note_alarms"
        private const val EXTRA_ALARM_ID = "alarm_id"
        private const val EXTRA_TITLE = "note_title"
        private const val EXTRA_BODY = "note_body"
        private const val EXTRA_REPEAT_DAILY = "note_repeat_daily"
        private const val PREFS = "melodi_note_alarms"
        private const val MISSED_GRACE_MS = 12L * 60 * 60 * 1000

        private fun openNotesIntent(context: Context, alarmId: Int): PendingIntent {
            val openIntent = Intent(context, MainActivity::class.java).apply {
                flags = Intent.FLAG_ACTIVITY_NEW_TASK or Intent.FLAG_ACTIVITY_CLEAR_TOP
                putExtra("target_path", "/notes")
            }
            return PendingIntent.getActivity(
                context,
                alarmId,
                openIntent,
                PendingIntent.FLAG_UPDATE_CURRENT or PendingIntent.FLAG_IMMUTABLE
            )
        }

        private fun broadcastIntent(
            context: Context,
            alarmId: Int,
            title: String,
            body: String,
            repeatDaily: Boolean = false
        ): PendingIntent {
            val intent = Intent(context, NoteReminderReceiver::class.java).apply {
                putExtra(EXTRA_ALARM_ID, alarmId)
                putExtra(EXTRA_TITLE, title)
                putExtra(EXTRA_BODY, body)
                putExtra(EXTRA_REPEAT_DAILY, repeatDaily)
            }
            return PendingIntent.getBroadcast(
                context,
                alarmId,
                intent,
                PendingIntent.FLAG_UPDATE_CURRENT or PendingIntent.FLAG_IMMUTABLE
            )
        }

        // setAlarmClock fires at the exact minute, even in Doze, and needs no extra permission.
        private fun arm(
            context: Context,
            alarmId: Int,
            title: String,
            body: String,
            triggerAtMillis: Long,
            repeatDaily: Boolean = false
        ) {
            val alarmManager = context.getSystemService(Context.ALARM_SERVICE) as AlarmManager
            alarmManager.setAlarmClock(
                AlarmManager.AlarmClockInfo(triggerAtMillis, openNotesIntent(context, alarmId)),
                broadcastIntent(context, alarmId, title, body, repeatDaily)
            )
        }

        private fun readStore(context: Context): JSONObject {
            val raw = context.getSharedPreferences(PREFS, Context.MODE_PRIVATE)
                .getString("alarms", null) ?: return JSONObject()
            return try {
                JSONObject(raw)
            } catch (_: Exception) {
                JSONObject()
            }
        }

        private fun writeStore(context: Context, store: JSONObject) {
            context.getSharedPreferences(PREFS, Context.MODE_PRIVATE)
                .edit().putString("alarms", store.toString()).apply()
        }

        private fun removeStored(context: Context, alarmId: Int) {
            val store = readStore(context)
            store.remove(alarmId.toString())
            writeStore(context, store)
        }

        fun schedule(
            context: Context,
            alarmId: Int,
            title: String,
            body: String,
            triggerAtMillis: Long,
            repeatDaily: Boolean = false
        ) {
            if (triggerAtMillis <= System.currentTimeMillis()) return
            val store = readStore(context)
            store.put(
                alarmId.toString(),
                JSONObject()
                    .put("t", title)
                    .put("b", body)
                    .put("at", triggerAtMillis)
                    .put("rd", repeatDaily)
            )
            writeStore(context, store)
            arm(context, alarmId, title, body, triggerAtMillis, repeatDaily)
        }

        fun cancel(context: Context, alarmId: Int) {
            val alarmManager = context.getSystemService(Context.ALARM_SERVICE) as AlarmManager
            alarmManager.cancel(broadcastIntent(context, alarmId, "", ""))
            removeStored(context, alarmId)
        }

        // Called after reboot / app update, when Android has dropped all scheduled alarms.
        fun restoreAll(context: Context) {
            val store = readStore(context)
            val now = System.currentTimeMillis()
            val keys = store.keys().asSequence().toList()
            for (key in keys) {
                val alarmId = key.toIntOrNull() ?: continue
                val item = store.optJSONObject(key) ?: continue
                val at = item.optLong("at", 0L)
                val title = item.optString("t", "Pengingat Janji Melodi")
                val body = item.optString("b", "")
                val repeatDaily = item.optBoolean("rd", false)
                when {
                    at > now -> arm(context, alarmId, title, body, at, repeatDaily)
                    now - at < MISSED_GRACE_MS ->
                        // Alarm time passed while the phone was off: remind right away.
                        arm(context, alarmId, title, body, now + 3000, repeatDaily)
                    else -> store.remove(key)
                }
            }
            writeStore(context, store)
        }
    }
}
