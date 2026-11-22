package com.melodi.tracker

import android.app.PendingIntent
import android.appwidget.AppWidgetManager
import android.appwidget.AppWidgetProvider
import android.content.ComponentName
import android.content.Context
import android.content.Intent
import android.widget.RemoteViews

class MelodiWidgetProvider : AppWidgetProvider() {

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
        const val PREFS_NAME = "melodi_widget_prefs"
        const val KEY_AMOUNT = "today_amount"
        const val KEY_SUBTITLE = "today_subtitle"
        const val KEY_BADGE = "today_badge"
        const val KEY_MONTH_EXPENSE = "month_expense"
        const val KEY_MONTH_NET = "month_net"

        fun updateAllWidgets(context: Context) {
            val manager = AppWidgetManager.getInstance(context)
            val component = ComponentName(context, MelodiWidgetProvider::class.java)
            val ids = manager.getAppWidgetIds(component)
            for (id in ids) {
                updateAppWidget(context, manager, id)
            }
        }

        private fun updateAppWidget(
            context: Context,
            appWidgetManager: AppWidgetManager,
            appWidgetId: Int
        ) {
            val prefs = context.getSharedPreferences(PREFS_NAME, Context.MODE_PRIVATE)
            val amount = prefs.getString(KEY_AMOUNT, "Rp0") ?: "Rp0"
            val subtitle = prefs.getString(KEY_SUBTITLE, "Ketuk untuk buka") ?: "Ketuk untuk buka"
            val badge = prefs.getString(KEY_BADGE, "MELODI • HARI INI") ?: "MELODI • HARI INI"
            val monthExpense = prefs.getString(KEY_MONTH_EXPENSE, "Rp0") ?: "Rp0"
            val monthNet = prefs.getString(KEY_MONTH_NET, "Rp0") ?: "Rp0"

            val views = RemoteViews(context.packageName, R.layout.widget_melodi)
            views.setTextViewText(R.id.widget_badge, badge)
            views.setTextViewText(R.id.widget_amount, amount)
            views.setTextViewText(R.id.widget_subtitle, subtitle)
            views.setTextViewText(R.id.widget_month_expense, monthExpense)
            views.setTextViewText(R.id.widget_month_net, monthNet)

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

            appWidgetManager.updateAppWidget(appWidgetId, views)
        }
    }
}
