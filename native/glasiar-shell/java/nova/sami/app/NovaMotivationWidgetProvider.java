package nova.sami.app;

import android.appwidget.AppWidgetManager;
import android.appwidget.AppWidgetProvider;
import android.content.Context;

/**
 * Nova Motivation 4x2 widget: daily quote/fact from {@link NovaBriefWidget}.
 * Tapping opens Facts &amp; Quotes (today's motivation).
 */
public final class NovaMotivationWidgetProvider extends AppWidgetProvider {
    @Override
    public void onUpdate(Context context, AppWidgetManager appWidgetManager, int[] appWidgetIds) {
        NovaBriefWidget.updateViews(context, appWidgetManager, appWidgetIds, NovaBriefWidget.LAYOUT_MOTIVATION);
    }
}
