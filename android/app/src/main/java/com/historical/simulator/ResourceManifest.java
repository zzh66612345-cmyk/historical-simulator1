package com.historical.simulator;

import java.io.IOException;
import java.nio.charset.StandardCharsets;
import java.security.GeneralSecurityException;
import java.security.PublicKey;
import java.security.Signature;
import java.util.ArrayList;
import java.util.Arrays;
import java.util.Base64;
import java.util.Collections;
import java.util.HashSet;
import java.util.List;
import java.util.Set;
import java.util.regex.Pattern;

final class ResourceManifest {
    static final int MAX_MANIFEST = 256 * 1024;
    static final long MAX_FILE = 16L * 1024 * 1024;
    static final long MAX_TOTAL = 64L * 1024 * 1024;
    private static final String HEADER = "HISTSIM-RESOURCES-1";
    private static final Pattern SHA = Pattern.compile("[0-9a-f]{64}");
    private static final Pattern PATH = Pattern.compile("(?:[A-Za-z0-9_-]+/)*[A-Za-z0-9_-][A-Za-z0-9_.-]*\\.(?:html|js|css|webp|png|svg|woff2?|json|webmanifest|txt)");

    static final class Entry {
        final String path;
        final long size;
        final String sha;

        Entry(String path, long size, String sha) {
            this.path = path;
            this.size = size;
            this.sha = sha;
        }
    }

    final int shell;
    final long revision;
    final String commit;
    final String notes;
    final List<Entry> files;
    final byte[] signed;

    private ResourceManifest(int shell, long revision, String commit, String notes, List<Entry> files, byte[] signed) {
        this.shell = shell;
        this.revision = revision;
        this.commit = commit;
        this.notes = notes;
        this.files = Collections.unmodifiableList(files);
        this.signed = signed.clone();
    }

    static ResourceManifest verify(byte[] data, List<PublicKey> trusted) throws IOException, GeneralSecurityException {
        if (data.length == 0 || data.length > MAX_MANIFEST) throw new IOException("更新清单大小无效");
        String envelope = new String(data, StandardCharsets.UTF_8);
        if (!Arrays.equals(data, envelope.getBytes(StandardCharsets.UTF_8)) || !envelope.endsWith("\n")) {
            throw new IOException("更新清单编码无效");
        }
        int footer = envelope.lastIndexOf('\n', envelope.length() - 2) + 1;
        String line = envelope.substring(footer, envelope.length() - 1);
        if (!line.startsWith("SIGNATURE\t")) throw new IOException("更新清单缺少签名");
        byte[] payload = envelope.substring(0, footer).getBytes(StandardCharsets.UTF_8);
        try {
            byte[] signature = Base64.getDecoder().decode(line.substring("SIGNATURE\t".length()));
            boolean authentic = false;
            for (PublicKey key : trusted) {
                Signature verifier = Signature.getInstance(signatureAlgorithm(key.getAlgorithm()));
                verifier.initVerify(key);
                verifier.update(payload);
                if (verifier.verify(signature)) {
                    authentic = true;
                    break;
                }
            }
            if (!authentic) throw new GeneralSecurityException("更新清单签名与应用证书不匹配");

            String[] fields = new String(payload, StandardCharsets.UTF_8).split("\n");
            if (fields.length < 6 || fields.length > 1029 || !HEADER.equals(fields[0])) throw new IOException("更新清单结构无效");
            int shell = Integer.parseInt(fields[1]);
            long revision = Long.parseLong(fields[2]);
            String commit = fields[3];
            String notes = new String(Base64.getDecoder().decode(fields[4]), StandardCharsets.UTF_8);
            if (shell <= 0 || revision <= 0 || !commit.matches("[0-9a-f]{40}") || notes.length() > 6000) {
                throw new IOException("更新清单版本无效");
            }

            List<Entry> entries = new ArrayList<>();
            Set<String> paths = new HashSet<>();
            long total = 0;
            for (int i = 5; i < fields.length; i++) {
                String[] file = fields[i].split("\t", -1);
                if (file.length != 3 || file[0].length() > 160 || !PATH.matcher(file[0]).matches()
                        || !SHA.matcher(file[2]).matches() || !paths.add(file[0])) throw new IOException("更新清单文件无效");
                long size = Long.parseLong(file[1]);
                if (size <= 0 || size > MAX_FILE || (total += size) > MAX_TOTAL) throw new IOException("更新资源超出限制");
                entries.add(new Entry(file[0], size, file[2]));
            }
            if (!paths.containsAll(Arrays.asList("index.html", "resource-update.js", "save-system.js", "interface.js"))) {
                throw new IOException("缺少必要的启动资源");
            }
            return new ResourceManifest(shell, revision, commit, notes, entries, data);
        } catch (IllegalArgumentException error) {
            throw new IOException("更新清单参数无效", error);
        }
    }

    static String signatureAlgorithm(String key) throws GeneralSecurityException {
        if ("RSA".equals(key)) return "SHA256withRSA";
        if ("EC".equals(key)) return "SHA256withECDSA";
        throw new GeneralSecurityException("不支持应用证书的签名算法");
    }
}
