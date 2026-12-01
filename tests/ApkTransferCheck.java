package com.historical.simulator;

import com.sun.net.httpserver.HttpServer;

import java.io.IOException;
import java.net.InetSocketAddress;
import java.net.URI;
import java.nio.file.Files;
import java.nio.file.Path;
import java.security.MessageDigest;
import java.util.Arrays;
import java.util.HexFormat;
import java.util.concurrent.atomic.AtomicInteger;

class ApkTransferCheck {
    public static void main(String[] args) throws Exception {
        byte[] data = new byte[190000];
        new java.util.Random(626).nextBytes(data);
        String hash = HexFormat.of().formatHex(MessageDigest.getInstance("SHA-256").digest(data));
        final int pivot = 70000;
        AtomicInteger ranges = new AtomicInteger();
        HttpServer server = HttpServer.create(new InetSocketAddress("127.0.0.1", 0), 0);
        server.createContext("/apk", request -> {
            try {
                String range = request.getRequestHeaders().getFirst("Range");
                if (range == null && ranges.get() == 0) {
                    request.sendResponseHeaders(200, data.length);
                    request.getResponseBody().write(data, 0, pivot);
                } else if (("bytes=" + pivot + "-").equals(range)) {
                    ranges.incrementAndGet();
                    request.getResponseHeaders().set("Content-Range", "bytes " + pivot + "-" + (data.length - 1) + "/" + data.length);
                    request.sendResponseHeaders(206, data.length - pivot);
                    request.getResponseBody().write(data, pivot, data.length - pivot);
                } else {
                    request.sendResponseHeaders(200, data.length);
                    request.getResponseBody().write(data);
                }
            } finally {
                request.close();
            }
        });
        server.start();
        Path folder = Files.createTempDirectory("apk-transfer-test");
        Path partial = folder.resolve("pending.apk");
        URI uri = URI.create("http://127.0.0.1:" + server.getAddress().getPort() + "/apk");
        try {
            ApkTransfer.fetch(uri, partial.toFile(), data.length, hash, uri::equals, () -> true, ignored -> {});
            if (ranges.get() != 1 || !Arrays.equals(data, Files.readAllBytes(partial))) {
                throw new AssertionError("Failed to resume and verify a truncated APK");
            }
            try {
                ApkTransfer.fetch(uri, partial.toFile(), data.length, "0".repeat(64), uri::equals, () -> true, ignored -> {});
                throw new AssertionError("Invalid SHA-256 was accepted");
            } catch (IOException expected) {
                if (Files.exists(partial)) throw new AssertionError("Unverified APK kept on disk");
            }
        } finally {
            server.stop(0);
            Files.deleteIfExists(partial);
            Files.deleteIfExists(folder);
        }
        System.out.println("PASS: APK HTTP truncation, range resume, complete byte verification and digest failure cleanup");
    }
}
