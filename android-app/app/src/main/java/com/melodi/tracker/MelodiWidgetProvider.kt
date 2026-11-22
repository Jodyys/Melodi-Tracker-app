package com.melodi.tracker

import android.app.PendingIntent
import android.appwidget.AppWidgetManager
import android.appwidget.AppWidgetProvider
import android.content.ComponentName
import android.content.Context
import android.content.Intent
import android.graphics.Bitmap
import android.graphics.BitmapFactory
import android.graphics.Canvas
import android.graphics.Paint
import android.graphics.PorterDuff
import android.graphics.PorterDuffXfermode
import android.graphics.Rect
import android.graphics.RectF
import android.view.View
import android.widget.RemoteViews
import java.io.File

class MelodiWidgetProvider : AppWidgetProvider() {

    override fun onReceive(context: Context, intent: Intent) {
        super.onReceive(context, intent)
        if (intent.action == ACTION_TOGGLE_PRIVACY) {
            val prefs = context.getSharedPreferences(PREFS_NAME, Context.MODE_PRIVATE)
            val current = prefs.getBoolean(KEY_IS_HIDDEN, false)
            prefs.edit().putBoolean(KEY_IS_HIDDEN, !current).apply()
            updateAllWidgets(context)
        }
    }

    override fun onUpdate(
        context: Context,
        appWidgetManager: AppWidgetManager,
        appWidgetIds: IntArray
    ) {
        for (appWidgetId in appWidgetIds) {
            updateAppWidget(context, appWidgetManager, appWidgetId)
        }
    }

    companion object {
        const val ACTION_TOGGLE_PRIVACY = "com.melodi.tracker.ACTION_TOGGLE_PRIVACY"
        const val PREFS_NAME = "melodi_widget_prefs"
        const val KEY_AMOUNT = "today_amount"
        const val KEY_SUBTITLE = "today_subtitle"
        const val KEY_BADGE = "today_badge"
        const val PHOTO_FILENAME = "widget_photo.jpg"
        private const val KEY_IS_HIDDEN = "is_hidden"

        fun updateAllWidgets(context: Context) {
            val manager = AppWidgetManager.getInstance(context)
            val component = ComponentName(context, MelodiWidgetProvider::class.java)
            val ids = manager.getAppWidgetIds(component)
            for (id in ids) {
                updateAppWidget(context, manager, id)
            }
        }

        private fun getRoundedCornerBitmap(bitmap: Bitmap, radiusPx: Float): Bitmap {
            val output = Bitmap.createBitmap(bitmap.width, bitmap.height, Bitmap.Config.ARGB_8888)
            val canvas = Canvas(output)
            val paint = Paint(Paint.ANTI_ALIAS_FLAG)
            val rect = Rect(0, 0, bitmap.width, bitmap.height)
            val rectF = RectF(rect)
            canvas.drawRoundRect(rectF, radiusPx, radiusPx, paint)
            paint.xfermode = PorterDuffXfermode(PorterDuff.Mode.SRC_IN)
            canvas.drawBitmap(bitmap, rect, rect, paint)
            return output
        }

        private fun updateAppWidget(
            context: Context,
            appWidgetManager: AppWidgetManager,
            appWidgetId: Int
        ) {
            val prefs = context.getSharedPreferences(PREFS_NAME, Context.MODE_PRIVATE)
            val rawAmount = prefs.getString(KEY_AMOUNT, "Rp0") ?: "Rp0"
            val subtitle = prefs.getString(KEY_SUBTITLE, "Belum jajan hari ini") ?: "Belum jajan hari ini"
            val badge = prefs.getString(KEY_BADGE, "MELODI • HARI INI") ?: "MELODI • HARI INI"
            val isHidden = prefs.getBoolean(KEY_IS_HIDDEN, false)

            val views = RemoteViews(context.packageName, R.layout.widget_melodi)
            views.setTextViewText(R.id.widget_badge, badge)
            views.setTextViewText(R.id.widget_amount, if (isHidden) "Rp ••••••" else rawAmount)
            views.setTextViewText(R.id.widget_subtitle, subtitle)
            views.setImageViewResource(
                R.id.widget_eye_btn,
                if (isHidden) R.drawable.ic_eye_off else R.drawable.ic_eye_open
            )

            // Custom couple photo if uploaded, else animated Capybara ViewFlipper
            val photoFile = File(context.filesDir, PHOTO_FILENAME)
            if (photoFile.exists()) {
                try {
                    val decoded = BitmapFactory.decodeFile(photoFile.absolutePath)
                    if (decoded != null) {
                        val rounded = getRoundedCornerBitmap(decoded, 44f)
                        views.setImageViewBitmap(R.id.widget_couple_photo, rounded)
                        views.setViewVisibility(R.id.widget_couple_photo, View.VISIBLE)
                        views.setViewVisibility(R.id.widget_capy_flipper, View.GONE)
                    } else {
                        views.setViewVisibility(R.id.widget_couple_photo, View.GONE)
                        views.setViewVisibility(R.id.widget_capy_flipper, View.VISIBLE)
                    }
                } catch (_: Exception) {
                    views.setViewVisibility(R.id.widget_couple_photo, View.GONE)
                    views.setViewVisibility(R.id.widget_capy_flipper, View.VISIBLE)
                }
            } else {
                views.setViewVisibility(R.id.widget_couple_photo, View.GONE)
                views.setViewVisibility(R.id.widget_capy_flipper, View.VISIBLE)
            }

            // Tap root -> open Dashboard
            val launchIntent = Intent(context, MainActivity::class.java).apply {
                flags = Intent.FLAG_ACTIVITY_NEW_TASK or Intent.FLAG_ACTIVITY_CLEAR_TOP
                putExtra("target_path", "/dashboard")
            }
            val pendingIntent = PendingIntent.getActivity(
                context,
                0,
                launchIntent,
                PendingIntent.FLAG_UPDATE_CURRENT or PendingIntent.FLAG_IMMUTABLE
            )
            views.setOnClickPendingIntent(R.id.widget_root, pendingIntent)

            // Tap + Catat -> open Quick Add
            val quickAddIntent = Intent(context, MainActivity::class.java).apply {
                flags = Intent.FLAG_ACTIVITY_NEW_TASK or Intent.FLAG_ACTIVITY_CLEAR_TOP
                putExtra("target_path", "/transactions/new")
            }
            val quickAddPendingIntent = PendingIntent.getActivity(
                context,
                1,
                quickAddIntent,
                PendingIntent.FLAG_UPDATE_CURRENT or PendingIntent.FLAG_IMMUTABLE
            )
            views.setOnClickPendingIntent(R.id.widget_cta, quickAddPendingIntent)

            // Tap Eye button -> toggle privacy hide/show directly on Home Screen
            val toggleIntent = Intent(context, MelodiWidgetProvider::class.java).apply {
                action = ACTION_TOGGLE_PRIVACY
            }
            val togglePendingIntent = PendingIntent.getBroadcast(
                context,
                2,
                toggleIntent,
                PendingIntent.FLAG_UPDATE_CURRENT or PendingIntent.FLAG_IMMUTABLE
            )
            views.setOnClickPendingIntent(R.id.widget_eye_btn, togglePendingIntent)

            appWidgetManager.updateAppWidget(appWidgetId, views)
        }
    }
}
