import java.io.File;
import java.nio.charset.StandardCharsets;
import java.nio.file.Files;
import java.nio.file.Path;
import java.nio.file.StandardOpenOption;
import java.security.KeyStore;
import java.security.PrivateKey;
import java.security.Signature;
import java.util.Base64;

class SignResourceUpdate {
    public static void main(String[] args) throws Exception {
        if (args.length != 2) throw new IllegalArgumentException("Expected unsigned payload and signed output paths");
        char[] storePassword = required("KEYSTORE_PASSWORD").toCharArray();
        String keyPassword = System.getenv("KEY_PASSWORD");
        String alias = required("KEY_ALIAS");
        KeyStore store = KeyStore.getInstance(new File(required("KEYSTORE_PATH")), storePassword);
        PrivateKey key = (PrivateKey) store.getKey(alias,
                keyPassword == null || keyPassword.isEmpty() ? storePassword : keyPassword.toCharArray());
        String algorithm;
        switch (key.getAlgorithm()) {
            case "RSA": algorithm = "SHA256withRSA"; break;
            case "EC": algorithm = "SHA256withECDSA"; break;
            default: throw new IllegalArgumentException("Unsupported signing certificate");
        }
        byte[] payload = Files.readAllBytes(Path.of(args[0]));
        Signature signer = Signature.getInstance(algorithm);
        signer.initSign(key);
        signer.update(payload);
        String signature = "SIGNATURE\t" + Base64.getEncoder().encodeToString(signer.sign()) + "\n";
        Files.write(Path.of(args[1]), payload);
        Files.writeString(Path.of(args[1]), signature, StandardCharsets.UTF_8, StandardOpenOption.APPEND);
    }

    private static String required(String name) {
        String value = System.getenv(name);
        if (value == null || value.isEmpty()) throw new IllegalArgumentException("Missing signing configuration: " + name);
        return value;
    }
}
