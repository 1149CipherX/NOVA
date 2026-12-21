package nova.sami.app;

import android.appwidget.AppWidgetManager;
import android.appwidget.AppWidgetProvider;
import android.content.Context;

/**
 * Focused 2x2 study-streak widget: daily streak count and encouragement from
 * {@link NovaBriefWidget}.
 */
public final class NovaStudyStreakWidgetProvider extends AppWidgetProvider {
    @Override
    public void onUpdate(Context context, AppWidgetManager appWidgetManager, int[] appWidgetIds) {
        NovaBriefWidget.updateViews(context, appWidgetManager, appWidgetIds, NovaBriefWidget.LAYOUT_STREAK);
    }
}
