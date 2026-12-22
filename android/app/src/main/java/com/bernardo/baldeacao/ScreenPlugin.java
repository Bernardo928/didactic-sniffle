package com.bernardo.baldeacao;

import android.graphics.Rect;
import android.view.View;
import android.view.WindowManager;
import androidx.core.view.ViewCompat;
import com.getcapacitor.Plugin;
import com.getcapacitor.PluginCall;
import com.getcapacitor.PluginMethod;
import com.getcapacitor.annotation.CapacitorPlugin;
import java.util.Collections;
import java.util.List;

/** Ajusta a tela enquanto o jogador corre. */
@CapacitorPlugin(name = "Screen")
public class ScreenPlugin extends Plugin {

    /** No topo da tela o gesto de voltar continua valendo, e o jogo pausa. */
    private static final float BACK_GESTURE_AREA = 0.25f;

    @PluginMethod
    public void setRunning(PluginCall call) {
        boolean running = Boolean.TRUE.equals(call.getBoolean("running", false));
        getActivity().runOnUiThread(() -> {
            if (running) {
                getActivity().getWindow().addFlags(WindowManager.LayoutParams.FLAG_KEEP_SCREEN_ON);
            } else {
                getActivity().getWindow().clearFlags(WindowManager.LayoutParams.FLAG_KEEP_SCREEN_ON);
            }

            // Sem isto, trocar de pista perto da borda vira o gesto de voltar do Android.
            View view = getBridge().getWebView();
            Rect gameArea = new Rect(0, Math.round(view.getHeight() * BACK_GESTURE_AREA), view.getWidth(), view.getHeight());
            List<Rect> excluded = running ? Collections.singletonList(gameArea) : Collections.emptyList();
            ViewCompat.setSystemGestureExclusionRects(view, excluded);
            call.resolve();
        });
    }
}
