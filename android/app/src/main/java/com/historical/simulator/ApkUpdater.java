package com.historical.simulator;

import android.content.Intent;
import android.content.pm.PackageInfo;
import android.content.pm.PackageManager;
import android.content.pm.Signature;
import android.net.Uri;
import android.os.Build;
import android.os.SystemClock;

import androidx.core.content.FileProvider;

import org.json.JSONObject;

import java.io.ByteArrayOutputStream;
import java.io.File;
import java.io.IOException;
import java.io.InputStream;
import java.net.HttpURLConnection;
import java.net.URI;
import java.nio.charset.StandardCharsets;
import java.util.Arrays;
import java.util.HashSet;
import java.util.Locale;
import java.util.concurrent.ExecutorService;
import java.util.concurrent.Executors;
import java.util.regex.Pattern;

final class ApkUpdater {
    private static final String RELEASES = "/zzh66612345-cmyk/historical-simulator1/releases/";
    private static final URI METADATA =
            URI.create("https://github.com" + RELEASES + "latest/download/apk-version.json");
    private static final Pattern APK_PATH = Pattern.compile(
            RELEASES + "download/[A-Za-z0-9._-]+/historical-simulator\\.apk");
    private static final Pattern SHA256 = Pattern.compile("[a-fA-F0-9]{64}");
    private static final int MAX_METADATA = 64 * 1024;
    private static final int MAX_APK_BYTES = 128 * 1024 * 1024;
    private static final long MAX_DOWNLOAD_TIME = 5 * 60 * 1000L;

    private final MainActivity activity;
    private final File directory;
    private final ExecutorService worker = Executors.newSingleThreadExecutor();
    private volatile boolean closed;
    private boolean busy;
    private Release offer;
    private boolean resumeAfterInstall;
    private int pendingVersion;

    ApkUpdater(MainActivity activity) {
        this.activity = activity;
        directory = new File(activity.getCacheDir(), "updates");
    }

    void check(boolean manual) {
        if (closed || busy) return;
        if (manual && pendingVersion > 0 && pendingFile().isFile()) {
            askToInstall();
            return;
        }
        if (offer != null) {
            if (manual) showOffer(offer);
            return;
        }
        busy = true;
        if (manual) event("checking", "正在检测安卓组件…");
        worker.execute(() -> {
            try {
                Release release = readRelease();
                if (release.versionCode <= installedVersion()) {
                    onUi(() -> {
                        busy = false;
                        activity.checkResources(manual);
                    });
                    return;
                }
                if (release.size <= 0) {
                    HttpURLConnection headers = open(release.url);
                    try {
                        release.size = headers.getContentLengthLong();
                    } finally {
                        headers.disconnect();
                    }
                }
                if (release.size <= 0 || release.size > MAX_APK_BYTES) throw new IOException("APK 大小无效");
                onUi(() -> {
                    busy = false;
                    offer = release;
                    if (activity.hasWindowFocus() || manual) showOffer(release);
                });
            } catch (Exception error) {
                onUi(() -> {
                    busy = false;
                    activity.checkResources(manual);
                });
            }
        });
    }

    private void showOffer(Release release) {
        activity.sendUpdate(ResourceUpdater.json("stage", "offer", "kind", "apk", "notes", release.notes,
                "bytes", release.size, "version", release.versionName));
    }

    void accept(boolean resume) {
        if (closed || busy || offer == null) return;
        Release selected = offer;
        offer = null;
        resumeAfterInstall = resume;
        download(selected);
    }

    private void event(String stage, String message) {
        activity.sendUpdate(ResourceUpdater.json("stage", stage, "kind", "apk", "message", message));
    }

    private Release readRelease() throws Exception {
        HttpURLConnection connection = open(METADATA);
        try (InputStream input = connection.getInputStream();
             ByteArrayOutputStream output = new ByteArrayOutputStream()) {
            byte[] buffer = new byte[4096];
            int count;
            while ((count = input.read(buffer)) != -1) {
                if (output.size() + count > MAX_METADATA) throw new IOException();
                output.write(buffer, 0, count);
            }
            JSONObject data = new JSONObject(new String(output.toByteArray(), StandardCharsets.UTF_8));
            URI uri = URI.create(data.getString("url"));
            String checksum = data.getString("sha256");
            if (!"github.com".equals(uri.getHost()) || !APK_PATH.matcher(uri.getRawPath()).matches()
                    || uri.getRawQuery() != null || !SHA256.matcher(checksum).matches()) throw new IOException();
            int versionCode = data.getInt("versionCode");
            String versionName = data.getString("versionName");
            if (versionCode <= 0 || !versionName.matches("[0-9]+(\\.[0-9]+){1,3}")
                    || !uri.getRawPath().equals(RELEASES + "download/v" + versionName + "/historical-simulator.apk")) {
                throw new IOException("APK 版本与下载地址不一致");
            }
            return new Release(versionCode, versionName, data.optString("notes"), uri, checksum, data.optLong("sizeBytes"));
        } finally {
            connection.disconnect();
        }
    }

    private static HttpURLConnection open(URI initial) throws IOException {
        return UpdateHttp.open(initial, 0, UpdateHttp::githubRelease);
    }

    private void download(Release release) {
        if (closed || busy) return;
        busy = true;
        activity.sendUpdate(ResourceUpdater.json("stage", "progress", "kind", "apk",
                "bytes", release.size, "done", 0, "speed", 0));
        worker.execute(() -> {
            File partial = new File(directory, "download-" + release.sha256.toLowerCase(Locale.ROOT) + ".part.apk");
            try {
                if (!directory.isDirectory() && !directory.mkdirs()) throw new IOException();
                File downloaded = new File(directory, "update-" + release.versionCode + ".apk");
                receiveApk(release, partial);
                if (!verifyApk(partial, release.versionCode, release.versionName)) {
                    partial.delete();
                    throw new IOException("APK 包名、版本或签名与已安装应用不匹配。");
                }
                if (!partial.renameTo(downloaded)) throw new IOException();
                File[] stale = directory.listFiles(file -> (file.getName().startsWith("update-")
                        || file.getName().endsWith(".part.apk")) && !file.equals(downloaded));
                if (stale != null) for (File file : stale) file.delete();
                onUi(() -> {
                    pendingVersion = release.versionCode;
                    busy = false;
                    event("installer", "APK 校验通过。请在 Android 安装器完成确认，安装后选择“打开”继续游戏。");
                    askToInstall();
                });
            } catch (Exception error) {
                boolean invalidArchive = "APK 包名、版本或签名与已安装应用不匹配。".equals(error.getMessage());
                onUi(() -> {
                    busy = false;
                    offer = release;
                    event("error", invalidArchive ? error.getMessage() : "APK 下载或校验失败，请重新检测后重试。");
                });
            }
        });
    }

    private void receiveApk(Release release, File partial) throws Exception {
        long start = SystemClock.elapsedRealtime();
        long before = partial.length();
        long deadline = start + MAX_DOWNLOAD_TIME;
        ApkTransfer.fetch(release.url, partial, release.size, release.sha256,
                UpdateHttp::githubRelease, () -> !closed && SystemClock.elapsedRealtime() < deadline, done -> {
                    long now = SystemClock.elapsedRealtime();
                    long speed = (done >= before ? done - before : done) * 1000 / Math.max(1, now - start);
                    onUi(() -> activity.sendUpdate(ResourceUpdater.json("stage", "progress", "kind", "apk",
                            "bytes", release.size, "done", done, "speed", speed)));
                });
    }

    private boolean verifyApk(File file, int expectedVersion) throws PackageManager.NameNotFoundException {
        return verifyApk(file, expectedVersion, null);
    }

    private boolean verifyApk(File file, int expectedVersion, String expectedName) throws PackageManager.NameNotFoundException {
        PackageManager packages = activity.getPackageManager();
        int flags = Build.VERSION.SDK_INT >= 28 ? PackageManager.GET_SIGNING_CERTIFICATES : PackageManager.GET_SIGNATURES;
        PackageInfo incoming = packages.getPackageArchiveInfo(file.getAbsolutePath(), flags);
        PackageInfo installed = packages.getPackageInfo(activity.getPackageName(), flags);
        if (incoming == null || !activity.getPackageName().equals(incoming.packageName)
                || version(incoming) != expectedVersion || version(incoming) <= version(installed)
                || expectedName != null && !expectedName.equals(incoming.versionName)) return false;
        Signature[] incomingSigners = signers(incoming);
        Signature[] installedSigners = signers(installed);
        return incomingSigners != null && incomingSigners.length > 0 && installedSigners != null
                && new HashSet<>(Arrays.asList(incomingSigners)).equals(new HashSet<>(Arrays.asList(installedSigners)));
    }

    private long installedVersion() throws PackageManager.NameNotFoundException {
        return version(activity.getPackageManager().getPackageInfo(activity.getPackageName(), 0));
    }

    private static long version(PackageInfo info) {
        return Build.VERSION.SDK_INT >= 28 ? info.getLongVersionCode() : info.versionCode;
    }

    private static Signature[] signers(PackageInfo info) {
        if (Build.VERSION.SDK_INT >= 28) {
            return info.signingInfo == null ? null : info.signingInfo.getApkContentsSigners();
        }
        return info.signatures;
    }

    private void askToInstall() {
        if (!busy && pendingVersion > 0) activity.saveThen(this::install);
    }

    private void install() {
        if (closed || pendingVersion <= 0) return;
        File file = pendingFile();
        if (!file.isFile()) {
            pendingVersion = 0;
            activity.notifyUser("更新文件已清除，请重新下载。");
            return;
        }
        try {
            if (!activity.getPackageManager().canRequestPackageInstalls()) {
                activity.requestInstallPermission();
                return;
            }
            Uri uri = FileProvider.getUriForFile(activity, activity.getPackageName() + ".files", file);
            Intent installer = new Intent(Intent.ACTION_VIEW)
                    .setDataAndType(uri, "application/vnd.android.package-archive")
                    .addFlags(Intent.FLAG_GRANT_READ_URI_PERMISSION);
            activity.rememberApkResume(pendingVersion, resumeAfterInstall);
            activity.startActivity(installer);
        } catch (RuntimeException error) {
            activity.notifyUser("无法打开系统安装器，可返回游戏更新重试。");
        }
    }

    void afterInstallPermission() {
        if (pendingVersion <= 0) return;
        if (activity.getPackageManager().canRequestPackageInstalls()) askToInstall();
        else activity.notifyUser("安装权限未开启，可在游戏更新中重试。");
    }

    int pendingVersion() {
        return pendingVersion;
    }

    boolean pendingResume() { return resumeAfterInstall; }

    void restorePending(int version, boolean resume) {
        if (version <= 0) return;
        resumeAfterInstall = resume;
        File file = new File(directory, "update-" + version + ".apk");
        busy = true;
        worker.execute(() -> {
            boolean verified;
            try {
                verified = file.isFile() && verifyApk(file, version);
            } catch (PackageManager.NameNotFoundException error) {
                verified = false;
            }
            final boolean valid = verified;
            onUi(() -> {
                busy = false;
                if (valid) pendingVersion = version;
            });
        });
    }

    private File pendingFile() {
        return new File(directory, "update-" + pendingVersion + ".apk");
    }

    private void onUi(Runnable action) {
        activity.runOnUiThread(() -> {
            if (!closed && !activity.isFinishing() && !activity.isDestroyed()) action.run();
        });
    }

    void close() {
        closed = true;
        worker.shutdownNow();
    }

    private static final class Release {
        final int versionCode;
        final String versionName;
        final String notes;
        final URI url;
        final String sha256;
        long size;

        Release(int versionCode, String versionName, String notes, URI url, String sha256, long size) {
            this.versionCode = versionCode;
            this.versionName = versionName;
            this.notes = notes;
            this.url = url;
            this.sha256 = sha256;
            this.size = size;
        }
    }
}
