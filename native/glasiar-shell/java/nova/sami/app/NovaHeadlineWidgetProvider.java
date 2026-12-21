package nova.sami.app;

import android.appwidget.AppWidgetManager;
import android.appwidget.AppWidgetProvider;
import android.content.Context;

/**
 * Focused 4x1 top-headline widget: today's cached top headline and its source
 * from {@link NovaBriefWidget}.
 */
public final class NovaHeadlineWidgetProvider extends AppWidgetProvider {
    @Override
    public void onUpdate(Context context, AppWidgetManager appWidgetManager, int[] appWidgetIds) {
        NovaBriefWidget.updateViews(context, appWidgetManager, appWidgetIds, NovaBriefWidget.LAYOUT_HEADLINE);
    }
}
