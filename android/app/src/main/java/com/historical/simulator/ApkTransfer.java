package com.historical.simulator;

import java.io.File;
import java.io.FileInputStream;
import java.io.FileOutputStream;
import java.io.IOException;
import java.io.InputStream;
import java.net.HttpURLConnection;
import java.net.URI;
import java.security.MessageDigest;
import java.security.NoSuchAlgorithmException;
import java.util.Locale;
import java.util.function.BooleanSupplier;
import java.util.function.LongConsumer;
import java.util.function.Predicate;

final class ApkTransfer {
    private ApkTransfer() {}

    static void fetch(URI origin, File partial, long length, String sha256,
                      Predicate<URI> allowed, BooleanSupplier active, LongConsumer progress)
            throws IOException, NoSuchAlgorithmException {
        if (partial.length() > length || partial.length() == length && !matches(partial, sha256)) {
            clear(partial);
        }
        IOException failure = null;
        for (int attempt = 0; partial.length() < length && attempt < 3 && active.getAsBoolean(); attempt++) {
            try {
                receive(origin, partial, length, allowed, active, progress);
            } catch (IOException error) {
                failure = error;
            }
        }
        if (partial.length() != length) throw new IOException("APK 下载未完成", failure);
        if (!matches(partial, sha256)) {
            clear(partial);
            throw new IOException("APK SHA-256 校验失败");
        }
    }

    private static void receive(URI origin, File partial, long length,
                                Predicate<URI> allowed, BooleanSupplier active, LongConsumer progress)
            throws IOException {
        long offset = partial.length();
        HttpURLConnection connection = UpdateHttp.open(origin, offset, allowed);
        try {
            if (connection.getResponseCode() == HttpURLConnection.HTTP_PARTIAL) {
                String range = connection.getHeaderField("Content-Range");
                if (!("bytes " + offset + "-" + (length - 1) + "/" + length).equals(range)) {
                    clear(partial);
                    throw new IOException("APK 断点响应范围无效");
                }
            } else {
                offset = 0;
            }
            long expected = connection.getContentLengthLong();
            if (expected >= 0 && expected != length - offset) throw new IOException("APK 响应长度与清单不一致");
            try (InputStream input = connection.getInputStream();
                 FileOutputStream output = new FileOutputStream(partial, offset > 0)) {
                byte[] buffer = new byte[32768];
                long count = offset;
                long last = System.nanoTime();
                for (int read; (read = input.read(buffer)) != -1;) {
                    if (!active.getAsBoolean() || read > length - count) throw new IOException("APK 下载范围无效");
                    output.write(buffer, 0, read);
                    count += read;
                    if (count == length || System.nanoTime() - last >= 220_000_000L) {
                        progress.accept(count);
                        last = System.nanoTime();
                    }
                }
                if (count != length) throw new IOException("APK 下载中断");
                output.getFD().sync();
            }
        } finally {
            connection.disconnect();
        }
    }

    private static boolean matches(File file, String expected) throws IOException, NoSuchAlgorithmException {
        MessageDigest digest = MessageDigest.getInstance("SHA-256");
        try (InputStream input = new FileInputStream(file)) {
            byte[] bytes = new byte[32768];
            for (int count; (count = input.read(bytes)) != -1;) digest.update(bytes, 0, count);
        }
        StringBuilder actual = new StringBuilder(64);
        for (byte value : digest.digest()) actual.append(String.format(Locale.ROOT, "%02x", value & 255));
        return expected.equalsIgnoreCase(actual.toString());
    }

    private static void clear(File file) throws IOException {
        if (file.exists() && !file.delete()) throw new IOException("无法清理未通过校验的 APK");
    }
}
