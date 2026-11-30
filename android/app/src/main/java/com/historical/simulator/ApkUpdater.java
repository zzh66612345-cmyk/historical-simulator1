package com.historical.simulator;

import android.app.AlertDialog;
import android.app.ProgressDialog;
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
import java.io.FileOutputStream;
import java.io.IOException;
import java.io.InputStream;
import java.net.HttpURLConnection;
import java.net.URI;
import java.nio.charset.StandardCharsets;
import java.security.MessageDigest;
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
    private ProgressDialog progress;
    private AlertDialog offer;
    private int pendingVersion;

    ApkUpdater(MainActivity activity) {
        this.activity = activity;
        directory = new File(activity.getCacheDir(), "updates");
    }

    void check(boolean manual) {
        if (closed || busy || offer != null) {
            if (manual && busy) activity.notifyUser("更新操作正在进行。");
            return;
        }
        if (manual && pendingVersion > 0 && pendingFile().isFile()) {
            askToInstall();
            return;
        }
        busy = true;
        if (manual) activity.notifyUser("正在检测更新…");
        worker.execute(() -> {
            try {
                Release release = readRelease();
                if (release.versionCode <= installedVersion()) {
                    onUi(() -> {
                        busy = false;
                        if (manual) activity.notifyUser("已是最新版本。");
                    });
                    return;
                }
                onUi(() -> {
                    busy = false;
                    if (activity.hasWindowFocus() || manual) showOffer(release);
                    else activity.notifyUser("发现新版，请在游戏更新中查看。");
                });
            } catch (Exception error) {
                onUi(() -> {
                    busy = false;
                    if (manual) activity.notifyUser("检测更新失败，请稍后重试。");
                });
            }
        });
    }

    private void showOffer(Release release) {
        offer = new AlertDialog.Builder(activity)
                .setTitle("发现新版本 " + release.versionName)
                .setMessage(release.notes)
                .setNegativeButton("稍后", null)
                .setPositiveButton("下载并安装", (dialog, which) -> download(release))
                .create();
        offer.setOnDismissListener(dialog -> offer = null);
        offer.show();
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
            if (versionCode <= 0 || !versionName.matches("[0-9]+(\\.[0-9]+){1,3}")) throw new IOException();
            return new Release(versionCode, versionName, data.optString("notes"), uri, checksum);
        } finally {
            connection.disconnect();
        }
    }

    private static HttpURLConnection open(URI initial) throws IOException {
        URI uri = initial;
        for (int redirects = 0; redirects <= 6; redirects++) {
            String host = uri.getHost();
            if (!"https".equalsIgnoreCase(uri.getScheme()) || uri.getUserInfo() != null
                    || (uri.getPort() != -1 && uri.getPort() != 443)
                    || host == null || !isAssetHost(host.toLowerCase(Locale.ROOT))) {
                throw new IOException("Invalid release asset URL");
            }
            HttpURLConnection connection = (HttpURLConnection) uri.toURL().openConnection();
            connection.setInstanceFollowRedirects(false);
            connection.setConnectTimeout(12000);
            connection.setReadTimeout(25000);
            connection.setUseCaches(false);
            connection.setRequestProperty("Accept-Encoding", "identity");
            try {
                int status = connection.getResponseCode();
                if (status == HttpURLConnection.HTTP_OK) return connection;
                if (!(status == 301 || status == 302 || status == 303 || status == 307 || status == 308)) {
                    throw new IOException("Release request failed");
                }
                String location = connection.getHeaderField("Location");
                if (location == null) throw new IOException("Invalid release redirect");
                uri = uri.resolve(location);
            } catch (IOException | RuntimeException error) {
                connection.disconnect();
                throw error;
            }
            connection.disconnect();
        }
        throw new IOException("Too many release redirects");
    }

    private static boolean isAssetHost(String host) {
        return "github.com".equals(host) || "release-assets.githubusercontent.com".equals(host)
                || "objects.githubusercontent.com".equals(host) || "github-releases.githubusercontent.com".equals(host);
    }

    private void download(Release release) {
        if (closed || busy) return;
        busy = true;
        progress = new ProgressDialog(activity);
        progress.setTitle("正在下载更新");
        progress.setProgressStyle(ProgressDialog.STYLE_HORIZONTAL);
        progress.setIndeterminate(true);
        progress.setMax(100);
        progress.setCancelable(false);
        progress.show();
        worker.execute(() -> {
            File partial = new File(directory, "download.part.apk");
            try {
                if (!directory.isDirectory() && !directory.mkdirs()) throw new IOException();
                File downloaded = new File(directory, "update-" + release.versionCode + ".apk");
                receiveApk(release, partial);
                if (!verifyApk(partial, release.versionCode)) {
                    throw new IOException("APK 包名、版本或签名与已安装应用不匹配。");
                }
                if (!partial.renameTo(downloaded)) throw new IOException();
                File[] stale = directory.listFiles(file -> file.getName().startsWith("update-")
                        && !file.equals(downloaded));
                if (stale != null) for (File file : stale) file.delete();
                onUi(() -> {
                    pendingVersion = release.versionCode;
                    endDownload();
                    askToInstall();
                });
            } catch (Exception error) {
                partial.delete();
                boolean invalidArchive = "APK 包名、版本或签名与已安装应用不匹配。".equals(error.getMessage());
                onUi(() -> {
                    endDownload();
                    activity.notifyUser(invalidArchive ? error.getMessage() : "下载或校验失败，请重试。");
                });
            }
        });
    }

    private void receiveApk(Release release, File partial) throws Exception {
        MessageDigest digest = MessageDigest.getInstance("SHA-256");
        HttpURLConnection connection = open(release.url);
        long deadline = SystemClock.elapsedRealtime() + MAX_DOWNLOAD_TIME;
        try {
            long size = connection.getContentLengthLong();
            if (size == 0 || size > MAX_APK_BYTES) throw new IOException();
            try (InputStream input = connection.getInputStream(); FileOutputStream output = new FileOutputStream(partial)) {
                byte[] buffer = new byte[32768];
                long total = 0;
                int previous = -1;
                int count;
                while ((count = input.read(buffer)) != -1) {
                    total += count;
                    if (closed || total > MAX_APK_BYTES || SystemClock.elapsedRealtime() > deadline) throw new IOException();
                    output.write(buffer, 0, count);
                    digest.update(buffer, 0, count);
                    if (size > 0) {
                        int percentage = (int) Math.min(100, 100 * total / size);
                        if (percentage != previous) {
                            previous = percentage;
                            onUi(() -> {
                                if (progress != null) {
                                    progress.setIndeterminate(false);
                                    progress.setProgress(percentage);
                                }
                            });
                        }
                    }
                }
                if (size >= 0 && total != size) throw new IOException();
            }
        } finally {
            connection.disconnect();
        }
        StringBuilder hex = new StringBuilder(64);
        for (byte value : digest.digest()) hex.append(String.format(Locale.ROOT, "%02x", value & 255));
        if (!release.sha256.equalsIgnoreCase(hex.toString())) throw new IOException();
    }

    private boolean verifyApk(File file, int expectedVersion) throws PackageManager.NameNotFoundException {
        PackageManager packages = activity.getPackageManager();
        int flags = Build.VERSION.SDK_INT >= 28 ? PackageManager.GET_SIGNING_CERTIFICATES : PackageManager.GET_SIGNATURES;
        PackageInfo incoming = packages.getPackageArchiveInfo(file.getAbsolutePath(), flags);
        PackageInfo installed = packages.getPackageInfo(activity.getPackageName(), flags);
        if (incoming == null || !activity.getPackageName().equals(incoming.packageName)
                || version(incoming) != expectedVersion || version(incoming) <= version(installed)) return false;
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

    void restorePending(int version) {
        if (version <= 0) return;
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

    private void endDownload() {
        if (progress != null) progress.dismiss();
        progress = null;
        busy = false;
    }

    private void onUi(Runnable action) {
        activity.runOnUiThread(() -> {
            if (!closed && !activity.isFinishing() && !activity.isDestroyed()) action.run();
        });
    }

    void close() {
        closed = true;
        worker.shutdownNow();
        if (offer != null) offer.dismiss();
        if (progress != null) progress.dismiss();
    }

    private static final class Release {
        final int versionCode;
        final String versionName;
        final String notes;
        final URI url;
        final String sha256;

        Release(int versionCode, String versionName, String notes, URI url, String sha256) {
            this.versionCode = versionCode;
            this.versionName = versionName;
            this.notes = notes;
            this.url = url;
            this.sha256 = sha256;
        }
    }
}
