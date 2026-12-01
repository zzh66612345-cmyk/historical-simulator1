package com.historical.simulator;

import java.io.ByteArrayOutputStream;
import java.io.IOException;
import java.io.InputStream;
import java.io.OutputStream;
import java.net.HttpURLConnection;
import java.net.SocketTimeoutException;
import java.net.URI;
import java.nio.charset.StandardCharsets;
import java.util.concurrent.Executors;
import java.util.concurrent.ScheduledExecutorService;
import java.util.concurrent.ScheduledFuture;
import java.util.concurrent.TimeUnit;
import java.util.concurrent.atomic.AtomicBoolean;

final class CourtModelClient {
    private static final int MAX_BODY_BYTES = 65536;
    private static final int CONNECT_TIMEOUT_MS = 10000;
    private static final int REQUEST_TIMEOUT_MS = 90000;
    private final ScheduledExecutorService worker = Executors.newScheduledThreadPool(2);
    private final AtomicBoolean busy = new AtomicBoolean();

    interface Callback {
        void complete(boolean ok, String text);
    }

    void request(String address, String json, String token, Callback callback) {
        if (address == null || address.length() > 1500 || json == null || json.length() > MAX_BODY_BYTES
                || token == null || token.length() > 4096 || !token.matches("[!-~]*")) {
            callback.complete(false, "模型请求参数无效。");
            return;
        }
        if (!busy.compareAndSet(false, true)) {
            callback.complete(false, "请等待上一条对话完成。");
            return;
        }
        worker.execute(() -> {
            boolean ok = false;
            String result;
            try {
                result = post(address, json, token);
                ok = true;
            } catch (IOException | IllegalArgumentException error) {
                result = "模型请求失败。" + error.getMessage();
            } finally {
                busy.set(false);
            }
            callback.complete(ok, result);
        });
    }

    void close() {
        worker.shutdownNow();
    }

    private String post(String address, String json, String token) throws IOException {
        URI uri = URI.create(address);
        String host = uri.getHost();
        boolean local = "127.0.0.1".equals(host) || "localhost".equalsIgnoreCase(host);
        if (host == null || uri.getRawUserInfo() != null || uri.getRawQuery() != null || uri.getRawFragment() != null
                || !uri.getRawPath().endsWith("/v1/chat/completions")
                || !("https".equals(uri.getScheme()) || local && "http".equals(uri.getScheme()))) {
            throw new IOException("接口须使用 HTTPS。本机服务可使用 HTTP。");
        }
        byte[] payload = json.getBytes(StandardCharsets.UTF_8);
        if (payload.length > MAX_BODY_BYTES) throw new IOException("政务摘要超过大小限制。");

        HttpURLConnection connection = (HttpURLConnection) uri.toURL().openConnection();
        ScheduledFuture<?> deadline = worker.schedule(connection::disconnect, REQUEST_TIMEOUT_MS, TimeUnit.MILLISECONDS);
        try {
            connection.setConnectTimeout(CONNECT_TIMEOUT_MS);
            connection.setReadTimeout(REQUEST_TIMEOUT_MS);
            connection.setInstanceFollowRedirects(false);
            connection.setUseCaches(false);
            connection.setDoOutput(true);
            connection.setRequestMethod("POST");
            connection.setRequestProperty("Content-Type", "application/json");
            if (!token.isEmpty()) connection.setRequestProperty("Authorization", "Bearer " + token);
            connection.setFixedLengthStreamingMode(payload.length);
            try (OutputStream out = connection.getOutputStream()) {
                out.write(payload);
            }
            int status = connection.getResponseCode();
            if (status < 200 || status >= 300) throw new IOException("接口返回 HTTP " + status + "。");
            try (InputStream input = connection.getInputStream();
                    ByteArrayOutputStream result = new ByteArrayOutputStream()) {
                byte[] buffer = new byte[4096];
                for (int count; (count = input.read(buffer)) != -1; ) {
                    if (result.size() + count > MAX_BODY_BYTES) throw new IOException("模型答复超过大小限制。");
                    result.write(buffer, 0, count);
                }
                return result.toString("UTF-8");
            }
        } catch (SocketTimeoutException error) {
            throw new IOException("接口响应超时。");
        } finally {
            deadline.cancel(false);
            connection.disconnect();
        }
    }
}
