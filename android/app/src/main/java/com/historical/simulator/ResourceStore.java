package com.historical.simulator;

import java.io.BufferedInputStream;
import java.io.ByteArrayOutputStream;
import java.io.File;
import java.io.FileInputStream;
import java.io.FileNotFoundException;
import java.io.FileOutputStream;
import java.io.IOException;
import java.io.InputStream;
import java.net.HttpURLConnection;
import java.nio.charset.StandardCharsets;
import java.nio.file.Files;
import java.nio.file.StandardCopyOption;
import java.security.GeneralSecurityException;
import java.security.MessageDigest;
import java.security.NoSuchAlgorithmException;
import java.security.PublicKey;
import java.util.ArrayList;
import java.util.Collections;
import java.util.HashMap;
import java.util.HashSet;
import java.util.List;
import java.util.Map;
import java.util.Properties;
import java.util.Set;
import java.util.concurrent.TimeUnit;
import java.util.function.BooleanSupplier;

final class ResourceStore {
    static final int MAX_SNAPSHOT = 8 * 1024 * 1024;

    interface Assets { InputStream open(String path) throws IOException; }
    interface Download { HttpURLConnection open(ResourceManifest.Entry file, long offset) throws IOException; }
    interface Progress { void update(long received, long total, long bytesPerSecond); }

    static final class Plan {
        final ResourceManifest manifest;
        final List<ResourceManifest.Entry> missing;
        final long total;
        final long resumed;
        final int changed;

        Plan(ResourceManifest manifest, List<ResourceManifest.Entry> missing, long total, long resumed, int changed) {
            this.manifest = manifest;
            this.missing = missing;
            this.total = total;
            this.resumed = resumed;
            this.changed = changed;
        }
    }

    static final class View {
        final long revision;
        final Map<String, File> files;
        final Set<String> bundled;
        final ResourceManifest manifest;
        View(ResourceManifest manifest, Map<String, File> files, Set<String> bundled) {
            this.revision = manifest == null ? 0 : manifest.revision;
            this.manifest = manifest;
            this.files = Collections.unmodifiableMap(files);
            this.bundled = Collections.unmodifiableSet(bundled);
        }
    }

    private static final View BUNDLED = new View(null, Collections.emptyMap(), Collections.emptySet());
    private final File root;
    private final File objects;
    private final File temporary;
    private final int shell;
    private final List<PublicKey> keys;
    private final Assets assets;
    private final Map<String, String> bundledHashes = new HashMap<>();
    private volatile View active = BUNDLED;
    private volatile Properties state;
    private String recovery;

    ResourceStore(File root, int shell, List<PublicKey> keys, Assets assets) throws IOException {
        this.root = root;
        this.shell = shell;
        this.keys = keys;
        this.assets = assets;
        objects = new File(root, "objects");
        temporary = new File(root, "temporary");
        mkdir(objects);
        mkdir(temporary);
        state = readState();
        if (!Integer.toString(shell).equals(state.getProperty("shell"))) {
            state.clear();
            state.setProperty("shell", Integer.toString(shell));
            writeState(state);
        }
        if (number(state, "trial") != 0) rollback();
        else restoreStable();
    }

    View view() { return active; }
    long attempted() { return number(state, "attempted"); }
    String recovery() { return recovery; }
    boolean trial() { return number(state, "trial") != 0; }

    ResourceManifest verify(byte[] signed) throws IOException, GeneralSecurityException {
        return ResourceManifest.verify(signed, keys);
    }

    Plan plan(ResourceManifest manifest) throws IOException {
        if (manifest.shell != shell || manifest.revision <= attempted()) throw new IOException("资源版本不适用于本机");
        Map<String, String> hashes = new HashMap<>();
        if (active.manifest != null) {
            for (ResourceManifest.Entry file : active.manifest.files) hashes.put(file.path, file.sha);
        }
        List<ResourceManifest.Entry> missing = new ArrayList<>();
        Set<String> wanted = new HashSet<>();
        long total = 0;
        long resumed = 0;
        int changed = 0;
        for (ResourceManifest.Entry file : manifest.files) {
            boolean bundled = matchesBundled(file);
            if (active.manifest == null ? !bundled : !file.sha.equals(hashes.remove(file.path))) changed++;
            if (!bundled && !matches(object(file), file)) {
                if (matches(part(file), file)) {
                    move(part(file), object(file));
                    continue;
                }
                if (part(file).length() >= file.size) Files.deleteIfExists(part(file).toPath());
                if (wanted.add(part(file).getName())) {
                    missing.add(file);
                    total += file.size;
                    resumed += part(file).length();
                }
            }
        }
        pruneTemporary(wanted);
        return new Plan(manifest, missing, total, resumed, changed + hashes.size());
    }

    void prepare(Plan plan, Download download, Progress progress, BooleanSupplier activeTask) throws IOException {
        long completed = plan.resumed;
        long transferred = 0;
        long start = System.nanoTime();
        long lastReport = 0;
        progress.update(completed, plan.total, 0);
        for (ResourceManifest.Entry entry : plan.missing) {
            File partial = part(entry);
            long offset = partial.length();
            if (!activeTask.getAsBoolean()) throw new IOException("下载已中断");
            HttpURLConnection connection = download.open(entry, offset);
            try {
                if (connection.getResponseCode() == 200) {
                    completed -= offset;
                    offset = 0;
                } else if (!("bytes " + offset + "-" + (entry.size - 1) + "/" + entry.size)
                        .equals(connection.getHeaderField("Content-Range"))) {
                    throw new IOException("服务器返回的续传范围无效");
                }
                long expected = entry.size - offset;
                long length = connection.getContentLengthLong();
                if (length >= 0 && length != expected) throw new IOException("资源传输长度与签名清单不一致");
                try (InputStream input = new BufferedInputStream(connection.getInputStream());
                     FileOutputStream output = new FileOutputStream(partial, offset > 0)) {
                    byte[] buffer = new byte[32768];
                    long written = 0;
                    int count;
                    while ((count = input.read(buffer)) != -1) {
                        long elapsed = System.nanoTime() - start;
                        if (!activeTask.getAsBoolean() || elapsed > TimeUnit.MINUTES.toNanos(10)) throw new IOException("下载已中断");
                        if (written + count > expected) throw new IOException("资源文件超过签名清单大小");
                        output.write(buffer, 0, count);
                        written += count;
                        transferred += count;
                        completed += count;
                        long milliseconds = Math.max(1, TimeUnit.NANOSECONDS.toMillis(elapsed));
                        if (milliseconds - lastReport >= 220) {
                            progress.update(completed, plan.total, 1000 * transferred / milliseconds);
                            lastReport = milliseconds;
                        }
                    }
                    if (written != expected) throw new IOException("连接中断，可继续下载");
                    output.getFD().sync();
                }
            } finally {
                connection.disconnect();
            }
            if (!matches(partial, entry)) {
                Files.deleteIfExists(partial.toPath());
                throw new IOException("资源文件 SHA-256 校验失败");
            }
            move(partial, object(entry));
        }
        progress.update(plan.total, plan.total, 0);
        makeView(plan.manifest);
        write(manifestFile(plan.manifest.revision), plan.manifest.signed);
    }

    void backup(String snapshot) throws IOException {
        byte[] bytes = snapshot.getBytes(StandardCharsets.UTF_8);
        if (bytes.length > MAX_SNAPSHOT) throw new IOException("存档备份超过限制");
        write(new File(root, "pre-update.json"), bytes);
    }

    void startTrial(ResourceManifest manifest, String snapshot) throws IOException {
        if (trial() || manifest.shell != shell || manifest.revision <= attempted()) throw new IOException("资源更新状态已改变");
        View candidate = makeView(manifest);
        backup(snapshot);
        Properties next = copyState();
        next.setProperty("attempted", Long.toString(manifest.revision));
        next.setProperty("stable", Long.toString(active.revision));
        next.setProperty("trial", Long.toString(manifest.revision));
        writeState(next);
        recovery = snapshot;
        active = candidate;
    }

    void confirm(long revision) throws IOException {
        if (!trial() || active.revision != revision) return;
        Properties next = copyState();
        next.setProperty("fallback", state.getProperty("stable", "0"));
        next.setProperty("stable", Long.toString(revision));
        next.remove("trial");
        writeState(next);
        recovery = null;
        pruneObjects();
    }

    void rollback() throws IOException {
        if (!trial()) return;
        File snapshot = new File(root, "pre-update.json");
        try (InputStream input = new FileInputStream(snapshot)) {
            recovery = new String(readLimit(input, MAX_SNAPSHOT), StandardCharsets.UTF_8);
        } catch (IOException error) {
            recovery = null;
        }
        Properties next = copyState();
        next.remove("trial");
        next.setProperty("restore", "true");
        writeState(next);
        restoreStable();
    }

    String storageToRestore() throws IOException {
        if (recovery != null) return recovery;
        if (!"true".equals(state.getProperty("restore"))) return null;
        try (InputStream input = new FileInputStream(new File(root, "pre-update.json"))) {
            return new String(readLimit(input, MAX_SNAPSHOT), StandardCharsets.UTF_8);
        }
    }

    void acknowledgeStorage() throws IOException {
        if (!trial() && "true".equals(state.getProperty("restore"))) {
            Properties next = copyState();
            next.remove("restore");
            writeState(next);
            recovery = null;
        }
    }

    private void restoreStable() {
        active = readView(number(state, "stable"));
        if (active == BUNDLED) active = readView(number(state, "fallback"));
    }

    private View readView(long revision) {
        if (revision == 0) return BUNDLED;
        try (InputStream input = new FileInputStream(manifestFile(revision))) {
            ResourceManifest manifest = verify(readLimit(input, ResourceManifest.MAX_MANIFEST));
            return manifest.shell == shell && manifest.revision == revision ? makeView(manifest) : BUNDLED;
        } catch (IOException | GeneralSecurityException error) {
            return BUNDLED;
        }
    }

    private View makeView(ResourceManifest manifest) throws IOException {
        Map<String, File> external = new HashMap<>();
        Set<String> embedded = new HashSet<>();
        for (ResourceManifest.Entry file : manifest.files) {
            if (matchesBundled(file)) embedded.add(file.path);
            else if (matches(object(file), file)) external.put(file.path, object(file));
            else throw new IOException("资源文件缺失或已损坏");
        }
        return new View(manifest, external, embedded);
    }

    private File object(ResourceManifest.Entry file) { return new File(objects, file.sha); }
    private File part(ResourceManifest.Entry file) { return new File(temporary, file.sha + ".part"); }
    private File manifestFile(long revision) { return new File(root, "manifest-" + revision + ".txt"); }

    private boolean matchesBundled(ResourceManifest.Entry entry) throws IOException {
        if (!bundledHashes.containsKey(entry.path)) {
            try (InputStream input = assets.open(entry.path)) {
                bundledHashes.put(entry.path, digest(input, ResourceManifest.MAX_FILE));
            } catch (FileNotFoundException error) {
                bundledHashes.put(entry.path, "");
            }
        }
        return entry.sha.equals(bundledHashes.get(entry.path));
    }

    private static boolean matches(File file, ResourceManifest.Entry entry) throws IOException {
        if (!file.isFile() || file.length() != entry.size) return false;
        try (InputStream input = new FileInputStream(file)) {
            return entry.sha.equals(digest(input, entry.size));
        }
    }

    private void pruneTemporary(Set<String> wanted) throws IOException {
        File[] list = temporary.listFiles();
        if (list == null) return;
        for (File file : list) if (!wanted.contains(file.getName())) Files.deleteIfExists(file.toPath());
    }

    private void pruneObjects() {
        Set<String> keep = new HashSet<>();
        for (View view : new View[]{active, readView(number(state, "fallback"))}) {
            for (File file : view.files.values()) keep.add(file.getName());
        }
        File[] list = objects.listFiles();
        if (list != null) for (File file : list) if (!keep.contains(file.getName())) file.delete();
        list = root.listFiles((dir, name) -> name.matches("manifest-[0-9]+\\.txt"));
        if (list != null) for (File file : list) {
            if (!file.equals(manifestFile(number(state, "stable"))) && !file.equals(manifestFile(number(state, "fallback")))) {
                file.delete();
            }
        }
    }

    private Properties readState() {
        Properties properties = new Properties();
        try (InputStream input = new FileInputStream(new File(root, "state.properties"))) {
            properties.load(input);
        } catch (IOException | IllegalArgumentException error) {
            properties.clear();
        }
        return properties;
    }

    private Properties copyState() {
        Properties next = new Properties();
        next.putAll(state);
        return next;
    }

    private void writeState(Properties next) throws IOException {
        ByteArrayOutputStream bytes = new ByteArrayOutputStream();
        next.store(bytes, null);
        write(new File(root, "state.properties"), bytes.toByteArray());
        state = next;
    }

    private static long number(Properties props, String key) {
        try {
            return Math.max(0L, Long.parseLong(props.getProperty(key, "0")));
        } catch (NumberFormatException error) {
            return 0;
        }
    }

    static byte[] readLimit(InputStream input, int limit) throws IOException {
        ByteArrayOutputStream output = new ByteArrayOutputStream();
        byte[] buffer = new byte[4096];
        int count;
        while ((count = input.read(buffer)) != -1) {
            if (output.size() + count > limit) throw new IOException("更新数据超出大小限制");
            output.write(buffer, 0, count);
        }
        return output.toByteArray();
    }

    static String digest(InputStream input, long limit) throws IOException {
        try {
            MessageDigest sha256 = MessageDigest.getInstance("SHA-256");
            byte[] buffer = new byte[16384];
            int count;
            long read = 0;
            while ((count = input.read(buffer)) != -1) {
                if ((read += count) > limit) throw new IOException("资源文件超过签名清单大小");
                sha256.update(buffer, 0, count);
            }
            StringBuilder hex = new StringBuilder(64);
            for (byte value : sha256.digest()) {
                hex.append(Character.forDigit((value >>> 4) & 15, 16));
                hex.append(Character.forDigit(value & 15, 16));
            }
            return hex.toString();
        } catch (NoSuchAlgorithmException error) {
            throw new IllegalStateException(error);
        }
    }

    private static void mkdir(File directory) throws IOException {
        if (!directory.isDirectory() && !directory.mkdirs()) throw new IOException("无法创建资源更新目录");
    }

    private static void write(File file, byte[] data) throws IOException {
        File temp = new File(file.getParentFile(), file.getName() + ".tmp");
        try (FileOutputStream output = new FileOutputStream(temp)) {
            output.write(data);
            output.getFD().sync();
        }
        move(temp, file);
    }

    private static void move(File from, File to) throws IOException {
        Files.move(from.toPath(), to.toPath(), StandardCopyOption.ATOMIC_MOVE, StandardCopyOption.REPLACE_EXISTING);
    }
}
