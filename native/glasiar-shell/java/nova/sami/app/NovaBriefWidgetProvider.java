package nova.sami.app;

import android.appwidget.AppWidgetManager;
import android.appwidget.AppWidgetProvider;
import android.content.Context;
import android.widget.RemoteViews;

/**
 * Home-screen widget provider for NOVA's Daily Brief. Renders the latest
 * cached snapshot from {@link NovaBriefWidget} whenever the launcher asks for
 * an update (add, resize, restore after reboot/process death). The snapshot is
 * pushed by the WebView bundle through the NovaNative JS bridge.
 */
public final class NovaBriefWidgetProvider extends AppWidgetProvider {
    @Override
    public void onUpdate(Context context, AppWidgetManager appWidgetManager, int[] appWidgetIds) {
        if (context == null || appWidgetManager == null || appWidgetIds == null) return;
        for (int appWidgetId : appWidgetIds) {
            try {
                RemoteViews views = NovaBriefWidget.buildRemoteViews(context);
                if (views != null) appWidgetManager.updateAppWidget(appWidgetId, views);
            } catch (Throwable ignored) { /* never crash the launcher */ }
        }
    }
}
