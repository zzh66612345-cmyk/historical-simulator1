package com.historical.simulator;

import com.sun.net.httpserver.HttpServer;

import java.io.ByteArrayInputStream;
import java.io.FileNotFoundException;
import java.io.IOException;
import java.net.InetSocketAddress;
import java.net.URI;
import java.nio.charset.StandardCharsets;
import java.nio.file.Files;
import java.nio.file.Path;
import java.security.KeyPair;
import java.security.KeyPairGenerator;
import java.security.Signature;
import java.util.Base64;
import java.util.Collections;
import java.util.LinkedHashMap;
import java.util.Map;
import java.util.concurrent.atomic.AtomicInteger;

public final class ResourceStoreCheck {
    public static void main(String[] args) throws Exception {
        KeyPair pair = KeyPairGenerator.getInstance("RSA").generateKeyPair();
        Map<String, byte[]> bundled = new LinkedHashMap<>();
        for (String file : new String[]{"index.html", "interface.js", "resource-update.js", "save-system.js"}) {
            bundled.put(file, file.getBytes(StandardCharsets.UTF_8));
        }
        byte[] target = new byte[32005];
        new java.util.Random(2011).nextBytes(target);
        Map<String, byte[]> update = new LinkedHashMap<>(bundled);
        update.put("index.html", target);
        Path dir = Files.createTempDirectory("resource-store-check");
        ResourceStore store = store(dir, pair, bundled);
        byte[] signed = sign(update, 1, pair);
        ResourceManifest manifest = store.verify(signed);
        byte[] invalid = signed.clone();
        invalid[23] ^= 1;
        expectFailure(() -> store.verify(invalid), "forged manifest");
        Map<String, byte[]> traversal = new LinkedHashMap<>(update);
        traversal.put("../out.js", new byte[]{1});
        expectFailure(() -> store.verify(sign(traversal, 9, pair)), "signed traversal");
        ResourceStore.Plan plan = store.plan(manifest);
        require(plan.total == target.length && plan.changed == 1 && plan.missing.size() == 1, "one changed file");

        AtomicInteger requests = new AtomicInteger();
        AtomicInteger range = new AtomicInteger();
        int cut = target.length / 2;
        HttpServer http = HttpServer.create(new InetSocketAddress("127.0.0.1", 0), 0);
        http.createContext("/", exchange -> {
            int attempt = requests.incrementAndGet();
            if (attempt == 1) {
                exchange.sendResponseHeaders(200, target.length);
                try {
                    exchange.getResponseBody().write(target, 0, cut);
                } finally {
                    exchange.close();
                }
                return;
            }
            String value = exchange.getRequestHeaders().getFirst("Range");
            if (!("bytes=" + cut + "-").equals(value)) {
                exchange.sendResponseHeaders(400, -1);
                exchange.close();
                return;
            }
            range.incrementAndGet();
            exchange.getResponseHeaders().set("Content-Range", "bytes " + cut + "-" + (target.length - 1) + "/" + target.length);
            exchange.sendResponseHeaders(206, target.length - cut);
            try (var body = exchange.getResponseBody()) {
                body.write(target, cut, target.length - cut);
            }
        });
        http.start();
        URI path = URI.create("http://127.0.0.1:" + http.getAddress().getPort() + "/index.html");
        ResourceStore.Download download = (entry, offset) -> UpdateHttp.open(path, offset, path::equals);
        try {
            expectFailure(() -> store.prepare(plan, download, (done, total, speed) -> {}, () -> true), "interrupted connection");
            require(store.view().revision == 0, "partial update must not activate");
            ResourceStore restarted = store(dir, pair, bundled);
            ResourceStore.Plan resumed = restarted.plan(manifest);
            require(resumed.resumed == cut, "partial retained after restart");
            restarted.prepare(resumed, download, (done, total, speed) -> {}, () -> true);
            require(range.get() == 1 && requests.get() == 2, "HTTP 206 resume");
            restarted.backup("save-before");
            restarted.startTrial(manifest, "save-before");
            require(restarted.view().revision == 1 && restarted.trial(), "atomic trial");
            restarted.confirm(1);
            ResourceStore stable = store(dir, pair, bundled);
            require(stable.view().revision == 1 && !stable.trial(), "verified active version starts offline");

            ResourceManifest next = stable.verify(sign(update, 2, pair));
            ResourceStore.Plan reused = stable.plan(next);
            require(reused.missing.isEmpty(), "immutable objects are reused");
            stable.prepare(reused, (entry, offset) -> { throw new AssertionError("Unexpected download"); },
                    (done, total, speed) -> {}, () -> true);
            stable.startTrial(next, "save-not-to-lose");
            ResourceStore recovered = store(dir, pair, bundled);
            require(recovered.view().revision == 1 && "save-not-to-lose".equals(recovered.storageToRestore()), "crash recovery and save restoration");
            recovered.acknowledgeStorage();
            require(recovered.storageToRestore() == null, "recover once");
            expectFailure(() -> recovered.plan(next), "failed revision cannot replay");
            Files.write(recovered.view().files.get("index.html").toPath(), new byte[]{4});
            require(store(dir, pair, bundled).view().revision == 0, "corrupt stable content falls back to APK assets");
        } finally {
            http.stop(0);
            try (var paths = Files.walk(dir)) {
                for (Path file : paths.sorted(Collections.reverseOrder()).toList()) Files.deleteIfExists(file);
            }
        }
        System.out.println("PASS: signatures, incremental download, real HTTP Range resume, atomic activation, rollback, offline startup");
    }

    private static ResourceStore store(Path dir, KeyPair key, Map<String, byte[]> bundled) throws IOException {
        return new ResourceStore(dir.toFile(), 22, Collections.singletonList(key.getPublic()), path -> {
            byte[] bytes = bundled.get(path);
            if (bytes == null) throw new FileNotFoundException(path);
            return new ByteArrayInputStream(bytes);
        });
    }

    private static byte[] sign(Map<String, byte[]> files, int revision, KeyPair key) throws Exception {
        StringBuilder data = new StringBuilder("HISTSIM-RESOURCES-1\n22\n").append(revision)
                .append("\n0000000000000000000000000000000000000000\n5rWL6K+V\n");
        for (var file : files.entrySet()) {
            data.append(file.getKey()).append('\t').append(file.getValue().length).append('\t')
                    .append(ResourceStore.digest(new ByteArrayInputStream(file.getValue()), file.getValue().length)).append('\n');
        }
        Signature signer = Signature.getInstance("SHA256withRSA");
        signer.initSign(key.getPrivate());
        signer.update(data.toString().getBytes(StandardCharsets.UTF_8));
        return data.append("SIGNATURE\t").append(Base64.getEncoder().encodeToString(signer.sign()))
                .append('\n').toString().getBytes(StandardCharsets.UTF_8);
    }

    private interface Action { void run() throws Exception; }

    private static void expectFailure(Action operation, String message) throws Exception {
        try {
            operation.run();
            throw new AssertionError(message);
        } catch (IOException | java.security.GeneralSecurityException expected) {
            // Expected rejection of an invalid update.
        }
    }

    private static void require(boolean test, String message) {
        if (!test) throw new AssertionError(message);
    }
}
