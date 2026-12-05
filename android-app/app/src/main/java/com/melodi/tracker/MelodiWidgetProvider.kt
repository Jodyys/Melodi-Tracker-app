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
import android.graphics.Color
import android.graphics.Paint
import android.graphics.Path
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

    private data class AlertConfig(
        val chipText: String,
        val chipBgRes: Int,
        val chipTextColor: Int,
        val subtitleColor: Int,
        val barBgRes: Int,
        val mascotRes: Int,
        val alertTitle: String,
        val alertDesc: String
    )

    companion object {
        const val ACTION_TOGGLE_PRIVACY = "com.melodi.tracker.ACTION_TOGGLE_PRIVACY"
        const val PREFS_NAME = "melodi_widget_prefs"
        const val KEY_AMOUNT = "today_amount"
        const val KEY_SUBTITLE = "today_subtitle"
        const val KEY_BADGE = "today_badge"
        const val PHOTO_FILENAME = "widget_photo.jpg"
        private const val KEY_IS_HIDDEN = "is_hidden"

        // Thresholds requested: Rp0 Hemat, <350k Aman, 350k-499k Waspada, >=500k Alert!
        private const val WARN_THRESHOLD = 350_000L
        private const val ALERT_THRESHOLD = 500_000L

        fun updateAllWidgets(context: Context) {
            val manager = AppWidgetManager.getInstance(context)
            val component = ComponentName(context, MelodiWidgetProvider::class.java)
            val ids = manager.getAppWidgetIds(component)
            for (id in ids) {
                updateAppWidget(context, manager, id)
            }
        }

        private fun parseRupiahAmount(raw: String): Long {
            val digits = raw.replace(Regex("[^0-9]"), "")
            return digits.toLongOrNull() ?: 0L
        }

        private fun resolveAlertConfig(amountRupiah: Long): AlertConfig {
            return when {
                amountRupiah == 0L -> AlertConfig(
                    chipText = "HEMAT",
                    chipBgRes = R.drawable.widget_chip_hemat_bg,
                    chipTextColor = Color.parseColor("#166534"),
                    subtitleColor = Color.parseColor("#1F9D55"),
                    barBgRes = R.drawable.widget_alertbar_hemat_bg,
                    mascotRes = R.drawable.ic_capy_onsen,
                    alertTitle = "Mode Hemat Aktif",
                    alertDesc = "Belum ada jajan hari ini, mantap banget!"
                )
                amountRupiah < WARN_THRESHOLD -> AlertConfig(
                    chipText = "AMAN",
                    chipBgRes = R.drawable.widget_chip_aman_bg,
                    chipTextColor = Color.parseColor("#166534"),
                    subtitleColor = Color.parseColor("#1F9D55"),
                    barBgRes = R.drawable.widget_alertbar_aman_bg,
                    mascotRes = R.drawable.ic_capy_boba,
                    alertTitle = "Aman Terkendali",
                    alertDesc = "Jajan hari ini masih santai, semangat!"
                )
                amountRupiah < ALERT_THRESHOLD -> AlertConfig(
                    chipText = "WASPADA",
                    chipBgRes = R.drawable.widget_chip_warn_bg,
                    chipTextColor = Color.parseColor("#92400E"),
                    subtitleColor = Color.parseColor("#D97706"),
                    barBgRes = R.drawable.widget_alertbar_warn_bg,
                    mascotRes = R.drawable.ic_capy_scooter,
                    alertTitle = "Waspada Jajan Ngebut",
                    alertDesc = "Pengeluaran hari ini mulai naik, rem pelan ya!"
                )
                else -> AlertConfig(
                    chipText = "ALERT!",
                    chipBgRes = R.drawable.widget_chip_alert_bg,
                    chipTextColor = Color.parseColor("#9F1239"),
                    subtitleColor = Color.parseColor("#DC2626"),
                    barBgRes = R.drawable.widget_alertbar_alert_bg,
                    mascotRes = R.drawable.ic_capy_guard,
                    alertTitle = "ALERT! Rem Jajan Dulu",
                    alertDesc = "Jajan hari ini udah lewat batas nih!"
                )
            }
        }

        /** Crop a couple photo to the widget's landscape shape and round its corners. */
        private fun getWidgetBackgroundBitmap(source: Bitmap): Bitmap {
            val targetWidth = 840
            val targetHeight = 420
            val targetRatio = targetWidth.toFloat() / targetHeight
            val sourceRatio = source.width.toFloat() / source.height
            val src = if (sourceRatio > targetRatio) {
                val width = (source.height * targetRatio).toInt().coerceAtMost(source.width)
                val left = (source.width - width) / 2
                Rect(left, 0, left + width, source.height)
            } else {
                val height = (source.width / targetRatio).toInt().coerceAtMost(source.height)
                val top = (source.height - height) / 2
                Rect(0, top, source.width, top + height)
            }

            val output = Bitmap.createBitmap(targetWidth, targetHeight, Bitmap.Config.ARGB_8888)
            val canvas = Canvas(output)
            val destination = RectF(4f, 4f, targetWidth - 4f, targetHeight - 4f)
            val path = Path().apply {
                addRoundRect(destination, 46f, 46f, Path.Direction.CW)
            }
            canvas.save()
            canvas.clipPath(path)
            canvas.drawBitmap(
                source,
                src,
                destination,
                Paint(Paint.ANTI_ALIAS_FLAG or Paint.FILTER_BITMAP_FLAG)
            )
            canvas.restore()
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

            val amountRupiah = parseRupiahAmount(rawAmount)
            val alertCfg = resolveAlertConfig(amountRupiah)

            val views = RemoteViews(context.packageName, R.layout.widget_melodi)
            views.setTextViewText(R.id.widget_badge, badge)
            views.setTextViewText(R.id.widget_amount, if (isHidden) "Rp ••••••" else rawAmount)
            views.setTextViewText(R.id.widget_subtitle, subtitle)
            views.setTextColor(R.id.widget_subtitle, alertCfg.subtitleColor)
            views.setImageViewResource(
                R.id.widget_eye_btn,
                if (isHidden) R.drawable.ic_eye_off else R.drawable.ic_eye_open
            )

            // Apply dynamic status chip & bottom smart alert bar
            views.setTextViewText(R.id.widget_status_chip, alertCfg.chipText)
            views.setInt(R.id.widget_status_chip, "setBackgroundResource", alertCfg.chipBgRes)
            views.setTextColor(R.id.widget_status_chip, alertCfg.chipTextColor)

            views.setInt(R.id.widget_alert_bar, "setBackgroundResource", alertCfg.barBgRes)
            views.setImageViewResource(R.id.widget_alert_mascot, alertCfg.mascotRes)
            views.setTextViewText(R.id.widget_alert_title, alertCfg.alertTitle)
            views.setTextViewText(R.id.widget_alert_desc, alertCfg.alertDesc)

            // Use the uploaded couple photo as a full-bleed widget background.
            val photoFile = File(context.filesDir, PHOTO_FILENAME)
            if (photoFile.exists()) {
                try {
                    val decoded = BitmapFactory.decodeFile(photoFile.absolutePath)
                    if (decoded != null) {
                        val background = getWidgetBackgroundBitmap(decoded)
                        views.setImageViewBitmap(R.id.widget_photo_background, background)
                        views.setViewVisibility(R.id.widget_photo_background, View.VISIBLE)
                        views.setViewVisibility(R.id.widget_photo_scrim, View.VISIBLE)
                        views.setViewVisibility(R.id.widget_mascot_fallback_box, View.GONE)
                        views.setTextColor(R.id.widget_today_label, Color.WHITE)
                        views.setTextColor(R.id.widget_amount, Color.WHITE)
                        views.setTextColor(R.id.widget_subtitle, Color.parseColor("#B7F7D4"))
                        decoded.recycle()
                    } else {
                        views.setViewVisibility(R.id.widget_photo_background, View.GONE)
                        views.setViewVisibility(R.id.widget_photo_scrim, View.GONE)
                        views.setViewVisibility(R.id.widget_mascot_fallback_box, View.VISIBLE)
                    }
                } catch (_: Exception) {
                    views.setViewVisibility(R.id.widget_photo_background, View.GONE)
                    views.setViewVisibility(R.id.widget_photo_scrim, View.GONE)
                    views.setViewVisibility(R.id.widget_mascot_fallback_box, View.VISIBLE)
                }
            } else {
                views.setViewVisibility(R.id.widget_photo_background, View.GONE)
                views.setViewVisibility(R.id.widget_photo_scrim, View.GONE)
                views.setViewVisibility(R.id.widget_mascot_fallback_box, View.VISIBLE)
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

            // Tap Scan Struk -> open Quick Add with OCR Scanner auto-opened
            val scanIntent = Intent(context, MainActivity::class.java).apply {
                flags = Intent.FLAG_ACTIVITY_NEW_TASK or Intent.FLAG_ACTIVITY_CLEAR_TOP
                putExtra("target_path", "/transactions/new?scan=1")
            }
            val scanPendingIntent = PendingIntent.getActivity(
                context,
                3,
                scanIntent,
                PendingIntent.FLAG_UPDATE_CURRENT or PendingIntent.FLAG_IMMUTABLE
            )
            views.setOnClickPendingIntent(R.id.widget_scan_cta, scanPendingIntent)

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
