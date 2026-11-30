import java.nio.file.Files;
import java.nio.file.Path;
import java.security.KeyStore;
import java.security.MessageDigest;
import java.security.PrivateKey;
import java.util.HexFormat;

class ReleaseSigningCheck {
    public static void main(String[] args) throws Exception {
        String alias = System.getenv("KEY_ALIAS");
        char[] storePassword = System.getenv("KEYSTORE_PASSWORD").toCharArray();
        char[] keyPassword = System.getenv("KEY_PASSWORD").toCharArray();
        KeyStore store = KeyStore.getInstance("PKCS12");
        try (var input = Files.newInputStream(Path.of(System.getenv("KEYSTORE_PATH")))) {
            store.load(input, storePassword);
        }
        var certificate = store.getCertificate(alias);
        if (certificate == null || !store.isKeyEntry(alias)) {
            throw new IllegalStateException("Release signing alias does not identify a private key");
        }
        String fingerprint = HexFormat.of().formatHex(MessageDigest.getInstance("SHA-256")
                .digest(certificate.getEncoded()));
        if (!fingerprint.equalsIgnoreCase(args[0])) {
            throw new IllegalStateException("Release certificate differs from the published V1.9 certificate");
        }
        if (canOpen(store, alias, keyPassword)) return;
        if (canOpen(store, alias, storePassword)) System.exit(42);
        throw new IllegalStateException("Release signing key password could not unlock the existing key");
    }

    private static boolean canOpen(KeyStore store, String alias, char[] password) {
        try {
            return store.getKey(alias, password) instanceof PrivateKey;
        } catch (Exception exception) {
            return false;
        }
    }
}
