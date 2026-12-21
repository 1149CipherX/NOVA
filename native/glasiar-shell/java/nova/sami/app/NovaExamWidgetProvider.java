package nova.sami.app;

import android.appwidget.AppWidgetManager;
import android.appwidget.AppWidgetProvider;
import android.content.Context;

/**
 * Focused 2x2 exam-countdown widget: days left until the board exam date saved
 * in NOVA from {@link NovaBriefWidget}. Tapping opens Exam Prep.
 */
public final class NovaExamWidgetProvider extends AppWidgetProvider {
    @Override
    public void onUpdate(Context context, AppWidgetManager appWidgetManager, int[] appWidgetIds) {
        NovaBriefWidget.updateViews(context, appWidgetManager, appWidgetIds, NovaBriefWidget.LAYOUT_EXAM);
    }
}
