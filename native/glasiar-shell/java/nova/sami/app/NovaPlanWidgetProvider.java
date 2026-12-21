package nova.sami.app;

import android.appwidget.AppWidgetManager;
import android.appwidget.AppWidgetProvider;
import android.content.Context;

/**
 * Today's Plan 4x2 widget: open tasks and completion progress for today from
 * {@link NovaBriefWidget}. Tapping opens Planner.
 */
public final class NovaPlanWidgetProvider extends AppWidgetProvider {
    @Override
    public void onUpdate(Context context, AppWidgetManager appWidgetManager, int[] appWidgetIds) {
        NovaBriefWidget.updateViews(context, appWidgetManager, appWidgetIds, NovaBriefWidget.LAYOUT_PLAN);
    }
}
