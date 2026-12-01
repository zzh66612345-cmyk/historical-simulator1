package com.historical.simulator;

import android.app.Activity;
import android.app.AlertDialog;
import android.content.Intent;
import android.graphics.Insets;
import android.net.Uri;
import android.os.Build;
import android.os.Bundle;
import android.view.DisplayCutout;
import android.view.View;
import android.view.WindowInsets;
import android.view.WindowInsetsController;
import android.view.WindowManager;
import android.webkit.JavascriptInterface;
import android.webkit.ValueCallback;
import android.webkit.WebChromeClient;
import android.webkit.WebResourceRequest;
import android.webkit.WebResourceResponse;
import android.webkit.WebView;
import android.webkit.WebViewClient;
import android.widget.Toast;
import android.window.OnBackInvokedCallback;
import android.window.OnBackInvokedDispatcher;

import org.json.JSONObject;

import java.io.ByteArrayInputStream;
import java.io.IOException;
import java.io.OutputStream;
import java.nio.charset.StandardCharsets;
import java.util.Arrays;
import java.util.HashSet;
import java.util.Set;
import java.util.regex.Pattern;

public final class MainActivity extends Activity {
    private static final String ASSETS = "file:///android_asset/";
    private static final Set<String> GAME_FILES = new HashSet<>(Arrays.asList(
            "index.html", "interface.css", "interface.js", "save-system.js",
            "icon.svg", "tang-palace.svg", "changan-626.webp", "manifest.webmanifest", "sw.js", "version.json",
            "historical-626.js", "simulation-21.js", "map-21.js", "governance-21.js", "controls-21.js",
            "court-ai-21.js", "court-dialog-21.js", "frontiers-211.js", "atlas-ui-211.js", "atlas-ui-211.css",
            "assets/atlas-211/data.js", "assets/atlas-211/asia.webp", "assets/atlas-211/overview.webp",
            "assets/fonts/MaShanZheng-Atlas.woff"));
    private static final Pattern MAP_TILES = Pattern.compile("assets/atlas-211/r[0-8]-c(?:[0-9]|1[0-4])\\.webp");
    private static final Pattern COURT_PORTRAITS = Pattern.compile("assets/court-211/[a-z-]+\\.webp");

    private static boolean isGameAsset(String asset) {
        return GAME_FILES.contains(asset) || MAP_TILES.matcher(asset).matches() || COURT_PORTRAITS.matcher(asset).matches();
    }
    private static final Set<String> HISTORY_HOSTS = new HashSet<>(Arrays.asList(
            "zh.wikisource.org", "skqs.dazhishi.com", "www11.ihp.sinica.edu.tw",
            "jtyst.shaanxi.gov.cn", "tohoku-gakuin.repo.nii.ac.jp"));
    private static final int IMPORT_SAVE = 2;
    private static final int INSTALL_PERMISSION = 3;
    private static final int EXPORT_SAVE = 4;
    private static final int MAX_EXPORT_BYTES = 2 * 1024 * 1024;

    private WebView web;
    private ApkUpdater updater;
    private final CourtModelClient courtModel = new CourtModelClient();
    private ValueCallback<Uri[]> picker;
    private byte[] pendingExport;
    private AlertDialog exitDialog;
    private OnBackInvokedCallback backCallback;
    private boolean fullscreen = true;
    private boolean exitRequested;
    private String appliedSafeArea;

    @Override
    protected void onCreate(Bundle state) {
        super.onCreate(state);
        updater = new ApkUpdater(this);
        web = new WebView(this);
        web.setBackgroundColor(0xff181310);
        web.setOnApplyWindowInsetsListener((view, insets) -> {
            syncSafeArea(insets);
            return view.onApplyWindowInsets(insets);
        });
        web.getSettings().setJavaScriptEnabled(true);
        web.getSettings().setDomStorageEnabled(true);
        web.getSettings().setAllowFileAccess(false);
        web.getSettings().setAllowContentAccess(true);
        web.getSettings().setBlockNetworkLoads(true);
        web.addJavascriptInterface(new Bridge(), "NativeGame");
        web.setWebViewClient(new WebViewClient() {
            @Override
            public void onPageFinished(WebView view, String url) {
                if ((ASSETS + "index.html").equals(url)) {
                    appliedSafeArea = null;
                    syncSafeArea(view.getRootWindowInsets());
                }
            }

            @Override
            public boolean shouldOverrideUrlLoading(WebView view, WebResourceRequest request) {
                return true;
            }

            @Override
            public WebResourceResponse shouldInterceptRequest(WebView view, WebResourceRequest request) {
                String url = request.getUrl().toString();
                if (!request.isForMainFrame() && url.startsWith("data:image/svg+xml,")) {
                    // The court roster renders its portraits as inline SVG images.
                    return null;
                }
                if (url.startsWith(ASSETS) && isGameAsset(url.substring(ASSETS.length()))) {
                    return null;
                }
                return new WebResourceResponse("text/plain", "UTF-8",
                        new ByteArrayInputStream(new byte[0]));
            }
        });
        web.setWebChromeClient(new WebChromeClient() {
            @Override
            public boolean onShowFileChooser(WebView view, ValueCallback<Uri[]> callback, FileChooserParams params) {
                if (picker != null) picker.onReceiveValue(null);
                picker = callback;
                Intent intent = new Intent(Intent.ACTION_OPEN_DOCUMENT)
                        .addCategory(Intent.CATEGORY_OPENABLE).setType("*/*");
                try {
                    startActivityForResult(intent, IMPORT_SAVE);
                } catch (RuntimeException error) {
                    picker.onReceiveValue(null);
                    picker = null;
                    notifyUser("无法打开存档选择器。");
                }
                return true;
            }
        });
        setContentView(web);
        // Preserve the file origin used by older installed APKs for their localStorage.
        web.loadUrl(ASSETS + "index.html");
        applyFullscreen();
        if (Build.VERSION.SDK_INT >= 33) {
            backCallback = this::confirmExit;
            getOnBackInvokedDispatcher().registerOnBackInvokedCallback(
                    OnBackInvokedDispatcher.PRIORITY_DEFAULT, backCallback);
        }
        if (state != null) updater.restorePending(state.getInt("pendingUpdate", 0));
    }

    private void applyFullscreen() {
        if (Build.VERSION.SDK_INT >= 28) {
            WindowManager.LayoutParams attrs = getWindow().getAttributes();
            int cutoutMode = fullscreen
                    ? WindowManager.LayoutParams.LAYOUT_IN_DISPLAY_CUTOUT_MODE_SHORT_EDGES
                    : WindowManager.LayoutParams.LAYOUT_IN_DISPLAY_CUTOUT_MODE_NEVER;
            if (attrs.layoutInDisplayCutoutMode != cutoutMode) {
                attrs.layoutInDisplayCutoutMode = cutoutMode;
                getWindow().setAttributes(attrs);
            }
        }
        if (Build.VERSION.SDK_INT >= 30) {
            getWindow().setDecorFitsSystemWindows(!fullscreen);
            WindowInsetsController controller = getWindow().getInsetsController();
            if (controller != null) {
                controller.setSystemBarsBehavior(WindowInsetsController.BEHAVIOR_SHOW_TRANSIENT_BARS_BY_SWIPE);
                if (fullscreen) controller.hide(WindowInsets.Type.systemBars());
                else controller.show(WindowInsets.Type.systemBars());
            }
        } else {
            int flags = View.SYSTEM_UI_FLAG_IMMERSIVE_STICKY
                    | View.SYSTEM_UI_FLAG_FULLSCREEN | View.SYSTEM_UI_FLAG_HIDE_NAVIGATION
                    | View.SYSTEM_UI_FLAG_LAYOUT_STABLE | View.SYSTEM_UI_FLAG_LAYOUT_FULLSCREEN
                    | View.SYSTEM_UI_FLAG_LAYOUT_HIDE_NAVIGATION;
            getWindow().getDecorView().setSystemUiVisibility(fullscreen ? flags : 0);
        }
        web.requestApplyInsets();
        syncSafeArea(web.getRootWindowInsets());
    }

    private void syncSafeArea(WindowInsets insets) {
        int safeLeft = 0, safeTop = 0, safeRight = 0, safeBottom = 0;
        if (fullscreen && insets != null) {
            if (Build.VERSION.SDK_INT >= 30) {
                Insets stableBars = insets.getInsetsIgnoringVisibility(WindowInsets.Type.systemBars());
                safeLeft = stableBars.left;
                safeTop = stableBars.top;
                safeRight = stableBars.right;
                safeBottom = stableBars.bottom;
            } else {
                safeLeft = insets.getStableInsetLeft();
                safeTop = insets.getStableInsetTop();
                safeRight = insets.getStableInsetRight();
                safeBottom = insets.getStableInsetBottom();
            }
            if (Build.VERSION.SDK_INT >= 28) {
                DisplayCutout cutout = insets.getDisplayCutout();
                if (cutout != null) {
                    safeLeft = Math.max(safeLeft, cutout.getSafeInsetLeft());
                    safeTop = Math.max(safeTop, cutout.getSafeInsetTop());
                    safeRight = Math.max(safeRight, cutout.getSafeInsetRight());
                    safeBottom = Math.max(safeBottom, cutout.getSafeInsetBottom());
                }
            }
        }
        float density = getResources().getDisplayMetrics().density;
        float left = safeLeft / density, top = safeTop / density;
        float right = safeRight / density, bottom = safeBottom / density;
        String layout = left + "/" + top + "/" + right + "/" + bottom;
        if (layout.equals(appliedSafeArea)) return;
        appliedSafeArea = layout;
        web.evaluateJavascript("(function(){var style=document.documentElement&&document.documentElement.style;"
                + "if(!style)return;style.setProperty('--native-safe-left','" + left + "px');"
                + "style.setProperty('--native-safe-top','" + top + "px');"
                + "style.setProperty('--native-safe-right','" + right + "px');"
                + "style.setProperty('--native-safe-bottom','" + bottom + "px');})();", null);
    }

    @Override
    public void onWindowFocusChanged(boolean hasFocus) {
        super.onWindowFocusChanged(hasFocus);
        if (hasFocus) applyFullscreen();
    }

    @Override
    protected void onPause() {
        if (!exitRequested) {
            web.evaluateJavascript("typeof activeGame === 'function' && preferences.autoSave && persistGame()", null);
        }
        super.onPause();
    }

    @Override
    protected void onSaveInstanceState(Bundle state) {
        state.putInt("pendingUpdate", updater.pendingVersion());
        super.onSaveInstanceState(state);
    }

    @Override
    protected void onDestroy() {
        if (Build.VERSION.SDK_INT >= 33 && backCallback != null) {
            getOnBackInvokedDispatcher().unregisterOnBackInvokedCallback(backCallback);
        }
        updater.close();
        courtModel.close();
        if (picker != null) picker.onReceiveValue(null);
        web.removeJavascriptInterface("NativeGame");
        setContentView(new View(this));
        web.destroy();
        super.onDestroy();
    }

    public final class Bridge {
        @JavascriptInterface
        public void requestCourtModel(String id, String address, String body, String token) {
            if (id == null || !id.matches("[0-9]{1,15}")) return;
            runOnUiThread(() -> {
                if (isDestroyed() || isFinishing()) return;
                courtModel.request(address, body, token, (ok, reply) -> runOnUiThread(() -> {
                    if (isDestroyed() || isFinishing()) return;
                    web.evaluateJavascript("window.completeCourtModel21(" + JSONObject.quote(id) + ","
                            + ok + "," + JSONObject.quote(reply) + ")", null);
                }));
            });
        }

        @JavascriptInterface
        public void openHistoryReference(String address) {
            if (address == null || address.length() > 1500) return;
            Uri uri = Uri.parse(address);
            if (!"https".equals(uri.getScheme()) || !HISTORY_HOSTS.contains(uri.getHost())
                    || uri.getUserInfo() != null || (uri.getPort() != -1 && uri.getPort() != 443)) return;
            runOnUiThread(() -> {
                try {
                    startActivity(new Intent(Intent.ACTION_VIEW, uri).addCategory(Intent.CATEGORY_BROWSABLE));
                } catch (RuntimeException error) {
                    notifyUser("设备无法打开外部史料链接。");
                }
            });
        }

        @JavascriptInterface
        public void setFullscreen(boolean enabled) {
            runOnUiThread(() -> {
                fullscreen = enabled;
                applyFullscreen();
            });
        }

        @JavascriptInterface
        public void checkUpdate(boolean manual) {
            runOnUiThread(() -> updater.check(manual));
        }

        @JavascriptInterface
        public void requestExit() {
            runOnUiThread(MainActivity.this::confirmExit);
        }

        @JavascriptInterface
        public void exportSave(String filename, String json) {
            if (json == null || json.length() > MAX_EXPORT_BYTES) return;
            byte[] bytes = json.getBytes(StandardCharsets.UTF_8);
            if (bytes.length > MAX_EXPORT_BYTES) {
                runOnUiThread(() -> notifyUser("存档过大，无法导出。"));
                return;
            }
            runOnUiThread(() -> openExportPicker(filename, bytes));
        }
    }

    private void openExportPicker(String filename, byte[] bytes) {
        if (pendingExport != null) return;
        pendingExport = bytes;
        Intent intent = new Intent(Intent.ACTION_CREATE_DOCUMENT).addCategory(Intent.CATEGORY_OPENABLE)
                .setType("application/json").putExtra(Intent.EXTRA_TITLE, filename);
        try {
            startActivityForResult(intent, EXPORT_SAVE);
        } catch (RuntimeException error) {
            pendingExport = null;
            notifyUser("无法打开存档导出位置。");
        }
    }

    @Override
    public void onBackPressed() {
        confirmExit();
    }

    private void confirmExit() {
        if (exitRequested || exitDialog != null) return;
        web.evaluateJavascript("typeof activeGame === 'function' && activeGame()", value -> {
            if (isFinishing() || isDestroyed() || exitDialog != null) return;
            boolean active = "true".equals(value);
            AlertDialog.Builder builder = new AlertDialog.Builder(this)
                    .setTitle("退出游戏").setNegativeButton("继续游戏", null);
            if (active) {
                builder.setMessage("退出前是否保存当前游戏？")
                        .setPositiveButton("保存并退出", (dialog, which) -> saveThen(this::finishGame))
                        .setNeutralButton("不保存退出", (dialog, which) -> discardAndFinish());
            } else {
                builder.setMessage("确定退出历史模拟器？")
                        .setPositiveButton("退出", (dialog, which) -> finishGame());
            }
            exitDialog = builder.create();
            exitDialog.setOnDismissListener(dialog -> exitDialog = null);
            exitDialog.show();
        });
    }

    void saveThen(Runnable afterSave) {
        web.evaluateJavascript("typeof persistGame === 'function' && persistGame({backup:true})", result -> {
            if (isFinishing() || isDestroyed()) return;
            if ("true".equals(result)) afterSave.run();
            else notifyUser("存档失败，操作已暂停。可在存档管理中导出备份。");
        });
    }

    private void discardAndFinish() {
        exitRequested = true;
        web.evaluateJavascript("if (typeof S !== 'undefined') S = undefined", result -> finishGame());
    }

    private void finishGame() {
        exitRequested = true;
        finishAndRemoveTask();
    }

    void requestInstallPermission() {
        Intent intent = new Intent(android.provider.Settings.ACTION_MANAGE_UNKNOWN_APP_SOURCES,
                Uri.parse("package:" + getPackageName()));
        startActivityForResult(intent, INSTALL_PERMISSION);
    }

    @Override
    protected void onActivityResult(int request, int result, Intent data) {
        super.onActivityResult(request, result, data);
        if (request == IMPORT_SAVE && picker != null) {
            picker.onReceiveValue(WebChromeClient.FileChooserParams.parseResult(result, data));
            picker = null;
        } else if (request == EXPORT_SAVE) {
            byte[] bytes = pendingExport;
            pendingExport = null;
            if (result == RESULT_OK && bytes != null && data != null && data.getData() != null) {
                try (OutputStream output = getContentResolver().openOutputStream(data.getData(), "wt")) {
                    if (output == null) throw new IOException();
                    output.write(bytes);
                    notifyUser("已导出存档。");
                } catch (IOException | SecurityException error) {
                    notifyUser("导出失败，请选择其他位置重试。");
                }
            }
        } else if (request == INSTALL_PERMISSION) {
            updater.afterInstallPermission();
        }
    }

    void notifyUser(String message) {
        if (!isFinishing() && !isDestroyed()) Toast.makeText(this, message, Toast.LENGTH_LONG).show();
    }
}
