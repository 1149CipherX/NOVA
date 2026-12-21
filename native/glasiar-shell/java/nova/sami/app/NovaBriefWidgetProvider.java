package nova.sami.app;

import android.appwidget.AppWidgetManager;
import android.appwidget.AppWidgetProvider;
import android.content.Context;

/**
 * Home-screen widget provider for NOVA's full 4x2 Daily Brief. Renders the
 * latest cached snapshot from {@link NovaBriefWidget} whenever the launcher
 * asks for an update (add, resize, restore after reboot/process death). The
 * snapshot is pushed by the WebView bundle through the NovaNative JS bridge.
 */
public final class NovaBriefWidgetProvider extends AppWidgetProvider {
    @Override
    public void onUpdate(Context context, AppWidgetManager appWidgetManager, int[] appWidgetIds) {
        NovaBriefWidget.updateViews(context, appWidgetManager, appWidgetIds, NovaBriefWidget.LAYOUT_BRIEF);
    }
}
