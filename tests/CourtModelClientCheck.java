package com.historical.simulator;

import com.sun.net.httpserver.HttpServer;
import java.io.IOException;
import java.net.InetSocketAddress;
import java.nio.charset.StandardCharsets;
import java.util.concurrent.CompletableFuture;
import java.util.concurrent.TimeUnit;
import java.util.concurrent.atomic.AtomicInteger;

public final class CourtModelClientCheck {
    private record Reply(boolean ok, String body) {}

    public static void main(String[] args) throws IOException {
        HttpServer server = HttpServer.create(new InetSocketAddress("127.0.0.1", 0), 0);
        String endpoint = "/v1/chat/completions";
        String question = "{\"messages\":[{\"content\":\"国库余额\"}]}";
        String response = "{\"choices\":[{\"message\":{\"content\":\"已查阅\"}}]}";
        AtomicInteger redirected = new AtomicInteger();
        server.createContext(endpoint, exchange -> {
            if (!"POST".equals(exchange.getRequestMethod())
                    || !"Bearer test-key".equals(exchange.getRequestHeaders().getFirst("Authorization"))
                    || !question.equals(new String(exchange.getRequestBody().readAllBytes(), StandardCharsets.UTF_8))) {
                exchange.sendResponseHeaders(400, -1);
            } else {
                byte[] bytes = response.getBytes(StandardCharsets.UTF_8);
                exchange.sendResponseHeaders(200, bytes.length);
                exchange.getResponseBody().write(bytes);
            }
            exchange.close();
        });
        server.createContext("/redirect" + endpoint, exchange -> {
            exchange.getResponseHeaders().add("Location", "/unexpected" + endpoint);
            exchange.sendResponseHeaders(307, -1);
            exchange.close();
        });
        server.createContext("/unexpected" + endpoint, exchange -> {
            redirected.incrementAndGet();
            exchange.sendResponseHeaders(204, -1);
            exchange.close();
        });
        server.createContext("/large" + endpoint, exchange -> {
            byte[] bytes = new byte[65537];
            exchange.sendResponseHeaders(200, bytes.length);
            exchange.getResponseBody().write(bytes);
            exchange.close();
        });
        CourtModelClient client = new CourtModelClient();
        server.start();
        try {
            String base = "http://127.0.0.1:" + server.getAddress().getPort();
            require(request(client, base + endpoint, question).equals(new Reply(true, response)), "UTF-8 POST and auth");
            Reply redirect = request(client, base + "/redirect" + endpoint, question);
            require(!redirect.ok && redirect.body.contains("307") && redirected.get() == 0, "redirect blocked");
            Reply large = request(client, base + "/large" + endpoint, question);
            require(!large.ok && large.body.contains("大小限制"), "oversized response blocked");
            Reply http = request(client, "http://example.org" + endpoint, question);
            require(!http.ok && http.body.contains("HTTPS"), "remote cleartext blocked");
            System.out.println("PASS: native model transport against a loopback HTTP fixture");
        } finally {
            client.close();
            server.stop(0);
        }
    }

    private static Reply request(CourtModelClient client, String url, String question) {
        CompletableFuture<Reply> future = new CompletableFuture<>();
        client.request(url, question, "test-key", (ok, body) -> future.complete(new Reply(ok, body)));
        return future.orTimeout(5, TimeUnit.SECONDS).join();
    }

    private static void require(boolean passed, String operation) {
        if (!passed) throw new AssertionError(operation);
    }
}
