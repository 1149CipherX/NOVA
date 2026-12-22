package nova.sami.app;

import android.appwidget.AppWidgetManager;
import android.appwidget.AppWidgetProvider;
import android.content.Context;

/**
 * Nova Media Player 4x2 widget: current/last track, playback state and progress
 * from {@link NovaBriefWidget}. Tapping opens Media Player.
 */
public final class NovaMediaWidgetProvider extends AppWidgetProvider {
    @Override
    public void onUpdate(Context context, AppWidgetManager appWidgetManager, int[] appWidgetIds) {
        NovaBriefWidget.updateViews(context, appWidgetManager, appWidgetIds, NovaBriefWidget.LAYOUT_MEDIA);
    }
}
