package nova.sami.app;

import android.appwidget.AppWidgetManager;
import android.appwidget.AppWidgetProvider;
import android.content.Context;

/**
 * Compact 2x2 Daily Brief home-screen widget. Renders the latest cached
 * snapshot from {@link NovaBriefWidget} whenever the launcher asks for an
 * update (add, resize, restore after reboot/process death).
 */
public final class NovaBriefCompactWidgetProvider extends AppWidgetProvider {
    @Override
    public void onUpdate(Context context, AppWidgetManager appWidgetManager, int[] appWidgetIds) {
        NovaBriefWidget.updateViews(context, appWidgetManager, appWidgetIds, NovaBriefWidget.LAYOUT_BRIEF_COMPACT);
    }
}
