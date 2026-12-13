package com.historical.simulator;

import android.app.Activity;
import android.app.AlertDialog;
import android.content.Intent;
import android.graphics.Insets;
import android.graphics.RectF;
import android.net.Uri;
import android.os.Build;
import android.os.Bundle;
import android.view.DisplayCutout;
import android.view.InputDevice;
import android.view.MotionEvent;
import android.view.View;
import android.view.WindowInsets;
import android.view.WindowInsetsController;
import android.view.WindowManager;
import android.webkit.JavascriptInterface;
import android.webkit.ValueCallback;
import android.webkit.MimeTypeMap;
import android.webkit.RenderProcessGoneDetail;
import android.webkit.WebChromeClient;
import android.webkit.WebResourceRequest;
import android.webkit.WebResourceResponse;
import android.webkit.WebView;
import android.webkit.WebSettings;
import android.webkit.WebViewClient;
import android.widget.Toast;
import android.window.OnBackInvokedCallback;
import android.window.OnBackInvokedDispatcher;

import org.json.JSONArray;
import org.json.JSONException;
import org.json.JSONObject;
import org.json.JSONTokener;

import java.io.ByteArrayInputStream;
import java.io.File;
import java.io.FileInputStream;
import java.io.InputStream;
import java.io.IOException;
import java.io.OutputStream;
import java.nio.charset.StandardCharsets;
import java.util.Arrays;
import java.util.HashSet;
import java.util.Map;
import java.util.Set;
import java.util.regex.Pattern;

public final class MainActivity extends Activity {
    private static final String ASSETS = "file:///android_asset/";
    private static final String GAME_ORIGIN = "https://appassets.androidplatform.net/";
    private static final String STORAGE = "game-resource-storage";
    private static final String LEGACY_STORAGE = "JSON.stringify(Object.fromEntries("
            + "['historySimV1','historySimBackup18','historySimRecovery21','historySimSettings20','historySimCourtModel21']"
            + ".flatMap(key => localStorage.getItem(key) === null ? [] : [[key,localStorage.getItem(key)]])))";
    private static final Set<String> GAME_FILES = new HashSet<>(Arrays.asList(
            "index.html", "interface.css", "interface.js", "save-system.js", "resource-update.js",
            "icon.svg", "tang-palace.svg", "changan-626.webp", "manifest.webmanifest", "sw.js", "version.json",
            "historical-626.js", "simulation-21.js", "map-21.js", "governance-21.js", "controls-21.js",
            "state-22.js", "history-22.js", "works-22.js", "court-22.js", "interface-22.js",
            "court-ai-21.js", "court-dialog-21.js", "frontiers-211.js", "atlas-ui-211.js", "atlas-ui-211.css",
            "scenarios-23.js", "world-23.js", "atlas-23.js", "assets/atlas-23/geography.js", "assets/atlas-23/tgaz-639.js",
            "warring-map.js", "warring-map.css", "warring-map-view.js", "assets/warring-361/prototype.js", "assets/warring-361/atlas.js",
            "assets/warring-361/mesh.js", "assets/warring-361/second.js",
            "assets/warring-361/relief.js", "assets/warring-361/landscape.js",
            "assets/warring-361/national.js", "assets/warring-361/frontiers.js", "assets/warring-361/base.js", "assets/warring-361/districts.js", "assets/warring-361/shore.js",
            "assets/warring-361/hydrography.js", "assets/warring-361/terrain.js", "assets/warring-361/yanghua.js",
            "assets/atlas-211/data.js", "assets/atlas-211/asia.webp", "assets/atlas-211/overview.webp",
            "assets/fonts/MaShanZheng-Atlas.woff"));
    private static final Pattern MAP_TILES = Pattern.compile("assets/atlas-211/r[0-8]-c(?:[0-9]|1[0-4])\\.webp");
    private static final Pattern COURT_PORTRAITS = Pattern.compile("assets/court-211/[a-z-]+\\.webp");

    private static boolean isGameAsset(String asset) {
        return GAME_FILES.contains(asset) || MAP_TILES.matcher(asset).matches() || COURT_PORTRAITS.matcher(asset).matches();
    }
    private static final Set<String> HISTORY_HOSTS = new HashSet<>(Arrays.asList(
            "zh.wikisource.org", "skqs.dazhishi.com", "www11.ihp.sinica.edu.tw",
            "jtyst.shaanxi.gov.cn", "tohoku-gakuin.repo.nii.ac.jp",
            "lsx.jnu.edu.cn", "www.iranicaonline.org", "www.britannica.com", "dfz.shaanxi.gov.cn"));
    private static final int IMPORT_SAVE = 2;
    private static final int INSTALL_PERMISSION = 3;
    private static final int EXPORT_SAVE = 4;
    private static final int MAX_EXPORT_BYTES = 2 * 1024 * 1024;

    private WebView web;
    private ApkUpdater updater;
    private ResourceUpdater resources;
    private boolean readingLegacy;
    private boolean rendererGone;
    private final CourtModelClient courtModel = new CourtModelClient();
    private ValueCallback<Uri[]> picker;
    private byte[] pendingExport;
    private AlertDialog exitDialog;
    private OnBackInvokedCallback backCallback;
    private boolean fullscreen = true;
    private boolean exitRequested;
    private String appliedSafeArea;
    private String pendingMapMove;
    private final Runnable mapTouchFrame = this::flushMapMove;
    private volatile RectF[] mapTouchRegions = new RectF[0];
    private boolean mapTouchCaptured;

    @Override
    protected void onCreate(Bundle state) {
        super.onCreate(state);
        resources = new ResourceUpdater(this);
        updater = new ApkUpdater(this);
        web = new WebView(this);
        web.setOnTouchListener((view, event) -> handleMapTouch(event));
        web.setBackgroundColor(0xff181310);
        web.setOnApplyWindowInsetsListener((view, insets) -> {
            syncSafeArea(insets);
            return view.onApplyWindowInsets(insets);
        });
        web.getSettings().setJavaScriptEnabled(true);
        web.getSettings().setDomStorageEnabled(true);
        web.getSettings().setAllowFileAccess(false);
        web.getSettings().setAllowContentAccess(true);
        // All HTTP(S) requests go through the local-origin interceptor below.
        web.getSettings().setMixedContentMode(WebSettings.MIXED_CONTENT_NEVER_ALLOW);
        web.addJavascriptInterface(new Bridge(), "NativeGame");
        web.setWebViewClient(new WebViewClient() {
            @Override
            public void onPageFinished(WebView view, String url) {
                if (readingLegacy && (ASSETS + "index.html").equals(url)) {
                    readingLegacy = false;
                    web.evaluateJavascript(LEGACY_STORAGE, encoded -> {
                        if (isDestroyed() || isFinishing()) return;
                        try {
                            Object value = new JSONTokener(encoded).nextValue();
                            resources.initialize(value instanceof String ? (String) value : null);
                        } catch (Exception error) {
                            resources.initialize(null);
                        }
                    });
                }
                if ((GAME_ORIGIN + "index.html").equals(url)) {
                    view.setVisibility(View.VISIBLE);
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
                if (url.startsWith(GAME_ORIGIN) && "GET".equals(request.getMethod())) {
                    return localResource(url.substring(GAME_ORIGIN.length()));
                }
                if (url.startsWith(ASSETS) && isGameAsset(url.substring(ASSETS.length()))) return null;
                return blockedResource();
            }

            @Override
            public boolean onRenderProcessGone(WebView view, RenderProcessGoneDetail detail) {
                if (!resources.hasTrial()) return false;
                rendererGone = true;
                setContentView(new View(MainActivity.this));
                web.destroy();
                recreate();
                return true;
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
        readingLegacy = !getSharedPreferences(STORAGE, MODE_PRIVATE).getBoolean("migrated", false);
        if (readingLegacy) {
            // The old page only exports storage, so it should not accept input or paint a second game surface.
            web.setVisibility(View.INVISIBLE);
            web.loadUrl(ASSETS + "index.html");
        } else resources.initialize(null);
        applyFullscreen();
        if (Build.VERSION.SDK_INT >= 33) {
            backCallback = this::confirmExit;
            getOnBackInvokedDispatcher().registerOnBackInvokedCallback(
                    OnBackInvokedDispatcher.PRIORITY_DEFAULT, backCallback);
        }
        if (state != null) updater.restorePending(state.getInt("pendingUpdate", 0), state.getBoolean("pendingResume"));
    }

    private boolean handleMapTouch(MotionEvent event) {
        if (readingLegacy || rendererGone || !event.isFromSource(InputDevice.SOURCE_TOUCHSCREEN)
                || web.getWidth() == 0 || web.getHeight() == 0) return false;
        int action = event.getActionMasked();
        if (action == MotionEvent.ACTION_DOWN) {
            mapTouchCaptured = isOpenMap(event.getX() / web.getWidth(), event.getY() / web.getHeight());
            if (mapTouchCaptured && web.getParent() != null) web.getParent().requestDisallowInterceptTouchEvent(true);
        }
        if (!mapTouchCaptured) return false;
        forwardMapTouch(event, action);
        if (action == MotionEvent.ACTION_UP || action == MotionEvent.ACTION_CANCEL) {
            mapTouchCaptured = false;
            if (web.getParent() != null) web.getParent().requestDisallowInterceptTouchEvent(false);
        }
        return true;
    }

    private boolean isOpenMap(float x, float y) {
        RectF[] regions = mapTouchRegions;
        if (regions.length == 0 || !regions[0].contains(x, y)) return false;
        for (int i = 1; i < regions.length; i++) if (regions[i].contains(x, y)) return false;
        return true;
    }

    private void forwardMapTouch(MotionEvent event, int action) {
        if (action != MotionEvent.ACTION_DOWN && action != MotionEvent.ACTION_UP
                && action != MotionEvent.ACTION_POINTER_DOWN && action != MotionEvent.ACTION_POINTER_UP
                && action != MotionEvent.ACTION_MOVE && action != MotionEvent.ACTION_CANCEL) return;
        StringBuilder call = new StringBuilder("window.receiveNativeMapTouch&&window.receiveNativeMapTouch(");
        call.append(action).append(',').append(event.getPointerId(event.getActionIndex())).append(',')
                .append(event.getEventTime()).append(',')
                .append(web.getWidth()).append(',').append(web.getHeight()).append(",[");
        for (int i = 0; i < event.getPointerCount(); i++) {
            if (i > 0) call.append(',');
            call.append('[').append(event.getPointerId(i)).append(',').append(event.getX(i))
                    .append(',').append(event.getY(i)).append(']');
        }
        call.append("])");
        if (action == MotionEvent.ACTION_MOVE) {
            if (pendingMapMove == null) web.postOnAnimation(mapTouchFrame);
            pendingMapMove = call.toString();
        } else {
            web.removeCallbacks(mapTouchFrame);
            flushMapMove();
            web.evaluateJavascript(call.toString(), null);
        }
    }

    private void flushMapMove() {
        if (pendingMapMove == null) return;
        String move = pendingMapMove;
        pendingMapMove = null;
        if (!rendererGone && !isDestroyed()) web.evaluateJavascript(move, null);
    }

    private WebResourceResponse localResource(String path) {
        ResourceStore.View selected = resources.view();
        try {
            InputStream body;
            if (selected == null || selected.revision == 0) {
                if (!isGameAsset(path)) return blockedResource();
                body = getAssets().open(path);
            } else {
                File file = selected.files.get(path);
                if (file != null) body = new FileInputStream(file);
                else if (selected.bundled.contains(path)) body = getAssets().open(path);
                else return blockedResource();
            }
            String suffix = path.substring(path.lastIndexOf('.') + 1);
            String mime = "js".equals(suffix) ? "application/javascript" : "webmanifest".equals(suffix)
                    ? "application/manifest+json" : MimeTypeMap.getSingleton().getMimeTypeFromExtension(suffix);
            if (mime == null) mime = "application/octet-stream";
            Map<String, String> headers = new java.util.HashMap<>();
            headers.put("Cache-Control", "no-store");
            headers.put("X-Content-Type-Options", "nosniff");
            headers.put("Content-Security-Policy", "default-src 'self'; script-src 'self' 'unsafe-inline'; "
                    + "style-src 'self' 'unsafe-inline'; img-src 'self' data:; connect-src 'none'; "
                    + "object-src 'none'; frame-src 'none'; base-uri 'none'");
            return new WebResourceResponse(mime, "UTF-8", 200, "OK", headers, body);
        } catch (IOException error) {
            return blockedResource();
        }
    }

    private static WebResourceResponse blockedResource() {
        return new WebResourceResponse("text/plain", "UTF-8", 404, "Not Found",
                java.util.Collections.emptyMap(), new ByteArrayInputStream(new byte[0]));
    }

    void openGameResources() {
        web.loadUrl(GAME_ORIGIN + "index.html");
    }

    void sendUpdate(JSONObject event) {
        if (!rendererGone && !isDestroyed() && !isFinishing()) {
            web.evaluateJavascript("window.receiveResourceUpdate && window.receiveResourceUpdate("
                    + JSONObject.quote(event.toString()) + ")", null);
        }
    }

    void markResourcesMigrated() {
        getSharedPreferences(STORAGE, MODE_PRIVATE).edit().putBoolean("migrated", true).apply();
    }

    void rememberApkResume(int version, boolean resume) {
        getSharedPreferences(STORAGE, MODE_PRIVATE).edit().putInt("apk-version", version)
                .putBoolean("apk-resume", resume).apply();
    }

    boolean resumeAfterApk(int installed) {
        android.content.SharedPreferences saved = getSharedPreferences(STORAGE, MODE_PRIVATE);
        int expected = saved.getInt("apk-version", 0);
        return expected > 0 && expected <= installed && saved.getBoolean("apk-resume", false);
    }

    void acknowledgeApkBoot(int installed) {
        android.content.SharedPreferences saved = getSharedPreferences(STORAGE, MODE_PRIVATE);
        int expected = saved.getInt("apk-version", 0);
        if (expected > 0 && expected <= installed) saved.edit().remove("apk-version").remove("apk-resume").apply();
    }

    void checkResources(boolean manual) {
        resources.check(manual);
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
                Insets stableBars = insets.getInsets(WindowInsets.Type.systemBars());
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
        if (!exitRequested && !rendererGone) {
            web.evaluateJavascript("typeof activeGame === 'function' && preferences.autoSave && persistGame()", null);
        }
        super.onPause();
    }

    @Override
    protected void onSaveInstanceState(Bundle state) {
        state.putInt("pendingUpdate", updater.pendingVersion());
        state.putBoolean("pendingResume", updater.pendingResume());
        super.onSaveInstanceState(state);
    }

    @Override
    protected void onDestroy() {
        if (Build.VERSION.SDK_INT >= 33 && backCallback != null) {
            getOnBackInvokedDispatcher().unregisterOnBackInvokedCallback(backCallback);
        }
        updater.close();
        resources.close();
        courtModel.close();
        if (picker != null) picker.onReceiveValue(null);
        if (!rendererGone) {
            web.removeCallbacks(mapTouchFrame);
            pendingMapMove = null;
            web.removeJavascriptInterface("NativeGame");
            setContentView(new View(this));
            web.destroy();
        }
        super.onDestroy();
    }

    public final class Bridge {
        @JavascriptInterface
        public boolean supportsNativeMapTouch() { return true; }

        @JavascriptInterface
        public void setMapTouchRegions(String json) {
            if (json == null || json.length() > 4096) return;
            try {
                JSONArray bounds = new JSONArray(json);
                if (bounds.length() > 20) return;
                RectF[] regions = new RectF[bounds.length()];
                for (int i = 0; i < regions.length; i++) {
                    JSONArray row = bounds.getJSONArray(i);
                    if (row.length() != 4) return;
                    float[] rect = new float[4];
                    for (int j = 0; j < rect.length; j++) {
                        double value = row.getDouble(j);
                        if (!Double.isFinite(value) || value < 0 || value > 1) return;
                        rect[j] = (float) value;
                    }
                    regions[i] = new RectF(rect[0], rect[1], rect[2], rect[3]);
                }
                mapTouchRegions = regions;
            } catch (JSONException ignored) {
                // Ignore geometry until the next page layout sends a valid map area.
            }
        }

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
            runOnUiThread(() -> {
                if (resources.locked()) return;
                if (!resources.usingFixture()) updater.check(manual);
                else if (manual) resources.check(true);
            });
        }

        @JavascriptInterface
        public String resourceBoot() { return resources.bootData(); }

        @JavascriptInterface
        public void resourceReady(String token) {
            runOnUiThread(() -> resources.ready(token));
        }

        @JavascriptInterface
        public void resourceBootFailed(String token) {
            runOnUiThread(() -> resources.reject(token));
        }

        @JavascriptInterface
        public void downloadResources(String snapshot) {
            runOnUiThread(() -> resources.download(snapshot));
        }

        @JavascriptInterface
        public void downloadApk(String snapshot) {
            runOnUiThread(() -> resources.backupApk(snapshot, () -> {
                try {
                    updater.accept(new JSONObject(snapshot).optBoolean("resume"));
                } catch (org.json.JSONException error) {
                    notifyUser("存档备份格式无效。");
                }
            }));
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
        if (exitRequested || exitDialog != null || resources.switching()) return;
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
