package nova.sami.app;

import android.appwidget.AppWidgetManager;
import android.appwidget.AppWidgetProvider;
import android.content.Context;

/**
 * Wide 4x1 Daily Brief home-screen widget: cached weather and top headline side
 * by side, rendered from the snapshot in {@link NovaBriefWidget}.
 */
public final class NovaBriefWideWidgetProvider extends AppWidgetProvider {
    @Override
    public void onUpdate(Context context, AppWidgetManager appWidgetManager, int[] appWidgetIds) {
        NovaBriefWidget.updateViews(context, appWidgetManager, appWidgetIds, NovaBriefWidget.LAYOUT_BRIEF_WIDE);
    }
}
