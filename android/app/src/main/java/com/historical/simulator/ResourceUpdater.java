package com.historical.simulator;

import android.content.pm.ApplicationInfo;
import android.content.pm.PackageInfo;
import android.content.pm.PackageManager;
import android.content.pm.Signature;
import android.os.Build;
import android.os.Handler;
import android.os.Looper;

import org.json.JSONException;
import org.json.JSONObject;

import java.io.File;
import java.io.IOException;
import java.io.InputStream;
import java.net.HttpURLConnection;
import java.net.URI;
import java.security.PublicKey;
import java.security.cert.CertificateFactory;
import java.io.ByteArrayInputStream;
import java.util.ArrayList;
import java.util.List;
import java.util.UUID;
import java.util.concurrent.ExecutorService;
import java.util.concurrent.Executors;

final class ResourceUpdater {
    private static final String REPO = "zzh66612345-cmyk/historical-simulator1";
    private static final URI CHANNEL = URI.create("https://github.com/" + REPO + "/releases/latest/download/resource-update.txt");
    private final MainActivity activity;
    private final ExecutorService worker = Executors.newSingleThreadExecutor();
    private final Handler handler = new Handler(Looper.getMainLooper());
    private final File directory;
    private final URI fixture;
    private volatile boolean closed;
    private volatile ResourceStore store;
    private volatile String bootData = "{}";
    private ResourceStore.Plan offered;
    private boolean busy;
    private boolean restarting;
    private String token;
    private boolean needsLegacy;
    private boolean rollbackNotice;
    private final Runnable bootTimeout = this::bootFailed;
    private int shell;

    ResourceUpdater(MainActivity activity) {
        this.activity = activity;
        directory = new File(activity.getNoBackupFilesDir(), "resource-updates");
        URI debug = null;
        if ((activity.getApplicationInfo().flags & ApplicationInfo.FLAG_DEBUGGABLE) != 0) {
            String endpoint = activity.getIntent().getStringExtra("resource_update_fixture");
            if (endpoint != null && endpoint.matches("http://127\\.0\\.0\\.1:[0-9]{1,5}/")) debug = URI.create(endpoint);
        }
        fixture = debug;
    }

    void initialize(String legacyStorage) {
        worker.execute(() -> {
            try {
                int flags = Build.VERSION.SDK_INT >= 28
                        ? PackageManager.GET_SIGNING_CERTIFICATES : PackageManager.GET_SIGNATURES;
                PackageInfo info = activity.getPackageManager().getPackageInfo(activity.getPackageName(), flags);
                shell = Build.VERSION.SDK_INT >= 28 ? Math.toIntExact(info.getLongVersionCode()) : info.versionCode;
                Signature[] signatures = Build.VERSION.SDK_INT >= 28 ? info.signingInfo.getApkContentsSigners() : info.signatures;
                List<PublicKey> keys = new ArrayList<>();
                CertificateFactory certificates = CertificateFactory.getInstance("X.509");
                for (Signature signature : signatures) {
                    keys.add(certificates.generateCertificate(new ByteArrayInputStream(signature.toByteArray())).getPublicKey());
                }
                store = new ResourceStore(directory, shell, keys, path -> activity.getAssets().open(path));
            } catch (Exception error) {
                android.util.Log.w("ResourceUpdater", "Bundled game resources selected", error);
            }
            String snapshot = recovery();
            ui(() -> {
                rollbackNotice = snapshot != null;
                beginPage(snapshot, legacyStorage, false);
            });
        });
    }

    ResourceStore.View view() { return store == null ? null : store.view(); }
    String bootData() { return bootData; }
    boolean hasTrial() { return store != null && store.trial(); }
    boolean usingFixture() { return fixture != null; }
    boolean locked() { return busy || restarting; }
    boolean switching() { return restarting; }

    void check(boolean manual) {
        if (closed || locked()) return;
        if (offered != null) {
            if (manual) present(offered);
            return;
        }
        if (store == null) {
            if (manual) emit("error", "资源更新暂不可用。");
            return;
        }
        busy = true;
        if (manual) emit("checking", "正在检测资源更新…");
        worker.execute(() -> {
            try {
                URI endpoint = fixture == null ? CHANNEL : fixture.resolve("resource-update.txt");
                HttpURLConnection connection = UpdateHttp.open(endpoint, 0,
                        fixture == null ? UpdateHttp::githubRelease : this::fixtureAddress);
                byte[] signed;
                try (InputStream input = connection.getInputStream()) {
                    signed = ResourceStore.readLimit(input, ResourceManifest.MAX_MANIFEST);
                } finally {
                    connection.disconnect();
                }
                ResourceManifest manifest = store.verify(signed);
                if (manifest.shell != shell || manifest.revision <= store.attempted()) {
                    String message = manifest.shell > shell ? "这次更新需要新版安卓 APK。" : "当前资源已是最新版本。";
                    ui(() -> finishCheck(manual, message, false));
                    return;
                }
                ResourceStore.Plan plan = store.plan(manifest);
                ui(() -> {
                    busy = false;
                    if (plan.changed == 0) {
                        if (manual) emit("status", "当前资源已是最新版本。");
                    } else {
                        offered = plan;
                        present(plan);
                    }
                });
            } catch (UpdateHttp.Missing missing) {
                ui(() -> finishCheck(manual, "当前没有可用的资源更新。", false));
            } catch (java.security.GeneralSecurityException error) {
                ui(() -> finishCheck(manual, "资源清单签名无效，当前游戏未受影响。", true));
            } catch (Exception error) {
                ui(() -> finishCheck(manual, "检测资源更新失败，请检查网络后重试。", true));
            }
        });
    }

    void download(String snapshot) {
        if (closed || locked() || offered == null || snapshot == null) return;
        byte[] bytes = snapshot.getBytes(java.nio.charset.StandardCharsets.UTF_8);
        if (bytes.length > ResourceStore.MAX_SNAPSHOT) {
            emit("error", "存档备份超过大小限制，已停止更新。");
            return;
        }
        final ResourceStore.Plan plan = offered;
        busy = true;
        offered = null;
        worker.execute(() -> {
            try {
                // Preflight and persist the snapshot outside the WebView before transferring bytes.
                storeBackup(snapshot);
                store.prepare(plan, (entry, offset) -> {
                    URI uri = fixture == null
                            ? URI.create("https://raw.githubusercontent.com/" + REPO + "/" + plan.manifest.commit + "/" + entry.path)
                            : fixture.resolve("files/" + entry.path);
                    return UpdateHttp.open(uri, offset, fixture == null
                            ? candidate -> candidate.equals(uri) : this::fixtureAddress);
                }, (done, total, rate) -> ui(() -> progress(done, total, rate)), () -> !closed);
                ui(() -> countDown(plan.manifest, snapshot));
            } catch (Exception error) {
                ui(() -> {
                    busy = false;
                    emit("error", "资源下载或校验失败。已保留可续传的文件，可重新检测更新。");
                });
            }
        });
    }

    void backupApk(String snapshot, Runnable continuation) {
        if (closed || locked()) return;
        if (store == null || snapshot == null) {
            emit("error", "无法备份存档，已暂停 APK 更新。");
            return;
        }
        busy = true;
        worker.execute(() -> {
            try {
                storeBackup(snapshot);
                ui(() -> {
                    busy = false;
                    continuation.run();
                });
            } catch (Exception error) {
                ui(() -> {
                    busy = false;
                    emit("error", "无法备份存档，已暂停 APK 更新。");
                });
            }
        });
    }

    private void storeBackup(String snapshot) throws IOException {
        // This one durable copy is retained for recovery even after the candidate boots successfully.
        store.backup(snapshot);
    }

    private boolean fixtureAddress(URI uri) {
        return fixture != null && fixture.getScheme().equals(uri.getScheme()) && fixture.getHost().equals(uri.getHost())
                && fixture.getPort() == uri.getPort() && uri.getUserInfo() == null && uri.getRawQuery() == null
                && uri.getFragment() == null;
    }

    private void countDown(ResourceManifest manifest, String snapshot) {
        restarting = true;
        emit("countdown", "资源已校验，游戏将在 3 秒后重新加载。");
        handler.postDelayed(() -> {
            if (closed) return;
            worker.execute(() -> {
                try {
                    store.startTrial(manifest, snapshot);
                    ui(() -> beginPage(snapshot, null, true));
                } catch (IOException error) {
                    ui(() -> {
                        busy = false;
                        restarting = false;
                        emit("error", "切换资源失败，仍可继续使用当前版本。");
                    });
                }
            });
        }, 3000);
    }

    private String recovery() {
        if (store == null) return null;
        try {
            return store.storageToRestore();
        } catch (IOException error) {
            return null;
        }
    }

    private void beginPage(String snapshot, String legacyStorage, boolean trial) {
        token = UUID.randomUUID().toString();
        needsLegacy = legacyStorage != null;
        JSONObject data = json("token", token, "trial", trial, "rollback", rollbackNotice,
                "apkResume", activity.resumeAfterApk(shell));
        if (snapshot != null) append(data, "snapshot", snapshot);
        if (legacyStorage != null) append(data, "legacy", legacyStorage);
        bootData = data.toString();
        handler.removeCallbacks(bootTimeout);
        if (trial) handler.postDelayed(bootTimeout, 20000);
        activity.openGameResources();
    }

    void ready(String candidate) {
        if (token == null || !token.equals(candidate) || closed) return;
        handler.removeCallbacks(bootTimeout);
        token = null;
        bootData = "{}";
        boolean migrated = needsLegacy;
        boolean rolledBack = rollbackNotice;
        rollbackNotice = false;
        if (migrated) activity.markResourcesMigrated();
        activity.acknowledgeApkBoot(shell);
        ResourceStore current = store;
        if (current == null) return;
        long revision = current.view().revision;
        boolean candidateBoot = restarting && !rolledBack;
        if (!candidateBoot && !rolledBack) return;
        worker.execute(() -> {
            try {
                if (candidateBoot) current.confirm(revision);
                current.acknowledgeStorage();
                ui(() -> {
                    restarting = false;
                    busy = false;
                    if (rolledBack) emit("rollback", "新版未能启动，已恢复上一稳定资源及更新前存档。");
                    else emit("status", "资源已更新，游戏已重新加载。");
                });
            } catch (IOException error) {
                if (candidateBoot) ui(this::bootFailed);
            }
        });
    }

    void reject(String candidate) {
        if (token != null && token.equals(candidate)) bootFailed();
    }

    void bootFailed() {
        if (closed || store == null || !store.trial()) return;
        handler.removeCallbacks(bootTimeout);
        token = null;
        worker.execute(() -> {
            try {
                store.rollback();
                String snapshot = recovery();
                ui(() -> {
                    rollbackNotice = true;
                    restarting = false;
                    busy = false;
                    beginPage(snapshot, null, false);
                });
            } catch (IOException error) {
                ui(() -> emit("error", "恢复资源失败，请重新打开游戏。"));
            }
        });
    }

    void close() {
        closed = true;
        handler.removeCallbacksAndMessages(null);
        worker.shutdownNow();
    }

    private void present(ResourceStore.Plan plan) {
        activity.sendUpdate(json("stage", "offer", "kind", "resource", "notes", plan.manifest.notes,
                "bytes", plan.total, "resumed", plan.resumed, "files", plan.changed));
    }

    private void progress(long done, long total, long rate) {
        activity.sendUpdate(json("stage", "progress", "kind", "resource", "bytes", total,
                "done", done, "speed", rate));
    }

    private void finishCheck(boolean manual, String message, boolean failure) {
        busy = false;
        if (manual) emit(failure ? "error" : "status", message);
    }

    private void emit(String stage, String message) {
        activity.sendUpdate(json("stage", stage, "kind", "resource", "message", message));
    }

    private void ui(Runnable action) {
        handler.post(() -> {
            if (!closed && !activity.isFinishing() && !activity.isDestroyed()) action.run();
        });
    }

    static JSONObject json(Object... pairs) {
        JSONObject data = new JSONObject();
        for (int i = 0; i < pairs.length; i += 2) append(data, (String) pairs[i], pairs[i + 1]);
        return data;
    }

    private static void append(JSONObject data, String key, Object value) {
        try {
            data.put(key, value);
        } catch (JSONException error) {
            throw new IllegalArgumentException(error);
        }
    }
}
