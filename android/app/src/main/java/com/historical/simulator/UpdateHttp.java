package com.historical.simulator;

import java.io.IOException;
import java.net.HttpURLConnection;
import java.net.URI;
import java.util.function.Predicate;

final class UpdateHttp {
    static final class Missing extends IOException {
        Missing() { super("没有可用的更新清单"); }
    }

    private UpdateHttp() {}

    static HttpURLConnection open(URI uri, long offset, Predicate<URI> allowed) throws IOException {
        for (int redirects = 0; redirects <= 5; redirects++) {
            if (!allowed.test(uri)) throw new IOException("无效的更新地址");
            HttpURLConnection connection = (HttpURLConnection) uri.toURL().openConnection();
            connection.setInstanceFollowRedirects(false);
            connection.setConnectTimeout(12000);
            connection.setReadTimeout(22000);
            connection.setUseCaches(false);
            connection.setRequestProperty("Accept-Encoding", "identity");
            if (offset > 0) connection.setRequestProperty("Range", "bytes=" + offset + "-");
            boolean keep = false;
            try {
                int status = connection.getResponseCode();
                if (status == 200 || status == 206 && offset > 0) {
                    String encoding = connection.getHeaderField("Content-Encoding");
                    if (encoding != null && !"identity".equalsIgnoreCase(encoding)) throw new IOException("更新响应编码无效");
                    keep = true;
                    return connection;
                }
                if (status == 404) throw new Missing();
                if (status != 301 && status != 302 && status != 303 && status != 307 && status != 308) {
                    throw new IOException("更新请求失败");
                }
                String location = connection.getHeaderField("Location");
                if (location == null) throw new IOException("无效的更新重定向");
                uri = uri.resolve(location);
            } finally {
                if (!keep) connection.disconnect();
            }
        }
        throw new IOException("更新重定向次数过多");
    }

    static boolean githubRelease(URI uri) {
        String host = uri.getHost();
        return "https".equals(uri.getScheme()) && uri.getUserInfo() == null && uri.getFragment() == null
                && (uri.getPort() == -1 || uri.getPort() == 443)
                && ("github.com".equals(host) || "release-assets.githubusercontent.com".equals(host)
                || "objects.githubusercontent.com".equals(host) || "github-releases.githubusercontent.com".equals(host));
    }
}
