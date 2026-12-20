package nova.sami.app;

import android.app.PendingIntent;
import android.content.ComponentName;
import android.content.Context;
import android.content.Intent;
import android.graphics.drawable.Icon;
import android.os.Build;
import android.service.quicksettings.Tile;
import android.service.quicksettings.TileService;

/**
 * Quick-settings tile for NOVA's Daily Brief: shows cached weather, study
 * streak and the top headline, and opens NOVA on Home when tapped.
 */
@SuppressWarnings("deprecation")
public final class NovaBriefTileService extends TileService {
    static void requestRefresh(Context context) {
        if (context == null) return;
        try {
            Context app = context.getApplicationContext();
            if (app == null) app = context;
            TileService.requestListeningState(app, new ComponentName(app.getPackageName(), NovaBriefTileService.class.getName()));
        } catch (Throwable ignored) { /* no tile added or service unavailable */ }
    }

    @Override
    public void onStartListening() {
        super.onStartListening();
        updateTile();
    }

    @Override
    public void onClick() {
        super.onClick();
        try {
            if (Build.VERSION.SDK_INT >= 34) {
                PendingIntent pending = NovaBriefWidget.openPendingIntent(this);
                startActivityAndCollapse(pending);
                return;
            }
        } catch (Throwable ignored) { /* fall back to the legacy overload */ }
        try {
            startActivityAndCollapse(NovaBriefWidget.openIntent(this));
        } catch (Throwable ignored) {
            try {
                startActivity(NovaBriefWidget.openIntent(this));
            } catch (Throwable ignored2) {}
        }
    }

    private void updateTile() {
        try {
            Tile tile = getQsTile();
            if (tile == null) return;
            NovaBriefWidget.Snapshot snapshot = NovaBriefWidget.load(this);
            String label = NovaBriefWidget.tileLabel(snapshot);
            String subtitle = NovaBriefWidget.tileSubtitle(snapshot);
            try { tile.setLabel(label); } catch (Throwable ignored) {}
            if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.Q) {
                try { tile.setSubtitle(subtitle); } catch (Throwable ignored) {}
            }
            try {
                int iconId = getResources().getIdentifier("nova_brief_tile_icon", "drawable", getPackageName());
                if (iconId == 0) iconId = getApplicationInfo().icon;
                if (iconId != 0) {
                    Icon icon = Icon.createWithResource(this, iconId);
                    if (icon != null) tile.setIcon(icon);
                }
            } catch (Throwable ignored) {}
            tile.setState(Tile.STATE_ACTIVE);
            tile.updateTile();
        } catch (Throwable ignored) { /* tile host unavailable */ }
    }
}
