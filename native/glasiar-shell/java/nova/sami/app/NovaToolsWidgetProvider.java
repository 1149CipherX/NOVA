package nova.sami.app;

import android.appwidget.AppWidgetManager;
import android.appwidget.AppWidgetProvider;
import android.content.Context;

/**
 * Nova Tools 4x2 widget: offline tool progress (Python drills, typing best,
 * sticky notes) from {@link NovaBriefWidget}. Tapping opens Toolbox.
 */
public final class NovaToolsWidgetProvider extends AppWidgetProvider {
    @Override
    public void onUpdate(Context context, AppWidgetManager appWidgetManager, int[] appWidgetIds) {
        NovaBriefWidget.updateViews(context, appWidgetManager, appWidgetIds, NovaBriefWidget.LAYOUT_TOOLS);
    }
}
