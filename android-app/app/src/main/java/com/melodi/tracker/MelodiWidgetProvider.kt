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
import android.graphics.PorterDuff
import android.graphics.PorterDuffXfermode
import android.graphics.Rect
import android.graphics.RectF
import android.view.View
import android.widget.RemoteViews
import java.io.File
import kotlin.math.min

class MelodiWidgetProvider : AppWidgetProvider() {

    override fun onReceive(context: Context, intent: Intent) {
        super.onReceive(context, intent)
        if (intent.action == Intent.ACTION_MY_PACKAGE_REPLACED) {
            updateAllWidgets(context)
        }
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

        /**
         * Center-crops the photo to a clean square, clips rounded corners,
         * AND draws the #141414 border stroke directly on the same canvas so
         * the frame aligns 100% seamlessly with zero corner gap.
         */
        private fun getSeamlessRoundedBorderBitmap(source: Bitmap): Bitmap {
            val targetSize = 320
            val side = min(source.width, source.height)
            val startX = (source.width - side) / 2
            val startY = (source.height - side) / 2
            val square = Bitmap.createBitmap(source, startX, startY, side, side)
            val scaled = Bitmap.createScaledBitmap(square, targetSize, targetSize, true)

            val output = Bitmap.createBitmap(targetSize, targetSize, Bitmap.Config.ARGB_8888)
            val canvas = Canvas(output)
            val strokeWidth = 8f
            val inset = strokeWidth / 2f
            val cornerRadius = 56f

            // Step 1: Draw clipped photo into an offscreen bitmap
            val photoLayer = Bitmap.createBitmap(targetSize, targetSize, Bitmap.Config.ARGB_8888)
            val photoCanvas = Canvas(photoLayer)
            val clipPaint = Paint(Paint.ANTI_ALIAS_FLAG)
            val clipRect = RectF(inset, inset, targetSize - inset, targetSize - inset)
            photoCanvas.drawRoundRect(clipRect, cornerRadius, cornerRadius, clipPaint)
            clipPaint.xfermode = PorterDuffXfermode(PorterDuff.Mode.SRC_IN)
            val srcRect = Rect(0, 0, targetSize, targetSize)
            photoCanvas.drawBitmap(scaled, srcRect, srcRect, clipPaint)

            // Step 2: Blit clipped photo to output
            canvas.drawBitmap(photoLayer, 0f, 0f, null)

            // Step 3: Draw crisp Neo-Brutalist border directly along the exact same rounded path
            val borderPaint = Paint(Paint.ANTI_ALIAS_FLAG).apply {
                style = Paint.Style.STROKE
                color = Color.parseColor("#141414")
                this.strokeWidth = strokeWidth
            }
            canvas.drawRoundRect(clipRect, cornerRadius, cornerRadius, borderPaint)

            if (square != source) square.recycle()
            if (scaled != square) scaled.recycle()
            photoLayer.recycle()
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

            // Custom couple photo with seamless drawn border, else animated Capybara ViewFlipper
            val photoFile = File(context.filesDir, PHOTO_FILENAME)
            if (photoFile.exists()) {
                try {
                    val decoded = BitmapFactory.decodeFile(photoFile.absolutePath)
                    if (decoded != null) {
                        val seamless = getSeamlessRoundedBorderBitmap(decoded)
                        views.setImageViewBitmap(R.id.widget_couple_photo, seamless)
                        views.setViewVisibility(R.id.widget_couple_photo, View.VISIBLE)
                        views.setViewVisibility(R.id.widget_mascot_fallback_box, View.GONE)
                        decoded.recycle()
                    } else {
                        views.setViewVisibility(R.id.widget_couple_photo, View.GONE)
                        views.setViewVisibility(R.id.widget_mascot_fallback_box, View.VISIBLE)
                    }
                } catch (_: Exception) {
                    views.setViewVisibility(R.id.widget_couple_photo, View.GONE)
                    views.setViewVisibility(R.id.widget_mascot_fallback_box, View.VISIBLE)
                }
            } else {
                views.setViewVisibility(R.id.widget_couple_photo, View.GONE)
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
