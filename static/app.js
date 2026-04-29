"use strict";

const MAX_TEXT_BYTES = 12 * 1024 * 1024;
const MAX_STRING_BYTES = 24 * 1024 * 1024;
const MAX_EVIDENCE = 220;

const FORMAT_GROUPS = [
  {
    title: "Code",
    items: [
      "Python", "JavaScript", "TypeScript", "PHP", "Ruby", "Java", "Kotlin", "Scala",
      "C", "C++", "C#", "Go", "Rust", "Swift", "Objective-C", "Dart", "Lua", "Perl", "R"
    ]
  },
  {
    title: "Web & App",
    items: [
      "HTML", "CSS", "SCSS", "SVG", "Vue", "Svelte", "React/JSX", "SQL", "GraphQL",
      "WASM", "Source Maps", "Android Manifest", "iOS Plist"
    ]
  },
  {
    title: "Config & IaC",
    items: [
      "YAML", "JSON", "TOML", "INI", "ENV", "Dockerfile", "Compose", "Kubernetes",
      "Terraform", "CloudFormation", "Ansible", "Nginx", "Apache", "Caddy", "systemd", "SSH"
    ]
  },
  {
    title: "Dependencies",
    items: [
      "package.json", "lockfiles", "requirements.txt", "pyproject", "Pipfile", "pom.xml",
      "Gradle", "composer.json", "Cargo.toml", "go.mod", "Gemfile", "NuGet", "csproj"
    ]
  },
  {
    title: "Binary & Docs",
    items: [
      "EXE", "DLL", "SYS", "ELF", "Mach-O", "JAR", "APK", "IPA", "ZIP", "7z", "RAR",
      "PDF", "DOCX", "XLSX", "PPTX", "Images", "Certificates", "Private Keys", "Logs"
    ]
  }
];

const TEXT_EXTENSIONS = new Set([
  ".txt", ".log", ".md", ".markdown", ".csv", ".tsv", ".json", ".jsonl", ".yaml", ".yml",
  ".toml", ".ini", ".cfg", ".conf", ".config", ".properties", ".env", ".example", ".xml",
  ".html", ".htm", ".css", ".scss", ".sass", ".less", ".svg", ".vue", ".svelte", ".sql",
  ".graphql", ".gql", ".proto", ".pem", ".key", ".crt", ".cer", ".csr", ".pub", ".asc",
  ".dockerfile", ".tf", ".tfvars", ".hcl", ".nomad", ".service", ".timer", ".socket",
  ".plist", ".gradle", ".lock", ".mod", ".sum", ".csproj", ".fsproj", ".vbproj", ".sln",
  ".props", ".targets", ".nuspec", ".ps1", ".psm1", ".psd1", ".sh", ".bash", ".zsh",
  ".fish", ".bat", ".cmd", ".psql", ".rb", ".php", ".py", ".pyw", ".ipynb", ".js",
  ".mjs", ".cjs", ".jsx", ".ts", ".tsx", ".java", ".kt", ".kts", ".scala", ".cs",
  ".vb", ".go", ".rs", ".c", ".cc", ".cpp", ".cxx", ".h", ".hpp", ".m", ".mm", ".swift",
  ".dart", ".lua", ".pl", ".pm", ".r", ".jl", ".ex", ".exs", ".erl", ".hrl", ".clj",
  ".cljs", ".groovy", ".gvy", ".jenkinsfile"
]);

const BINARY_EXTENSIONS = new Set([
  ".exe", ".dll", ".sys", ".msi", ".so", ".dylib", ".bin", ".dat", ".class", ".dex",
  ".wasm", ".jar", ".war", ".ear", ".apk", ".aab", ".ipa", ".zip", ".7z", ".rar",
  ".tar", ".gz", ".tgz", ".bz2", ".xz", ".pdf", ".doc", ".docx", ".docm", ".xls",
  ".xlsx", ".xlsm", ".ppt", ".pptx", ".pptm", ".png", ".jpg", ".jpeg", ".gif", ".webp",
  ".bmp", ".ico", ".sqlite", ".db", ".p12", ".pfx"
]);

const SPECIAL_FILENAMES = new Map([
  ["dockerfile", "dockerfile"],
  ["containerfile", "dockerfile"],
  ["docker-compose.yml", "compose"],
  ["docker-compose.yaml", "compose"],
  ["compose.yml", "compose"],
  ["compose.yaml", "compose"],
  ["jenkinsfile", "jenkins"],
  [".gitlab-ci.yml", "gitlab-ci"],
  [".github/workflows", "github-actions"],
  ["package.json", "package-json"],
  ["package-lock.json", "package-lock"],
  ["yarn.lock", "yarn-lock"],
  ["pnpm-lock.yaml", "pnpm-lock"],
  ["requirements.txt", "python-requirements"],
  ["pyproject.toml", "pyproject"],
  ["pipfile", "pipfile"],
  ["pipfile.lock", "pipfile-lock"],
  ["poetry.lock", "poetry-lock"],
  ["pom.xml", "maven"],
  ["build.gradle", "gradle"],
  ["build.gradle.kts", "gradle"],
  ["composer.json", "composer"],
  ["composer.lock", "composer-lock"],
  ["cargo.toml", "cargo"],
  ["cargo.lock", "cargo-lock"],
  ["go.mod", "go-mod"],
  ["go.sum", "go-sum"],
  ["gemfile", "gemfile"],
  ["gemfile.lock", "gemfile-lock"],
  ["androidmanifest.xml", "android-manifest"],
  ["info.plist", "ios-plist"],
  ["nginx.conf", "nginx"],
  ["httpd.conf", "apache"],
  ["apache2.conf", "apache"],
  ["caddyfile", "caddy"],
  ["known_hosts", "ssh"],
  ["authorized_keys", "ssh"],
  ["sshd_config", "ssh"]
]);

const LANGUAGE_BY_EXTENSION = {
  ".py": "python", ".pyw": "python", ".ipynb": "python",
  ".js": "javascript", ".mjs": "javascript", ".cjs": "javascript", ".jsx": "javascript",
  ".ts": "typescript", ".tsx": "typescript",
  ".php": "php", ".rb": "ruby", ".java": "java", ".kt": "kotlin", ".kts": "kotlin",
  ".scala": "scala", ".cs": "csharp", ".vb": "vbnet", ".go": "go", ".rs": "rust",
  ".c": "c-cpp", ".cc": "c-cpp", ".cpp": "c-cpp", ".cxx": "c-cpp", ".h": "c-cpp",
  ".hpp": "c-cpp", ".m": "objective-c", ".mm": "objective-c", ".swift": "swift",
  ".dart": "dart", ".lua": "lua", ".pl": "perl", ".pm": "perl", ".r": "r",
  ".sh": "shell", ".bash": "shell", ".zsh": "shell", ".fish": "shell",
  ".ps1": "powershell", ".psm1": "powershell", ".bat": "batch", ".cmd": "batch",
  ".html": "html", ".htm": "html", ".css": "css", ".scss": "css", ".sass": "css",
  ".less": "css", ".svg": "svg", ".vue": "vue", ".svelte": "svelte",
  ".sql": "sql", ".psql": "sql", ".graphql": "graphql", ".gql": "graphql",
  ".json": "json", ".jsonl": "json", ".yaml": "yaml", ".yml": "yaml", ".toml": "toml",
  ".ini": "ini", ".cfg": "config", ".conf": "config", ".properties": "properties",
  ".env": "env", ".xml": "xml", ".tf": "terraform", ".tfvars": "terraform",
  ".hcl": "hcl", ".service": "systemd", ".plist": "plist", ".gradle": "gradle"
};

const MAGIC_TYPES = [
  { label: "PE/Windows Binary", category: "pe", test: bytes => bytes[0] === 0x4d && bytes[1] === 0x5a },
  { label: "ELF/Linux Binary", category: "elf", test: bytes => bytes[0] === 0x7f && bytes[1] === 0x45 && bytes[2] === 0x4c && bytes[3] === 0x46 },
  { label: "Mach-O/macOS Binary", category: "macho", test: bytes => startsWithAny(bytes, [[0xfe, 0xed, 0xfa, 0xce], [0xfe, 0xed, 0xfa, 0xcf], [0xce, 0xfa, 0xed, 0xfe], [0xcf, 0xfa, 0xed, 0xfe]]) },
  { label: "ZIP/OOXML/JAR/APK", category: "zip", test: bytes => startsWith(bytes, [0x50, 0x4b, 0x03, 0x04]) || startsWith(bytes, [0x50, 0x4b, 0x05, 0x06]) },
  { label: "PDF", category: "pdf", test: bytes => startsWith(bytes, [0x25, 0x50, 0x44, 0x46]) },
  { label: "PNG", category: "image", test: bytes => startsWith(bytes, [0x89, 0x50, 0x4e, 0x47]) },
  { label: "JPEG", category: "image", test: bytes => startsWith(bytes, [0xff, 0xd8, 0xff]) },
  { label: "GIF", category: "image", test: bytes => startsWith(bytes, [0x47, 0x49, 0x46, 0x38]) },
  { label: "WebP", category: "image", test: bytes => startsWith(bytes, [0x52, 0x49, 0x46, 0x46]) && bytes[8] === 0x57 && bytes[9] === 0x45 && bytes[10] === 0x42 && bytes[11] === 0x50 },
  { label: "SQLite", category: "database", test: bytes => asciiAt(bytes, 0, 16) === "SQLite format 3\0" },
  { label: "WebAssembly", category: "wasm", test: bytes => startsWith(bytes, [0x00, 0x61, 0x73, 0x6d]) },
  { label: "Java Class", category: "java-class", test: bytes => startsWith(bytes, [0xca, 0xfe, 0xba, 0xbe]) },
  { label: "Android DEX", category: "dex", test: bytes => startsWith(bytes, [0x64, 0x65, 0x78, 0x0a]) },
  { label: "RAR", category: "archive", test: bytes => startsWith(bytes, [0x52, 0x61, 0x72, 0x21]) },
  { label: "7z", category: "archive", test: bytes => startsWith(bytes, [0x37, 0x7a, 0xbc, 0xaf, 0x27, 0x1c]) },
  { label: "Gzip", category: "archive", test: bytes => startsWith(bytes, [0x1f, 0x8b]) }
];

const SEVERITY = {
  critical: { label: "kritisch", weight: 36 },
  high: { label: "hoch", weight: 26 },
  medium: { label: "mittel", weight: 13 },
  low: { label: "niedrig", weight: 5 },
  info: { label: "hinweis", weight: 0 }
};

const REGEX_RULES = [
  rule("secret-aws", "critical", "Secrets", ["text"], /\bAKIA[0-9A-Z]{16}\b/, "AWS Access Key ID gefunden", "Im Dateiinhalt steckt ein AWS-Key-Muster.", "Key sofort deaktivieren/rotieren, IAM-Nutzung pruefen und Secret aus Git-History entfernen.", "Pruefe CloudTrail/IAM auf Missbrauch und setze Least-Privilege-Policies.", 0.96),
  rule("secret-github", "critical", "Secrets", ["text"], /\b(ghp|gho|ghu|ghs|ghr)_[A-Za-z0-9_]{30,}\b/, "GitHub Token gefunden", "Ein GitHub-Token wirkt hartkodiert.", "Token widerrufen, Repository-History bereinigen und Secrets ueber GitHub Actions Secrets oder einen Vault laden.", "Falls der Token in Commits lag, auch Forks und CI-Logs pruefen.", 0.96),
  rule("secret-openai", "critical", "Secrets", ["text"], /\bsk-[A-Za-z0-9]{20,}\b/, "API-Key-Muster gefunden", "Ein API-Schluessel scheint im Klartext enthalten zu sein.", "Key rotieren, Zugriff im Provider-Dashboard pruefen und kuenftig nur ueber Secret Store/ENV laden.", "Nutze getrennte Keys pro Umgebung und kurze Berechtigungen.", 0.9),
  rule("secret-stripe", "critical", "Secrets", ["text"], /\b(sk|rk)_(live|test)_[A-Za-z0-9]{20,}\b/, "Stripe-Key-Muster gefunden", "Ein Stripe Secret/Restricted Key liegt im Dateiinhalt.", "Key im Stripe-Dashboard rotieren, Webhooks/Logs pruefen und Key aus Quellcode entfernen.", "Live-Keys nie in Client-Code oder Repos ablegen.", 0.96),
  rule("secret-google", "high", "Secrets", ["text"], /\bAIza[0-9A-Za-z_-]{35}\b/, "Google API-Key gefunden", "Ein Google API-Key-Muster wurde erkannt.", "Key im Google Cloud Console einschranken, rotieren und aus dem Code entfernen.", "HTTP-Referrer, App-Signaturen oder IP-Einschraenkungen setzen.", 0.9),
  rule("secret-slack", "critical", "Secrets", ["text"], /\bxox[baprs]-[A-Za-z0-9-]{20,}\b/, "Slack Token gefunden", "Ein Slack Token wirkt eingebettet.", "Token widerrufen, App-Berechtigungen pruefen und Secret-Scanning im Repo aktivieren.", "Slack Audit Logs auf untypische Aktionen pruefen.", 0.96),
  rule("secret-discord", "high", "Secrets", ["text"], /\b(mfa\.[A-Za-z0-9_-]{20,}|[A-Za-z0-9_-]{23,28}\.[A-Za-z0-9_-]{6,7}\.[A-Za-z0-9_-]{27,})\b/, "Discord-Token-Muster", "Der Inhalt enthaelt ein Discord-Token-aehnliches Muster.", "Token rotieren und Bot/Account-Aktivitaet pruefen.", "False Positives sind moeglich; bei Treffer trotzdem vorsichtig behandeln.", 0.72),
  rule("secret-jwt", "medium", "Secrets", ["text"], /\beyJ[A-Za-z0-9_-]{10,}\.[A-Za-z0-9_-]{10,}\.[A-Za-z0-9_-]{10,}\b/, "JWT im Klartext", "Ein JSON Web Token liegt im Dateiinhalt.", "Token nicht persistieren, kurze Ablaufzeiten setzen und Logs/Client-Bundles bereinigen.", "Pruefe, ob der Token noch gueltig ist und welche Claims er enthaelt.", 0.86),
  rule("secret-private-key", "critical", "Secrets", ["text"], /-----BEGIN (RSA |EC |DSA |OPENSSH |PGP )?PRIVATE KEY-----/, "Private Key gefunden", "Die Datei enthaelt offenbar einen privaten Schluessel.", "Schluessel als kompromittiert behandeln, ersetzen, Deployments aktualisieren und Repo-History bereinigen.", "Auch wenn der Key passwortgeschuetzt ist, sollte er nicht im Repo liegen.", 0.99),
  rule("secret-db-url", "high", "Secrets", ["text"], /\b(postgres|postgresql|mysql|mariadb|mongodb|redis):\/\/[^:\s/]+:[^@\s/]+@/i, "Datenbank-URL mit Passwort", "Eine Connection-URL enthaelt Benutzername und Passwort.", "Passwort rotieren und Connection-String aus ENV/Secret Manager laden.", "Logging so konfigurieren, dass Connection-Strings maskiert werden.", 0.92),
  rule("secret-basic-url", "high", "Secrets", ["text"], /https?:\/\/[^\/\s:@]+:[^\/\s:@]+@/i, "Credentials in URL", "Eine URL enthaelt Benutzername und Passwort.", "Credentials aus URLs entfernen und sichere Auth-Mechanismen verwenden.", "Solche URLs landen leicht in Logs, Browser-History und Proxies.", 0.9),
  rule("secret-generic", "high", "Secrets", ["text"], /\b(api[_-]?key|secret|token|password|passwd|pwd|client[_-]?secret|private[_-]?key)\b\s*[:=]\s*["']?[^"'\s]{8,}/i, "Moegliches hartkodiertes Geheimnis", "Name und Wert sehen nach einem Secret im Klartext aus.", "Wert rotieren und ueber ENV, GitHub Secrets, Vault oder Cloud Secret Manager laden.", "Fuege Secret-Scanning in CI ein, damit neue Treffer blockiert werden.", 0.78),

  rule("python-eval", "high", "Python", ["python"], /\beval\s*\(/, "Python eval()", "eval fuehrt Strings als Code aus.", "Durch Parser, Whitelist oder feste Operationen ersetzen.", "Besonders riskant, wenn Nutzereingaben oder Dateien beteiligt sind.", 0.94),
  rule("python-exec", "high", "Python", ["python"], /\bexec\s*\(/, "Python exec()", "exec fuehrt dynamisch Python-Code aus.", "Dynamische Ausfuehrung entfernen oder strikt isolieren.", "Auditieren, ob der Codepfad mit Uploads, Requests oder Configs verbunden ist.", 0.94),
  rule("python-pickle", "high", "Python", ["python"], /\bpickle\.(load|loads)\s*\(/, "Unsichere Deserialisierung mit pickle", "Pickle kann beim Laden fremder Daten Code ausfuehren.", "JSON/msgpack nutzen oder Daten signieren und Quelle strikt begrenzen.", "Auch Cache-Dateien und Queue-Nachrichten zaehlen als Eingaben.", 0.95),
  rule("python-yaml-load", "high", "Python", ["python"], /\byaml\.load\s*\((?![^)]*Loader\s*=\s*yaml\.SafeLoader)/, "Unsicheres yaml.load", "yaml.load kann gefaehrliche Objekte erzeugen.", "yaml.safe_load oder SafeLoader verwenden.", "Abhaengig von PyYAML-Version und Loader kann das kritisch sein.", 0.9),
  rule("python-shell-true", "high", "Python", ["python"], /subprocess\.[a-zA-Z_]+\s*\([^)]*shell\s*=\s*True/s, "subprocess mit shell=True", "shell=True erhoeht Command-Injection-Risiko.", "Argumentlisten ohne Shell nutzen und Eingaben validieren.", "Wenn Shell zwingend ist, harte Whitelists und Quoting-Tests einfuehren.", 0.92),
  rule("python-os-system", "high", "Python", ["python"], /\bos\.system\s*\(/, "os.system()", "Shell-Befehle per os.system sind injektionsanfaellig.", "subprocess.run mit Argumentliste und shell=False verwenden.", "Kommandos niemals per String-Verkettung aus Nutzerdaten bauen.", 0.9),
  rule("python-requests-verify", "high", "Python", ["python"], /requests\.[a-z]+\s*\([^)]*verify\s*=\s*False/s, "TLS-Pruefung deaktiviert", "verify=False erlaubt Man-in-the-Middle-Angriffe.", "Zertifikatspruefung aktiv lassen und CA-Probleme korrekt beheben.", "Solche Flags wandern oft aus Tests in Produktion.", 0.94),
  rule("python-debug", "medium", "Python", ["python"], /app\.run\s*\([^)]*debug\s*=\s*True/s, "Flask Debugger aktiv", "Der Debugger darf nicht in Produktion laufen.", "debug=False setzen und Umgebungsprofile trennen.", "Produktionsstart ueber WSGI/ASGI-Server statt Flask-Debugserver.", 0.9),
  rule("python-md5-sha1", "medium", "Python", ["python"], /\bhashlib\.(md5|sha1)\s*\(/, "Schwacher Hash", "MD5/SHA1 sind fuer Sicherheit ungeeignet.", "SHA-256 fuer Integritaet, Argon2/bcrypt/scrypt fuer Passwoerter nutzen.", "Pruefe, ob der Hash nur fuer nicht-sicherheitskritische Checks genutzt wird.", 0.82),
  rule("python-random-token", "medium", "Python", ["python"], /\brandom\.(random|randint|choice|choices|randrange)\s*\(/, "Nicht-kryptografischer Zufall", "random ist fuer Tokens/Passwoerter nicht sicher.", "secrets-Modul oder os.urandom verwenden.", "Falls nur UI/Simulation: als Hinweis dokumentieren.", 0.68),

  rule("js-eval", "high", "JavaScript", ["javascript", "typescript", "vue", "svelte"], /\beval\s*\(/, "JavaScript eval()", "eval kann Daten als Code ausfuehren.", "Daten parsen statt Code ausfuehren; CSP ohne unsafe-eval erzwingen.", "Bei Bundlern auch generierte Artefakte pruefen.", 0.94),
  rule("js-new-function", "high", "JavaScript", ["javascript", "typescript"], /\bnew\s+Function\s*\(/, "new Function()", "Strings werden zu ausfuehrbarem Code.", "Dynamische Codeerzeugung entfernen oder stark isolieren.", "CSP kann solche Stellen sichtbar blockieren.", 0.9),
  rule("js-innerhtml", "medium", "JavaScript", ["javascript", "typescript", "html", "vue", "svelte"], /\binnerHTML\s*=/, "Direktes innerHTML", "Unbereinigtes HTML kann XSS erzeugen.", "textContent nutzen oder HTML mit DOMPurify/vertrauenswuerdigem Sanitizer bereinigen.", "Besonders kritisch, wenn Werte aus URL, API oder Uploads stammen.", 0.78),
  rule("js-dangerously", "high", "React", ["javascript", "typescript"], /dangerouslySetInnerHTML\s*=/, "dangerouslySetInnerHTML", "React-Schutz wird bewusst umgangen.", "Nur sanitisiertes HTML erlauben und Quelle dokumentieren.", "Fuege Tests mit XSS-Payloads hinzu.", 0.86),
  rule("js-child-exec", "high", "Node.js", ["javascript", "typescript"], /child_process\.(exec|execSync)\s*\(/, "Node child_process.exec", "exec startet eine Shell und ist injektionsanfaellig.", "execFile/spawn mit Argumentliste und Whitelists verwenden.", "Kommandos nie aus Request-Parametern zusammensetzen.", 0.92),
  rule("js-reject-unauthorized", "high", "Node.js", ["javascript", "typescript", "json"], /rejectUnauthorized\s*:\s*false/, "TLS-Pruefung deaktiviert", "Node akzeptiert dann unsichere Zertifikate.", "Zertifikatskette korrekt konfigurieren und Flag entfernen.", "Auch Umgebungsvariable NODE_TLS_REJECT_UNAUTHORIZED pruefen.", 0.9),
  rule("js-math-random", "medium", "JavaScript", ["javascript", "typescript"], /Math\.random\s*\(/, "Math.random fuer Security ungeeignet", "Math.random ist nicht kryptografisch sicher.", "crypto.getRandomValues oder Web Crypto API verwenden.", "Wenn nur Animation/Spielmechanik: als unkritisch markieren.", 0.62),
  rule("js-prototype-pollution", "medium", "JavaScript", ["javascript", "typescript"], /\b(__proto__|constructor\.prototype)\b/, "Prototype-Pollution-nahe Nutzung", "Direkte Arbeit mit Prototype-Schluesseln kann Objektmanipulation ermoeglichen.", "Eingabeschluessel blockieren und sichere Merge-Funktionen nutzen.", "Pruefe besonders Deep-Merge, Query-Parser und JSON-Importe.", 0.7),

  rule("php-eval", "high", "PHP", ["php"], /\beval\s*\(/, "PHP eval()", "eval fuehrt dynamischen PHP-Code aus.", "eval entfernen und Daten strukturiert verarbeiten.", "Viele Webshells und RCE-Ketten nutzen diesen Pfad.", 0.94),
  rule("php-shell", "high", "PHP", ["php"], /\b(shell_exec|exec|system|passthru|popen|proc_open)\s*\(/, "PHP Shell-Aufruf", "Shell-Aufrufe koennen Command Injection ermoeglichen.", "Feste Kommandos, Whitelists und escapeshellarg nur als Zusatzschutz nutzen.", "Pruefe jeden Parameter, der aus Request/DB/Datei kommt.", 0.9),
  rule("php-unserialize", "high", "PHP", ["php"], /\bunserialize\s*\(/, "PHP unserialize()", "unserialize kann Object Injection ausloesen.", "JSON verwenden oder allowed_classes strikt setzen.", "Autoloaded Klassen und Magic Methods auditieren.", 0.92),
  rule("php-sql-old", "medium", "PHP", ["php"], /\bmysql_query\s*\(/, "Veraltete MySQL-API", "mysql_query ist veraltet und oft SQL-Injection-anfaellig.", "PDO/mysqli mit Prepared Statements nutzen.", "Auch Error-Ausgaben und Charset-Konfiguration pruefen.", 0.86),
  rule("php-include-request", "high", "PHP", ["php"], /\b(include|require)(_once)?\s*\([^)]*\$_(GET|POST|REQUEST|COOKIE)/, "Dynamischer Include aus Request", "Request-gesteuerte Includes koennen LFI/RFI verursachen.", "Nur serverseitige Whitelists und feste Pfade erlauben.", "allow_url_include deaktiviert lassen.", 0.94),

  rule("java-runtime-exec", "high", "Java", ["java", "kotlin", "scala"], /Runtime\.getRuntime\(\)\.exec\s*\(/, "Runtime.exec()", "Runtime.exec kann Command Injection ermoeglichen.", "ProcessBuilder mit fester Argumentliste und Validierung nutzen.", "Shell-Metazeichen und Umgebungsvariablen beachten.", 0.9),
  rule("java-objectinput", "high", "Java", ["java", "kotlin", "scala"], /ObjectInputStream/, "Java Deserialisierung", "ObjectInputStream mit fremden Daten ist riskant.", "Sichere Formate nutzen und ObjectInputFilter setzen.", "Gadget-Abhaengigkeiten im Classpath pruefen.", 0.88),
  rule("java-log4j", "high", "Java", ["java", "xml", "gradle", "maven"], /log4j-core[^0-9]*(1\.|2\.(0|1|2|3|4|5|6|7|8|9|10|11|12|13|14|15|16)\b)/i, "Alte Log4j-Version moeglich", "Die Datei referenziert eine historisch riskante Log4j-Version.", "Auf eine gepflegte Version aktualisieren und transitive Abhaengigkeiten pruefen.", "Offline-Hinweis: Versionen immer mit aktuellem Advisory-Stand abgleichen.", 0.82),
  rule("java-trustmanager", "high", "Java", ["java", "kotlin"], /X509TrustManager|HostnameVerifier\s*\([^)]*\)\s*->\s*true|verify\s*\([^)]*\)\s*\{[^}]*return\s+true/s, "TLS-Validierung umgangen", "Custom TrustManager/HostnameVerifier koennen Zertifikatspruefung aushebeln.", "Standard-Truststore oder korrektes Pinning nutzen.", "Globale Trust-All-Implementierungen entfernen.", 0.84),
  rule("csharp-binaryformatter", "high", ".NET", ["csharp", "vbnet"], /BinaryFormatter/, "BinaryFormatter verwendet", "BinaryFormatter ist fuer unvertrauenswuerdige Daten unsicher.", "System.Text.Json oder sichere Serializer nutzen.", "Legacy-Kompatibilitaet isolieren und Eingabequellen begrenzen.", 0.92),
  rule("csharp-type-name", "high", ".NET", ["csharp", "vbnet", "json"], /TypeNameHandling\s*=\s*TypeNameHandling\.(All|Auto|Objects)/, "Newtonsoft TypeNameHandling riskant", "TypeNameHandling kann Deserialisierungsangriffe ermoeglichen.", "TypeNameHandling deaktivieren oder SerializationBinder strikt whitelisten.", "Besonders kritisch bei API-Request-Bodies.", 0.9),
  rule("csharp-cert-true", "high", ".NET", ["csharp", "vbnet"], /ServerCertificateValidationCallback\s*=\s*[^;]*true/, "TLS-Zertifikate immer akzeptiert", "Die Callback-Logik deaktiviert Zertifikatspruefung.", "Zertifikate korrekt validieren und keine globale Abschaltung nutzen.", "Solche Workarounds nie in Produktionscode uebernehmen.", 0.9),

  rule("cpp-gets", "high", "C/C++", ["c-cpp"], /\bgets\s*\(/, "gets()", "gets prueft keine Pufferlaenge.", "fgets oder sichere String-APIs mit Laengenbegrenzung verwenden.", "Compiler-Warnungen als Fehler behandeln.", 0.96),
  rule("cpp-unsafe-string", "high", "C/C++", ["c-cpp"], /\b(strcpy|strcat|sprintf|vsprintf)\s*\(/, "Unsichere C-String-Funktion", "Diese Funktionen koennen Buffer Overflows erzeugen.", "snprintf, strlcpy/strlcat oder bounds-gepruefte Wrapper nutzen.", "Pruefe alle Zielpufferlaengen.", 0.9),
  rule("cpp-system", "high", "C/C++", ["c-cpp", "rust", "go"], /\bsystem\s*\(/, "Shell-Aufruf system()", "system() ist injektionsanfaellig.", "Direkte Prozess-APIs mit Argumentlisten nutzen.", "Nutzereingaben nicht in Shell-Kommandos interpolieren.", 0.86),
  rule("go-skip-verify", "high", "Go", ["go"], /InsecureSkipVerify\s*:\s*true/, "TLS InsecureSkipVerify", "Go deaktiviert damit Zertifikatspruefung.", "Flag entfernen und Root-CAs/Servernamen korrekt konfigurieren.", "Nur in lokalen Tests mit klarer Build-Guard erlauben.", 0.94),
  rule("rust-command-shell", "medium", "Rust", ["rust"], /Command::new\s*\(\s*["'](sh|bash|cmd|powershell|pwsh)["']/, "Shell ueber Rust Command", "Shell-Aufruf kann Eingaben interpretieren.", "Binary direkt starten und Argumente getrennt uebergeben.", "Wenn Shell noetig ist, Eingaben whitelisten.", 0.78),
  rule("ruby-marshal", "high", "Ruby", ["ruby"], /Marshal\.load\s*\(/, "Ruby Marshal.load", "Marshal kann beim Laden fremder Daten Codepfade ausloesen.", "JSON/YAML safe_load nutzen und Quelle begrenzen.", "Gems im Load-Pfad koennen Gadget-Ketten liefern.", 0.88),
  rule("ruby-eval", "high", "Ruby", ["ruby"], /\b(instance_eval|class_eval|eval)\s*\(/, "Ruby eval-nahe Ausfuehrung", "Dynamische Ruby-Ausfuehrung ist riskant.", "Daten statt Code verarbeiten und Whitelists nutzen.", "Besonders kritisch in Template-/Plugin-Systemen.", 0.82),
  rule("perl-eval", "high", "Perl", ["perl"], /\beval\s+["'$]/, "Perl eval", "Perl eval kann dynamischen Code ausfuehren.", "String-eval vermeiden und Eingaben strikt validieren.", "Block-eval ist anders zu bewerten als String-eval.", 0.78),

  rule("sql-concat", "medium", "SQL", ["python", "javascript", "php", "java", "csharp", "ruby"], /(SELECT|INSERT|UPDATE|DELETE)[^;\n]+(\+|\.\s*\$|\$\{|format\s*\(|%s)/i, "Moegliche SQL-Verkettung", "SQL scheint dynamisch aus Strings gebaut zu werden.", "Prepared Statements/Parameterbindung verwenden.", "False Positives moeglich; Query-Building an Request-Daten pruefen.", 0.64),
  rule("sql-grant-all", "medium", "SQL", ["sql"], /\bGRANT\s+ALL\b/i, "Sehr breite Datenbankrechte", "GRANT ALL gibt oft mehr Rechte als noetig.", "Least-Privilege-Rollen mit konkreten Rechten erstellen.", "Rechte pro Service und Umgebung trennen.", 0.82),
  rule("sql-default-pass", "high", "SQL", ["sql"], /IDENTIFIED\s+BY\s+["']?(password|admin|root|test|changeme)["']?/i, "Triviales Datenbankpasswort", "Ein schwaches Passwort ist im SQL enthalten.", "Starkes Secret verwenden, rotieren und nicht in Migrationen speichern.", "Pruefe, ob Dumps produktive Credentials enthalten.", 0.88),

  rule("http-url", "medium", "Transport", ["text"], /\bhttp:\/\/[^\s"'<>]+/i, "Unverschluesselte HTTP-URL", "HTTP kann Daten unterwegs offenlegen.", "HTTPS erzwingen und Zertifikate pruefen.", "Interne URLs koennen trotzdem riskant sein, wenn Tokens uebertragen werden.", 0.7),
  rule("debug-true", "medium", "Config", ["text"], /\b(debug|development|dev_mode)\s*[:=]\s*(true|1|yes|on)\b/i, "Debug/Development aktiviert", "Debug-Ausgaben koennen interne Details verraten.", "Debug fuer Produktion deaktivieren und Umgebungen trennen.", "Auch Frontend-Builds auf Source Maps und Debugflags pruefen.", 0.76),
  rule("cors-wildcard", "medium", "Web Config", ["text"], /(Access-Control-Allow-Origin\s*[:=]\s*\*|allow[_-]?origins?\s*[:=]\s*["']?\*)/i, "CORS sehr offen", "Wildcard-Origin kann APIs breiter freigeben als geplant.", "Nur benoetigte Origins erlauben und Credentials getrennt pruefen.", "Mit Credentials ist wildcard-CORS besonders problematisch.", 0.82),
  rule("cors-credentials", "high", "Web Config", ["text"], /Access-Control-Allow-Credentials\s*[:=]\s*true/i, "CORS Credentials erlaubt", "Cookies/Auth koennen cross-origin nutzbar werden.", "Credentials nur fuer explizite, vertrauenswuerdige Origins erlauben.", "Zusammen mit dynamischem Origin-Reflection besonders kritisch.", 0.78),

  rule("docker-latest", "medium", "Docker", ["dockerfile"], /^FROM\s+\S+:latest\b/im, "Docker-Image nutzt latest", "latest ist nicht reproduzierbar.", "Expliziten Tag oder Digest pinnen.", "Regelmaessig kontrolliert aktualisieren statt implizit ziehen.", 0.86),
  rule("docker-root", "medium", "Docker", ["dockerfile"], /^USER\s+root\b/im, "Container laeuft als root", "Root erhoeht die Folgen eines Ausbruchs.", "Unprivilegierten User anlegen und nutzen.", "Auch Kubernetes securityContext passend setzen.", 0.82),
  rule("docker-env-secret", "high", "Docker", ["dockerfile"], /^ENV\s+.*(PASSWORD|TOKEN|SECRET|KEY)=/im, "Secret im Dockerfile ENV", "ENV landet im Image-Layer und ist auslesbar.", "Build-/Runtime-Secrets nutzen und Image neu bauen.", "Alte Images und Registry-Caches bereinigen.", 0.9),
  rule("docker-curl-sh", "high", "Docker/Shell", ["dockerfile", "shell", "powershell"], /\b(curl|wget)\b[^\n|;]*\|\s*(sh|bash|powershell|pwsh)/i, "Download direkt in Shell", "Remote-Code wird ohne Integritaetspruefung ausgefuehrt.", "Artefakt herunterladen, Signatur/Hash pruefen, dann ausfuehren.", "Versionen pinnen und Supply-Chain-Risiko dokumentieren.", 0.9),
  rule("docker-add-url", "medium", "Docker", ["dockerfile"], /^ADD\s+https?:\/\//im, "Remote ADD im Dockerfile", "Remote ADD erschwert Integritaetspruefungen.", "Download mit Hashpruefung im Build-Schritt nutzen.", "COPY fuer lokale Artefakte bevorzugen.", 0.78),
  rule("compose-privileged", "high", "Compose", ["compose", "yaml"], /\bprivileged\s*:\s*true\b/i, "Privileged Container", "Container bekommt sehr breite Host-Rechte.", "privileged entfernen und nur noetige Capabilities setzen.", "Host-Mounts und Docker-Socket zusaetzlich pruefen.", 0.92),
  rule("compose-docker-sock", "high", "Compose", ["compose", "yaml"], /\/var\/run\/docker\.sock/, "Docker-Socket gemountet", "Zugriff auf docker.sock ist praktisch Host-Root.", "Socket nicht mounten oder dedizierten Proxy mit engen Rechten nutzen.", "CI/CD-Runner besonders sorgfaeltig isolieren.", 0.94),

  rule("k8s-privileged", "high", "Kubernetes", ["yaml"], /\bprivileged\s*:\s*true\b/i, "Kubernetes privileged", "Pod/Container bekommt sehr breite Rechte.", "privileged deaktivieren, Pod Security Standards anwenden.", "Namespace-Policies und Admission Controller nutzen.", 0.9),
  rule("k8s-hostnetwork", "medium", "Kubernetes", ["yaml"], /\bhostNetwork\s*:\s*true\b/i, "hostNetwork aktiviert", "Pod nutzt Host-Netzwerk und vergroessert Zugriffsflaeche.", "hostNetwork vermeiden und Services/NetworkPolicies nutzen.", "Falls noetig, nur fuer eng begrenzte Systemkomponenten.", 0.82),
  rule("k8s-hostpath", "high", "Kubernetes", ["yaml"], /\bhostPath\s*:/i, "hostPath Volume", "Host-Dateisystem wird in den Pod eingebunden.", "hostPath vermeiden oder readOnly und Pfad-Whitelist setzen.", "ServiceAccount und Pod-Rechte gleichzeitig pruefen.", 0.86),
  rule("k8s-root-user", "medium", "Kubernetes", ["yaml"], /\brunAsUser\s*:\s*0\b/i, "Container laeuft als root", "runAsUser 0 erhoeht Risiko bei Container-Ausbruch.", "Unprivilegierten User setzen und root filesystem readOnly machen.", "runAsNonRoot: true als Guard setzen.", 0.82),
  rule("k8s-allow-priv-esc", "high", "Kubernetes", ["yaml"], /\ballowPrivilegeEscalation\s*:\s*true\b/i, "Privilege Escalation erlaubt", "Prozesse koennen Rechte im Container erhoehen.", "allowPrivilegeEscalation: false setzen.", "Capabilities droppen und seccompProfile setzen.", 0.88),
  rule("k8s-latest-image", "medium", "Kubernetes", ["yaml"], /\bimage\s*:\s*["']?[^"'\s:]+:latest\b/i, "Kubernetes Image latest", "latest ist nicht reproduzierbar.", "Image-Tag oder Digest pinnen.", "Deployment-Rollbacks werden dadurch verlaesslicher.", 0.82),

  rule("terraform-open-ssh", "high", "Terraform/IaC", ["terraform", "hcl", "yaml", "json"], /(from_port\s*=\s*(22|3389)|port\s*:\s*(22|3389)|CidrIp\s*:\s*0\.0\.0\.0\/0|cidr_blocks\s*=\s*\[[^\]]*0\.0\.0\.0\/0)/is, "Admin-Port moeglich offen", "IaC enthaelt Hinweise auf SSH/RDP oder 0.0.0.0/0.", "Admin-Zugriff auf VPN/Bastion/IP-Allowlist begrenzen.", "Security Groups/Firewall-Regeln mit Policy-as-Code pruefen.", 0.68),
  rule("terraform-public-bucket", "high", "Terraform/IaC", ["terraform", "hcl", "yaml", "json"], /(acl\s*=\s*["']public-read["']|BlockPublicAcls\s*:\s*false|IgnorePublicAcls\s*:\s*false|RestrictPublicBuckets\s*:\s*false)/i, "Public-Bucket-Risiko", "Storage-Konfiguration wirkt oeffentlich oder blockiert Public Access nicht.", "Public Access Blocks aktivieren und Bucket Policies pruefen.", "Nur absichtlich oeffentliche Assets ueber CDN/Bucket-Policy freigeben.", 0.82),
  rule("iam-wildcard", "high", "IAM", ["json", "yaml", "terraform", "hcl"], /("Action"\s*:\s*"*"|"Resource"\s*:\s*"*"|"Principal"\s*:\s*"\*")/i, "IAM Wildcard", "Policy nutzt breite Wildcards.", "Aktionen, Ressourcen und Principals konkret begrenzen.", "Mit Access Analyzer oder Policy Simulator gegenpruefen.", 0.82),
  rule("cloudformation-admin", "high", "Cloud", ["json", "yaml"], /AdministratorAccess|PowerUserAccess/i, "Breite Cloud-Admin-Rechte", "Managed Policies mit sehr breiten Rechten wurden erkannt.", "Least-Privilege-Rollen definieren und zeitlich begrenzte Admin-Zugriffe nutzen.", "Pruefe, ob diese Rechte in CI/CD dauerhaft aktiv sind.", 0.78),

  rule("gha-pull-request-target", "high", "GitHub Actions", ["yaml"], /\bpull_request_target\b/i, "pull_request_target Workflow", "Dieser Trigger kann Secrets im Kontext von Pull Requests verfuegbar machen.", "Nur vertrauenswuerdigen Code auschecken und Berechtigungen minimieren.", "Besonders riskant mit checkout des PR-Head und anschliessenden Scripts.", 0.84),
  rule("gha-unpinned-action", "medium", "GitHub Actions", ["yaml"], /\buses\s*:\s*[^@\s]+@(main|master|latest)\b/i, "Action nicht fest gepinnt", "main/master/latest kann sich unkontrolliert aendern.", "Actions auf Commit-SHA oder festen Versionstag pinnen.", "Dependabot/Renovate fuer kontrollierte Updates nutzen.", 0.82),
  rule("gha-write-all", "high", "GitHub Actions", ["yaml"], /\bpermissions\s*:\s*write-all\b/i, "GitHub Actions write-all", "Workflow bekommt breite Schreibrechte.", "permissions pro Job minimal setzen.", "Besonders fuer Pull-Request-Workflows kritisch.", 0.9),
  rule("gitlab-privileged", "high", "GitLab CI", ["yaml", "gitlab-ci"], /\bprivileged\s*:\s*true\b/i, "CI privileged Runner/Job", "Privileged CI kann Host- oder Docker-Isolation schwaechen.", "Privileged vermeiden oder dedizierte isolierte Runner nutzen.", "Docker-in-Docker sicher konfigurieren.", 0.86),

  rule("nginx-old-tls", "high", "Nginx", ["nginx", "config"], /ssl_protocols\s+[^;]*(TLSv1(\.0)?|TLSv1\.1)/i, "Alte TLS-Versionen", "TLS 1.0/1.1 gelten als veraltet.", "TLS 1.2/1.3 aktivieren und Cipher Suites haerten.", "Externe Scanner nach Deployment nutzen.", 0.9),
  rule("nginx-autoindex", "medium", "Nginx", ["nginx", "config"], /\bautoindex\s+on\s*;/i, "Directory Listing aktiv", "autoindex kann Dateien auflisten.", "autoindex deaktivieren oder Pfad absichern.", "Backups, Logs und Dumps koennen sonst sichtbar werden.", 0.86),
  rule("nginx-proxy-ssl-off", "high", "Nginx", ["nginx", "config"], /\bproxy_ssl_verify\s+off\s*;/i, "Upstream-TLS nicht geprueft", "Nginx prueft Upstream-Zertifikate nicht.", "proxy_ssl_verify on und trusted CA konfigurieren.", "Server Name/SNI korrekt setzen.", 0.88),
  rule("apache-indexes", "medium", "Apache", ["apache", "config"], /\bOptions\s+[^#\n]*Indexes/i, "Apache Directory Listing", "Options Indexes kann Verzeichnisse auflisten.", "Indexes entfernen oder Directory absichern.", "Sensitive Dateien ausserhalb des Webroots lagern.", 0.84),
  rule("apache-trace", "medium", "Apache", ["apache", "config"], /\bTraceEnable\s+On\b/i, "HTTP TRACE aktiv", "TRACE kann fuer Debug/Diagnose missbraucht werden.", "TraceEnable Off setzen.", "Nach Deployment mit HTTP-Scanner pruefen.", 0.78),
  rule("ssh-strict-off", "medium", "SSH", ["ssh", "config"], /\bStrictHostKeyChecking\s+no\b/i, "SSH Host-Key-Pruefung deaktiviert", "Man-in-the-Middle-Schutz wird geschwaecht.", "Host Keys pinnen oder known_hosts verwalten.", "In CI besser known_hosts kontrolliert setzen.", 0.86),
  rule("ssh-root-login", "high", "SSH", ["ssh", "config"], /\bPermitRootLogin\s+yes\b/i, "SSH Root Login erlaubt", "Direkter Root-Login vergroessert Angriffsfolgen.", "PermitRootLogin no/prohibit-password setzen und sudo nutzen.", "MFA und Fail2ban/Rate-Limits pruefen.", 0.9),

  rule("android-debuggable", "high", "Android", ["android-manifest", "xml"], /android:debuggable\s*=\s*["']true["']/i, "Android debuggable=true", "Debuggable Apps koennen leichter analysiert/manipuliert werden.", "debuggable im Release-Build deaktivieren.", "Build-Varianten und Signing-Konfiguration pruefen.", 0.94),
  rule("android-cleartext", "medium", "Android", ["android-manifest", "xml"], /android:usesCleartextTraffic\s*=\s*["']true["']/i, "Android Cleartext Traffic", "HTTP-Verbindungen sind erlaubt.", "Network Security Config haerten und HTTPS erzwingen.", "Nur gezielte Domains fuer Debug erlauben.", 0.88),
  rule("android-backup", "medium", "Android", ["android-manifest", "xml"], /android:allowBackup\s*=\s*["']true["']/i, "Android allowBackup=true", "App-Daten koennen per Backup extrahierbar sein.", "allowBackup=false setzen oder Backup-Regeln eng definieren.", "Sensitive Daten nie unverschluesselt speichern.", 0.82),
  rule("android-exported", "medium", "Android", ["android-manifest", "xml"], /android:exported\s*=\s*["']true["']/i, "Android exported Component", "Exportierte Komponenten sind fuer andere Apps erreichbar.", "Nur benoetigte Komponenten exportieren und Permissions setzen.", "Intent-Filter und Eingabevalidierung pruefen.", 0.74),
  rule("ios-ats-off", "high", "iOS", ["ios-plist", "plist", "xml"], /NSAllowsArbitraryLoads\s*<\/key>\s*<(true|integer>1)/i, "iOS ATS deaktiviert", "App Transport Security wird breit gelockert.", "ATS aktivieren und nur noetige Domains ausnehmen.", "Ausnahmen mit Ablaufdatum/Kommentar dokumentieren.", 0.9),
  rule("ios-insecure-http", "medium", "iOS", ["ios-plist", "plist", "xml"], /NSExceptionAllowsInsecureHTTPLoads\s*<\/key>\s*<true/i, "iOS HTTP-Ausnahme", "Eine Domain darf unsichere HTTP-Loads nutzen.", "HTTPS erzwingen oder Ausnahme eng begrenzen.", "Zertifikatsprobleme nicht per Ausnahme umgehen.", 0.86),

  rule("svg-script", "high", "SVG", ["svg"], /<script\b|onload\s*=|javascript:/i, "Aktive Inhalte in SVG", "SVG kann JavaScript oder Eventhandler enthalten.", "SVG sanitizen oder als Bild ohne Script-Kontext ausliefern.", "Uploads nie direkt als inline SVG rendern.", 0.92),
  rule("svg-foreignobject", "medium", "SVG", ["svg"], /<foreignObject\b/i, "SVG foreignObject", "foreignObject kann HTML in SVG einbetten.", "Bei Uploads entfernen oder stark sanitizen.", "CSP und Content-Disposition pruefen.", 0.78),
  rule("html-target-blank", "low", "HTML", ["html"], /target\s*=\s*["']_blank["'](?![^>]*rel=)/i, "target=_blank ohne rel", "Neue Tabs koennen window.opener nutzen.", "rel=\"noopener noreferrer\" ergaenzen.", "Modernere Browser schuetzen teils automatisch, trotzdem sauber setzen.", 0.72),
  rule("html-iframe-sandbox", "medium", "HTML", ["html"], /<iframe\b(?![^>]*sandbox)/i, "Iframe ohne sandbox", "Iframe bekommt mehr Rechte als oft noetig.", "sandbox mit minimalen allow-Werten setzen.", "Auch allow, referrerpolicy und CSP pruefen.", 0.78),
  rule("sourcemap-content", "medium", "Source Map", ["json"], /"sourcesContent"\s*:/, "Source Map enthaelt Quellcode", "sourcesContent kann internen Sourcecode offenlegen.", "Source Maps nicht oeffentlich ausliefern oder ohne sourcesContent bauen.", "Bei Produktiv-Leaks Tokens und interne Pfade mitpruefen.", 0.82),
  rule("log-stacktrace", "medium", "Logs", ["text"], /(Traceback \(most recent call last\)|Exception in thread|Stack trace:|at\s+[a-zA-Z0-9_.$]+\([^)]*\.java:\d+\))/i, "Stacktrace im Log", "Stacktraces verraten interne Klassen, Pfade oder Parameter.", "Logs maskieren, Zugriff begrenzen und Fehlerantworten reduzieren.", "Pruefe, ob Secrets in denselben Logs vorkommen.", 0.78),
  rule("log-internal-ip", "low", "Logs", ["text"], /\b(10\.\d{1,3}\.\d{1,3}\.\d{1,3}|172\.(1[6-9]|2\d|3[0-1])\.\d{1,3}\.\d{1,3}|192\.168\.\d{1,3}\.\d{1,3})\b/, "Interne IP-Adresse", "Interne Infrastrukturdetails sind sichtbar.", "Logs/Artefakte vor Veroeffentlichung bereinigen.", "Allein nicht kritisch, aber nuetzlich fuer Recon.", 0.58)
];

const STRING_RULES = [
  rule("bin-shell-string", "medium", "Binary Strings", ["binary"], /\b(cmd\.exe|powershell|pwsh|\/bin\/sh|\/bin\/bash|wscript|cscript)\b/i, "Shell-Interpreter im Binary", "Strings deuten auf Shell-Aufrufe hin.", "Pruefen, ob Shell-Aufrufe benoetigt werden; Argumente begrenzen.", "Bei unbekannten Binaries in Sandbox/AV weiter analysieren.", 0.72),
  rule("bin-injection-api", "high", "Binary Strings", ["pe"], /\b(CreateRemoteThread|VirtualAllocEx|WriteProcessMemory|SetWindowsHookEx|NtCreateThreadEx)\b/i, "Injection-nahe Windows-APIs", "Das Binary enthaelt APIs, die oft fuer Prozessmanipulation genutzt werden.", "Codepfade auditieren, Signatur pruefen und in isolierter Umgebung analysieren.", "Kann legitim sein, ist aber ein starker Review-Hinweis.", 0.78),
  rule("bin-process-api", "medium", "Binary Strings", ["pe"], /\b(WinExec|ShellExecuteA|ShellExecuteW|CreateProcessA|CreateProcessW)\b/i, "Prozessstart-API", "Das Binary kann Prozesse starten.", "Parameterquellen pruefen und Missbrauch verhindern.", "Installer/Updater nutzen solche APIs oft legitim.", 0.68),
  rule("bin-upx", "medium", "Binary Strings", ["binary"], /\bUPX!|\.UPX0|\.UPX1|upx[0-9]?\b/i, "Packer-Hinweis", "Gepackte Binaries sind schwerer statisch zu pruefen.", "Ungepacktes Artefakt fuer Review bereitstellen und Signatur/Hash pruefen.", "Packer sind nicht automatisch boese, erschweren aber Analyse.", 0.82),
  rule("bin-http", "medium", "Binary Strings", ["binary"], /\bhttp:\/\/[^\s]+/i, "HTTP im Binary", "Das Binary enthaelt unverschluesselte HTTP-URLs.", "HTTPS verwenden und TLS-Pruefung aktiv lassen.", "Pruefe Update-/Telemetry-Endpunkte.", 0.68),
  rule("pdf-js", "medium", "PDF", ["pdf"], /\/(JavaScript|JS|OpenAction|AA|Launch|EmbeddedFile|RichMedia)\b/i, "Aktive PDF-Inhalte", "PDF enthaelt Hinweise auf JavaScript, Launch oder eingebettete Dateien.", "Aktive Inhalte entfernen oder PDF isoliert pruefen.", "Fuer E-Mail-Anhaenge besonders vorsichtig behandeln.", 0.84),
  rule("office-macro-string", "medium", "Office", ["binary"], /\b(AutoOpen|AutoExec|Document_Open|Workbook_Open|VBA|vbaProject\.bin)\b/i, "Makro-Hinweis", "Dokument/Archiv enthaelt Hinweise auf Makros.", "Makros deaktivieren, Signatur verlangen und Quelle pruefen.", "Bei Office-Dateien zusaetzlich vbaProject.bin suchen.", 0.78),
  rule("image-gps", "low", "Images", ["image"], /\b(GPSLatitude|GPSLongitude|GPSInfo|GPS Altitude)\b/i, "GPS-Metadaten moeglich", "Bild-Metadaten koennen Standortdaten enthalten.", "EXIF vor Veroeffentlichung entfernen.", "Das ist ein Datenschutz-Hinweis, kein Code-Fehler.", 0.72)
];

const PACKAGE_RULES = {
  npm: [
    ["lodash", "4.17.21", "high", "lodash unter 4.17.21", "lodash aktualisieren und Lockfile neu erzeugen."],
    ["minimist", "1.2.6", "high", "minimist unter 1.2.6", "minimist/transitive Abhaengigkeit aktualisieren."],
    ["jquery", "3.5.0", "medium", "jQuery unter 3.5.0", "jQuery aktualisieren und XSS-relevante Stellen testen."],
    ["axios", "0.21.4", "medium", "axios sehr alt", "axios aktualisieren und Redirect/Proxy-Verhalten pruefen."],
    ["serialize-javascript", "6.0.2", "high", "serialize-javascript alt", "Paket aktualisieren und HTML-Kontext-Encoding pruefen."],
    ["event-stream", "3.3.6", "high", "event-stream 3.3.6", "Paket entfernen/aktualisieren und Dependency Tree pruefen."]
  ],
  python: [
    ["django", "3.2.25", "medium", "Django sehr alt", "Django auf gepflegte LTS/Release aktualisieren."],
    ["flask", "2.2.5", "medium", "Flask alt", "Flask/Werkzeug/Jinja2 gemeinsam aktualisieren."],
    ["pyyaml", "5.4.1", "high", "PyYAML alt", "PyYAML aktualisieren und safe_load nutzen."],
    ["urllib3", "1.26.18", "medium", "urllib3 alt", "urllib3/requests aktualisieren und TLS-Tests ausfuehren."],
    ["cryptography", "41.0.7", "medium", "cryptography alt", "cryptography aktualisieren und Build-Images pruefen."],
    ["pillow", "10.2.0", "medium", "Pillow alt", "Pillow aktualisieren, besonders bei Bild-Uploads."]
  ],
  maven: [
    ["log4j-core", "2.17.1", "high", "log4j-core vor 2.17.1", "Log4j aktualisieren und transitive Dependencies pruefen."],
    ["spring-core", "5.3.18", "medium", "Spring sehr alt", "Spring Framework/BOM aktualisieren."],
    ["jackson-databind", "2.13.4", "medium", "Jackson Databind alt", "Jackson BOM aktualisieren und Polymorphic Typing pruefen."]
  ]
};

let lastResults = [];

const elements = {};

document.addEventListener("DOMContentLoaded", () => {
  elements.form = document.getElementById("scan-form");
  elements.fileInput = document.getElementById("file-input");
  elements.dropZone = document.getElementById("drop-zone");
  elements.fileSummary = document.getElementById("file-summary");
  elements.results = document.getElementById("results");
  elements.summary = document.getElementById("summary");
  elements.clearButton = document.getElementById("clear-button");
  elements.exportButton = document.getElementById("export-button");
  elements.formatGroups = document.getElementById("format-groups");

  renderFormatGroups();

  elements.fileInput.addEventListener("change", () => updateFileSummary(elements.fileInput.files));
  elements.form.addEventListener("submit", event => {
    event.preventDefault();
    scanSelectedFiles();
  });
  elements.clearButton.addEventListener("click", clearAll);
  elements.exportButton.addEventListener("click", exportReport);

  ["dragenter", "dragover"].forEach(type => {
    elements.dropZone.addEventListener(type, event => {
      event.preventDefault();
      elements.dropZone.classList.add("is-dragging");
    });
  });
  ["dragleave", "drop"].forEach(type => {
    elements.dropZone.addEventListener(type, event => {
      event.preventDefault();
      elements.dropZone.classList.remove("is-dragging");
    });
  });
  elements.dropZone.addEventListener("drop", event => {
    const files = event.dataTransfer.files;
    if (files.length) {
      elements.fileInput.files = files;
      updateFileSummary(files);
      scanSelectedFiles();
    }
  });
});

function renderFormatGroups() {
  elements.formatGroups.innerHTML = FORMAT_GROUPS.map(group => `
    <article class="format-group">
      <h3>${escapeHtml(group.title)}</h3>
      <p>${group.items.map(escapeHtml).join(" - ")}</p>
    </article>
  `).join("");
}

function updateFileSummary(files) {
  if (!files || !files.length) {
    elements.fileSummary.textContent = "Python, DLL, EXE, ZIP, PDF, Office, YAML, JSON, APK, JAR, Keys, Logs und vieles mehr";
    return;
  }
  const total = Array.from(files).reduce((sum, file) => sum + file.size, 0);
  elements.fileSummary.textContent = `${files.length} Datei(en), ${formatSize(total)} ausgewaehlt`;
}

async function scanSelectedFiles() {
  const files = Array.from(elements.fileInput.files || []);
  if (!files.length) {
    elements.results.innerHTML = `<section class="empty-panel">Waehle zuerst mindestens eine Datei aus.</section>`;
    elements.summary.classList.add("is-hidden");
    return;
  }

  setBusy(true);
  elements.results.innerHTML = `<section class="empty-panel">Scan laeuft...</section>`;

  try {
    const results = [];
    for (const file of files) {
      results.push(await scanFile(file));
    }
    lastResults = results;
    renderResults(results);
    elements.exportButton.disabled = !results.length;
  } catch (error) {
    elements.results.innerHTML = `<section class="empty-panel">Scan fehlgeschlagen: ${escapeHtml(error.message || String(error))}</section>`;
  } finally {
    setBusy(false);
  }
}

function setBusy(isBusy) {
  document.body.classList.toggle("is-busy", isBusy);
  document.getElementById("scan-button").disabled = isBusy;
  document.getElementById("scan-button").textContent = isBusy ? "Scanne..." : "Scannen";
}

function clearAll() {
  elements.fileInput.value = "";
  lastResults = [];
  updateFileSummary([]);
  elements.results.innerHTML = "";
  elements.summary.classList.add("is-hidden");
  elements.exportButton.disabled = true;
}

async function scanFile(file) {
  const bytes = new Uint8Array(await file.arrayBuffer());
  const basic = detectBasic(file, bytes);
  const textInfo = decodeForScan(bytes, basic);
  const context = {
    file,
    bytes,
    name: file.name,
    lowerName: normalizePath(file.name).toLowerCase(),
    baseName: baseName(file.name).toLowerCase(),
    extension: extensionOf(file.name),
    special: specialType(file.name),
    language: basic.language,
    category: basic.category,
    magic: basic.magic,
    isText: textInfo.isText,
    text: textInfo.text,
    strings: "",
    zipEntries: [],
    notes: []
  };

  const findings = [];
  const sampleBytes = bytes.slice(0, Math.min(bytes.length, MAX_STRING_BYTES));
  context.entropy = entropy(sampleBytes);
  context.sha256 = await sha256Hex(bytes);

  if (bytes.length > MAX_TEXT_BYTES) {
    context.notes.push(`Textregeln nutzen die ersten ${formatSize(MAX_TEXT_BYTES)}; Datei ist ${formatSize(bytes.length)} gross.`);
  }
  if (context.magic) {
    context.notes.push(`Magischer Header: ${context.magic.label}.`);
  }
  if (!context.isText && !context.magic) {
    context.notes.push("Generische Binary-Pruefung: Strings, Entropie und bekannte Header.");
  }

  if (context.isText || textLikeContext(context)) {
    runRegexRules(REGEX_RULES, context.text, context, findings, "text");
    analyzePackages(context, findings);
    analyzeStructuredContext(context, findings);
  }

  context.strings = extractAsciiStrings(bytes, MAX_STRING_BYTES);
  runRegexRules(STRING_RULES, context.strings, context, findings, "strings");

  if (context.magic?.category === "zip" || [".zip", ".jar", ".war", ".ear", ".apk", ".aab", ".ipa", ".docx", ".xlsx", ".pptx", ".docm", ".xlsm", ".pptm"].includes(context.extension)) {
    context.zipEntries = parseZipEntries(bytes);
    analyzeZip(context, findings);
  }
  if (context.magic?.category === "pe") {
    analyzePE(context, findings);
  }
  if (context.magic?.category === "elf") {
    analyzeELF(context, findings);
  }
  if (context.magic?.category === "macho") {
    addFinding(findings, {
      id: "macho-static-note",
      severity: "info",
      category: "Mach-O",
      title: "Mach-O Binary erkannt",
      detail: "macOS/iOS-Binaries brauchen fuer tiefe Hardening-Pruefung spezialisierte Tools.",
      fix: "Mit codesign, otool, entitlements und notarization-Checks nachpruefen.",
      hint: "Dieser Browser-Scan kann Strings und Header erkennen, aber keine vollstaendige Mach-O-Analyse ersetzen.",
      confidence: 0.74
    });
  }
  if (context.magic?.category === "wasm" || context.extension === ".wasm") {
    addFinding(findings, {
      id: "wasm-static-note",
      severity: "info",
      category: "WebAssembly",
      title: "WebAssembly erkannt",
      detail: "WASM ist binaer und sollte auf Imports, Speichergrenzen und Host-API-Zugriff geprueft werden.",
      fix: "Mit wasm-objdump/wasm2wat und Sandboxing-Policy analysieren.",
      hint: "Besonders Imports wie env, wasi_snapshot_preview1 und JS-Glue-Code pruefen.",
      confidence: 0.74
    });
  }

  if (context.entropy >= 7.45 && bytes.length > 4096) {
    addFinding(findings, {
      id: "high-entropy",
      severity: context.magic?.category === "pe" ? "medium" : "low",
      category: "Binary",
      title: "Sehr hohe Entropie",
      detail: "Die Datei wirkt stark komprimiert, verschluesselt oder gepackt.",
      fix: "Quelle, Hash und Signatur pruefen; fuer Review ein ungepacktes Artefakt bereitstellen.",
      hint: "Hohe Entropie ist kein Beweis fuer Malware, aber ein guter Analyse-Hinweis.",
      confidence: 0.68
    });
  }

  if (!findings.some(item => item.severity !== "info")) {
    context.notes.push("Keine typischen Hochrisiko-Muster gefunden. Das ist keine Garantie fuer Sicherheit.");
  }

  const sortedFindings = findings.sort((a, b) => severityOrder(a.severity) - severityOrder(b.severity));
  return {
    name: file.name,
    type: basic.label,
    extension: context.extension || "(keine)",
    size: file.size,
    sizeLabel: formatSize(file.size),
    sha256: context.sha256,
    entropy: Number(context.entropy.toFixed(2)),
    score: scoreFindings(sortedFindings),
    findings: sortedFindings,
    notes: context.notes,
    zipEntries: context.zipEntries.length
  };
}

function detectBasic(file, bytes) {
  const name = normalizePath(file.name);
  const lower = name.toLowerCase();
  const ext = extensionOf(name);
  const special = specialType(name);
  const magic = MAGIC_TYPES.find(item => item.test(bytes)) || null;
  let language = special || LANGUAGE_BY_EXTENSION[ext] || "generic";
  let category = "unknown";
  let label = "Generisch";

  if (magic) {
    category = magic.category;
    label = magic.label;
  }
  if (TEXT_EXTENSIONS.has(ext) || special) {
    category = "text";
    label = languageLabel(language, ext);
  }
  if (BINARY_EXTENSIONS.has(ext) && magic) {
    category = magic.category;
    label = labelForBinaryExtension(ext, magic.label);
  }
  if (lower.includes(".github/workflows/")) {
    language = "github-actions";
    label = "GitHub Actions";
    category = "text";
  }
  if (ext === ".apk" || ext === ".aab") {
    language = "android";
    label = "Android Package";
  }
  if (ext === ".ipa") {
    language = "ios";
    label = "iOS Package";
  }
  if ([".docx", ".docm", ".xlsx", ".xlsm", ".pptx", ".pptm"].includes(ext)) {
    label = "Office/OOXML";
  }

  return { language, category, label, magic };
}

function decodeForScan(bytes, basic) {
  const sample = bytes.slice(0, Math.min(bytes.length, MAX_TEXT_BYTES));
  const nulls = countByte(sample, 0);
  const printable = printableRatio(sample);
  const forcedText = basic.category === "text" || TEXT_EXTENSIONS.has(extensionOf(""));
  const isText = forcedText || (nulls / Math.max(sample.length, 1) < 0.03 && printable > 0.62);
  const decoder = new TextDecoder("utf-8", { fatal: false });
  return {
    text: decoder.decode(sample),
    isText
  };
}

function textLikeContext(context) {
  return context.isText || context.category === "text" || context.special || TEXT_EXTENSIONS.has(context.extension);
}

function runRegexRules(rules, input, context, findings, target) {
  if (!input) return;
  for (const item of rules) {
    if (!ruleApplies(item, context, target)) continue;
    const flags = item.pattern.flags.includes("g") ? item.pattern.flags : `${item.pattern.flags}g`;
    const regex = new RegExp(item.pattern.source, flags);
    let match;
    let matches = 0;
    while ((match = regex.exec(input)) && matches < (item.maxMatches || 2)) {
      const line = target === "text" ? lineNumberAt(input, match.index) : null;
      const evidence = target === "text" ? evidenceLine(input, line) : cleanEvidence(match[0]);
      addFinding(findings, {
        id: item.id,
        severity: item.severity,
        category: item.category,
        title: item.title,
        detail: item.detail,
        fix: item.fix,
        hint: item.hint,
        evidence,
        line,
        confidence: item.confidence
      });
      matches += 1;
      if (match.index === regex.lastIndex) regex.lastIndex += 1;
    }
  }
}

function rule(id, severity, category, applies, pattern, title, detail, fix, hint, confidence, maxMatches = 2) {
  return { id, severity, category, applies, pattern, title, detail, fix, hint, confidence, maxMatches };
}

function ruleApplies(item, context, target) {
  if (item.applies.includes("text") && target === "text") return true;
  if (item.applies.includes("binary") && target === "strings") return true;
  const tokens = new Set([
    context.language,
    context.special,
    context.category,
    context.extension.replace(".", ""),
    context.magic?.category
  ].filter(Boolean));
  return item.applies.some(value => tokens.has(value));
}

function analyzePackages(context, findings) {
  const text = context.text;
  const lower = context.lowerName;
  if (context.special === "package-json") {
    try {
      const pkg = JSON.parse(text);
      const deps = Object.assign({}, pkg.dependencies || {}, pkg.devDependencies || {}, pkg.peerDependencies || {}, pkg.optionalDependencies || {});
      for (const [name, version] of Object.entries(deps)) {
        checkDependency("npm", name, String(version), findings);
      }
      if (pkg.scripts) {
        for (const [scriptName, command] of Object.entries(pkg.scripts)) {
          if (/\b(curl|wget)\b.*\|\s*(sh|bash|node)|\brm\s+-rf\s+\//i.test(String(command))) {
            addFinding(findings, {
              id: `npm-script-${scriptName}`,
              severity: "high",
              category: "Dependencies",
              title: `Riskantes npm script: ${scriptName}`,
              detail: "Script enthaelt gefaehrlich wirkende Shell-Muster.",
              fix: "Script auf feste, nachvollziehbare Schritte umbauen und Remote-Code-Ausfuehrung vermeiden.",
              hint: "CI-Scripts laufen oft mit Tokens und Schreibrechten.",
              evidence: String(command).slice(0, MAX_EVIDENCE),
              confidence: 0.78
            });
          }
        }
      }
    } catch {
      addFinding(findings, {
        id: "package-json-invalid",
        severity: "low",
        category: "Dependencies",
        title: "package.json nicht parsebar",
        detail: "JSON konnte nicht sauber gelesen werden.",
        fix: "Syntax korrigieren, damit Tools und Security-Scanner verlaesslich arbeiten.",
        hint: "Fehlerhafte Manifeste koennen CI-Checks umgehen oder Builds brechen.",
        confidence: 0.7
      });
    }
  }

  if (context.special === "python-requirements" || lower.endsWith("requirements.txt")) {
    for (const line of text.split(/\r?\n/)) {
      const match = line.match(/^\s*([A-Za-z0-9_.-]+)\s*(==|<=|~=)?\s*([0-9][A-Za-z0-9.+!-]*)?/);
      if (match) checkDependency("python", match[1], match[3] || "", findings);
      if (/--extra-index-url\s+https?:\/\/[^:\s]+:[^@\s]+@/i.test(line)) {
        addFinding(findings, {
          id: "pip-extra-index-credential",
          severity: "high",
          category: "Dependencies",
          title: "Credentials in pip Index URL",
          detail: "requirements.txt enthaelt Zugangsdaten in einer Index-URL.",
          fix: "Credentials rotieren und Paketindex-Auth ueber sichere CI-Secrets konfigurieren.",
          hint: "Pip-Ausgaben und Build-Logs koennen diese URL leaken.",
          evidence: line,
          confidence: 0.9
        });
      }
    }
  }

  if (context.special === "maven" || lower.endsWith("pom.xml")) {
    const dependencies = [...text.matchAll(/<artifactId>\s*([^<]+)\s*<\/artifactId>[\s\S]{0,260}?<version>\s*([^<]+)\s*<\/version>/gim)];
    for (const match of dependencies) {
      checkDependency("maven", match[1], match[2], findings);
    }
  }

  if (context.special === "composer" || lower.endsWith("composer.json")) {
    if (/"minimum-stability"\s*:\s*"dev"/i.test(text)) {
      addFinding(findings, {
        id: "composer-dev-stability",
        severity: "medium",
        category: "Dependencies",
        title: "Composer minimum-stability dev",
        detail: "Dev-Versionen koennen ungetesteten Code ziehen.",
        fix: "minimum-stability restriktiver setzen und benoetigte Pakete gezielt pinnen.",
        hint: "Lockfile im CI validieren.",
        confidence: 0.82
      });
    }
  }

  if (context.special === "go-mod" || lower.endsWith("go.mod")) {
    if (/\breplace\s+[^=]+=>\s+\.\.?\//i.test(text)) {
      addFinding(findings, {
        id: "gomod-local-replace",
        severity: "low",
        category: "Dependencies",
        title: "Go local replace",
        detail: "go.mod verweist auf lokalen Pfad.",
        fix: "Vor Release ersetzen oder klar dokumentieren.",
        hint: "Lokale replaces koennen Builds auf anderen Maschinen brechen.",
        confidence: 0.76
      });
    }
  }
}

function checkDependency(ecosystem, name, versionSpec, findings) {
  const list = PACKAGE_RULES[ecosystem] || [];
  const normalized = name.toLowerCase();
  for (const [pkg, minVersion, severity, title, fix] of list) {
    if (normalized !== pkg.toLowerCase()) continue;
    const version = normalizeVersion(versionSpec);
    if (version && compareVersions(version, minVersion) < 0) {
      addFinding(findings, {
        id: `${ecosystem}-${pkg}-${version}`,
        severity,
        category: "Dependencies",
        title,
        detail: `${name} ist als ${versionSpec || "unbekannte Version"} eingetragen.`,
        fix,
        hint: "Offline-Heuristik: Bitte mit aktuellem Advisory-Stand und Lockfile abgleichen.",
        evidence: `${name}@${versionSpec}`,
        confidence: 0.74
      });
    }
  }
}

function analyzeStructuredContext(context, findings) {
  const text = context.text;
  const lower = context.lowerName;
  if (context.language === "env" || context.extension === ".env" || lower.includes(".env")) {
    if (/^\s*(DEBUG|FLASK_DEBUG|APP_DEBUG)\s*=\s*(1|true|yes|on)\s*$/im.test(text)) {
      addFinding(findings, {
        id: "env-debug",
        severity: "medium",
        category: "ENV",
        title: "Debug in ENV aktiv",
        detail: "Environment-Datei aktiviert Debug-Modus.",
        fix: "Fuer Produktion deaktivieren und ENV-Dateien nicht commiten.",
        hint: ".env sollte meist in .gitignore stehen.",
        confidence: 0.88
      });
    }
  }
  if (context.extension === ".ipynb") {
    if (/"outputs"\s*:\s*\[/i.test(text)) {
      addFinding(findings, {
        id: "notebook-outputs",
        severity: "low",
        category: "Notebook",
        title: "Notebook enthaelt Outputs",
        detail: "Notebook-Outputs koennen Secrets, Pfade oder Daten enthalten.",
        fix: "Outputs vor dem Commit strippen und Notebook mit Secret-Scanning pruefen.",
        hint: "pre-commit hooks wie nbstripout helfen.",
        confidence: 0.76
      });
    }
  }
  if (context.extension === ".map" || lower.endsWith(".js.map") || lower.endsWith(".css.map")) {
    addFinding(findings, {
      id: "source-map-file",
      severity: "low",
      category: "Source Map",
      title: "Source Map Datei",
      detail: "Source Maps koennen interne Pfade und Quellcode verraten.",
      fix: "Nur kontrolliert veroeffentlichen oder Zugriff beschraenken.",
      hint: "In GitHub Pages/Releases bewusst entscheiden, ob Maps oeffentlich sein sollen.",
      confidence: 0.78
    });
  }
}

function analyzeZip(context, findings) {
  const entries = context.zipEntries;
  if (!entries.length) {
    context.notes.push("ZIP-Struktur konnte nicht vollstaendig gelesen werden.");
    return;
  }

  const totalCompressed = entries.reduce((sum, entry) => sum + entry.compressedSize, 0) || 1;
  const totalUncompressed = entries.reduce((sum, entry) => sum + entry.uncompressedSize, 0);
  context.notes.push(`Archiv: ${entries.length} Eintraege, entpackt ca. ${formatSize(totalUncompressed)}.`);

  if (entries.length > 1200) {
    addFinding(findings, {
      id: "zip-many-entries",
      severity: "medium",
      category: "Archive",
      title: "Sehr viele Archiv-Eintraege",
      detail: "Viele Eintraege koennen Entpacker und Scanner ueberlasten.",
      fix: "Beim Entpacken Limits fuer Anzahl, Pfade und Gesamtgroesse setzen.",
      hint: "Archive immer in isolierte Zielordner entpacken.",
      confidence: 0.8
    });
  }
  if (totalUncompressed > 50 * 1024 * 1024 && totalUncompressed / totalCompressed > 80) {
    addFinding(findings, {
      id: "zip-bomb-ratio",
      severity: "high",
      category: "Archive",
      title: "Moegliche ZIP-Bombe",
      detail: "Das Archiv expandiert sehr stark.",
      fix: "Entpacken nur mit Quotas, Timeout und maximaler Zielgroesse erlauben.",
      hint: `Kompressionsverhaeltnis ca. ${Math.round(totalUncompressed / totalCompressed)}:1.`,
      confidence: 0.86
    });
  }

  const dangerous = new Set([".exe", ".dll", ".sys", ".scr", ".ps1", ".bat", ".cmd", ".vbs", ".js", ".jse", ".jar", ".hta", ".lnk", ".msi"]);
  for (const entry of entries.slice(0, 5000)) {
    const name = entry.name.replace(/\\/g, "/");
    const ext = extensionOf(name);
    if (name.startsWith("/") || name.includes("../") || /^[a-z]:\//i.test(name)) {
      addFinding(findings, {
        id: `zip-slip-${name}`,
        severity: "high",
        category: "Archive",
        title: "Path Traversal im Archiv",
        detail: "Ein Eintrag versucht ausserhalb des Zielordners zu schreiben.",
        fix: "Pfade vor dem Entpacken normalisieren und Ausbrueche blockieren.",
        hint: "Bekannt als Zip Slip.",
        evidence: name,
        confidence: 0.94
      });
    }
    if (dangerous.has(ext)) {
      addFinding(findings, {
        id: `zip-executable-${ext}`,
        severity: "medium",
        category: "Archive",
        title: "Ausfuehrbare Datei im Archiv",
        detail: "Das Archiv enthaelt Skripte oder Binaries.",
        fix: "Quelle, Signatur und Hash pruefen; Inhalte isoliert analysieren.",
        hint: "Bei E-Mail/Download-Archiven besonders vorsichtig behandeln.",
        evidence: name,
        confidence: 0.78
      });
    }
    if (/vbaProject\.bin$/i.test(name)) {
      addFinding(findings, {
        id: "office-vba-project",
        severity: "high",
        category: "Office",
        title: "Office-Makros gefunden",
        detail: "OOXML-Datei enthaelt vbaProject.bin.",
        fix: "Makros deaktivieren oder signierte Makros erzwingen; Quelle pruefen.",
        hint: "DOCM/XLSM/PPTM mit Makros nur isoliert oeffnen.",
        evidence: name,
        confidence: 0.96
      });
    }
    if (/word\/embeddings|xl\/embeddings|ppt\/embeddings/i.test(name)) {
      addFinding(findings, {
        id: "office-embedded-object",
        severity: "medium",
        category: "Office",
        title: "Eingebettetes Office-Objekt",
        detail: "Dokument enthaelt eingebettete Objekte.",
        fix: "Objekte entfernen oder isoliert pruefen.",
        hint: "OLE-Objekte werden haeufig fuer Phishing/Malware genutzt.",
        evidence: name,
        confidence: 0.82
      });
    }
    if (/classes\.dex$/i.test(name)) {
      addFinding(findings, {
        id: "apk-dex",
        severity: "info",
        category: "Android",
        title: "Android DEX im Archiv",
        detail: "APK/AAB enthaelt Dalvik Bytecode.",
        fix: "Mit jadx/apktool tiefer analysieren und Manifest/Signatur pruefen.",
        hint: "Dieser Browser-Scan erkennt Struktur, dekompiliert aber nicht.",
        evidence: name,
        confidence: 0.78
      });
    }
  }
}

function analyzePE(context, findings) {
  const bytes = context.bytes;
  if (bytes.length < 0x100) return;
  const view = new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength);
  const peOffset = readU32(view, 0x3c, true);
  if (!peOffset || peOffset + 0x100 > bytes.length || asciiAt(bytes, peOffset, 4) !== "PE\0\0") {
    addFinding(findings, {
      id: "pe-header-weird",
      severity: "medium",
      category: "PE",
      title: "Ungewoehnlicher PE-Header",
      detail: "Datei startet mit MZ, aber PE-Header wirkt ungueltig.",
      fix: "Artefakt aus vertrauenswuerdiger Quelle neu beziehen und mit PE-Tool pruefen.",
      hint: "Kann auf Beschaedigung, Packer oder Tarnung hindeuten.",
      confidence: 0.82
    });
    return;
  }
  const sections = readU16(view, peOffset + 6, true);
  const optionalOffset = peOffset + 24;
  const magic = readU16(view, optionalOffset, true);
  const dllCharacteristics = readU16(view, optionalOffset + 0x46, true);
  const hasASLR = Boolean(dllCharacteristics & 0x0040);
  const hasNX = Boolean(dllCharacteristics & 0x0100);
  const hasCFG = Boolean(dllCharacteristics & 0x4000);
  const highEntropyVA = Boolean(dllCharacteristics & 0x0020);

  context.notes.push(`PE: ${sections} Sektionen, optional=0x${magic.toString(16)}, DLLCharacteristics=0x${dllCharacteristics.toString(16)}.`);
  if (!hasASLR) {
    addFinding(findings, {
      id: "pe-no-aslr",
      severity: "medium",
      category: "PE Hardening",
      title: "ASLR nicht markiert",
      detail: "DYNAMIC_BASE wirkt nicht gesetzt.",
      fix: "Binary mit ASLR/DYNAMICBASE bauen.",
      hint: "Bei alten Toolchains oder speziellen Treibern kann das abweichen.",
      confidence: 0.78
    });
  }
  if (!hasNX) {
    addFinding(findings, {
      id: "pe-no-nx",
      severity: "high",
      category: "PE Hardening",
      title: "NX/DEP nicht markiert",
      detail: "NX_COMPAT wirkt nicht gesetzt.",
      fix: "Binary mit DEP/NX_COMPAT bauen.",
      hint: "DEP erschwert Ausfuehrung von Datenbereichen.",
      confidence: 0.82
    });
  }
  if (!hasCFG) {
    addFinding(findings, {
      id: "pe-no-cfg",
      severity: "low",
      category: "PE Hardening",
      title: "Control Flow Guard nicht markiert",
      detail: "GUARD_CF wirkt nicht gesetzt.",
      fix: "Falls kompatibel, CFG im Compiler/Linker aktivieren.",
      hint: "Nicht jede Binary-Art nutzt CFG, daher niedrige Severity.",
      confidence: 0.64
    });
  }
  if (magic === 0x20b && !highEntropyVA) {
    addFinding(findings, {
      id: "pe-no-high-entropy-va",
      severity: "low",
      category: "PE Hardening",
      title: "High Entropy VA fehlt",
      detail: "64-bit Binary nutzt ASLR moeglicherweise nicht maximal.",
      fix: "High Entropy VA beim Linken aktivieren.",
      hint: "Nur fuer 64-bit PE relevant.",
      confidence: 0.62
    });
  }
}

function analyzeELF(context, findings) {
  const bytes = context.bytes;
  const view = new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength);
  if (bytes.length < 64) return;
  const is64 = bytes[4] === 2;
  const little = bytes[5] !== 2;
  const phoff = is64 ? Number(readU64(view, 32, little)) : readU32(view, 28, little);
  const phentsize = readU16(view, is64 ? 54 : 42, little);
  const phnum = readU16(view, is64 ? 56 : 44, little);
  let hasGNUStack = false;
  let execStack = false;
  for (let i = 0; i < phnum; i += 1) {
    const offset = phoff + i * phentsize;
    if (offset + phentsize > bytes.length) break;
    const type = readU32(view, offset, little);
    const flags = is64 ? readU32(view, offset + 4, little) : readU32(view, offset + 24, little);
    if (type === 0x6474e551) {
      hasGNUStack = true;
      execStack = Boolean(flags & 0x1);
    }
  }
  context.notes.push(`ELF: ${is64 ? "64" : "32"}-bit, ${phnum} Program Header.`);
  if (execStack) {
    addFinding(findings, {
      id: "elf-exec-stack",
      severity: "high",
      category: "ELF Hardening",
      title: "Ausfuehrbarer Stack",
      detail: "GNU_STACK ist als executable markiert.",
      fix: "Mit noexecstack bauen und betroffene Assembly/Objekte pruefen.",
      hint: "Executable Stack erleichtert Exploit-Ketten.",
      confidence: 0.88
    });
  }
  if (!hasGNUStack) {
    addFinding(findings, {
      id: "elf-no-gnu-stack",
      severity: "low",
      category: "ELF Hardening",
      title: "GNU_STACK Header fehlt",
      detail: "Stack-Policy ist nicht klar aus dem Header ersichtlich.",
      fix: "Toolchain/Linker-Flags pruefen und hardening-check verwenden.",
      hint: "Je nach Plattform wird trotzdem ein sicherer Default genutzt.",
      confidence: 0.58
    });
  }
  if (!/__stack_chk_fail/.test(context.strings)) {
    addFinding(findings, {
      id: "elf-no-stack-canary-string",
      severity: "low",
      category: "ELF Hardening",
      title: "Kein Stack-Canary-Hinweis",
      detail: "String __stack_chk_fail wurde nicht gefunden.",
      fix: "Mit Stack Protector bauen, falls C/C++-Code enthalten ist.",
      hint: "Optimierung, Sprache oder statisches Linken koennen False Positives erzeugen.",
      confidence: 0.52
    });
  }
}

function parseZipEntries(bytes) {
  const view = new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength);
  const decoder = new TextDecoder("utf-8", { fatal: false });
  const entries = [];
  let eocd = -1;
  for (let i = bytes.length - 22; i >= Math.max(0, bytes.length - 66000); i -= 1) {
    if (readU32(view, i, true) === 0x06054b50) {
      eocd = i;
      break;
    }
  }
  if (eocd >= 0) {
    const total = readU16(view, eocd + 10, true);
    const centralOffset = readU32(view, eocd + 16, true);
    let offset = centralOffset;
    for (let i = 0; i < total && offset + 46 <= bytes.length; i += 1) {
      if (readU32(view, offset, true) !== 0x02014b50) break;
      const flags = readU16(view, offset + 8, true);
      const method = readU16(view, offset + 10, true);
      const compressedSize = readU32(view, offset + 20, true);
      const uncompressedSize = readU32(view, offset + 24, true);
      const nameLength = readU16(view, offset + 28, true);
      const extraLength = readU16(view, offset + 30, true);
      const commentLength = readU16(view, offset + 32, true);
      const nameBytes = bytes.slice(offset + 46, offset + 46 + nameLength);
      entries.push({
        name: decoder.decode(nameBytes),
        compressedSize,
        uncompressedSize,
        method,
        encrypted: Boolean(flags & 1)
      });
      offset += 46 + nameLength + extraLength + commentLength;
    }
    return entries;
  }
  return entries;
}

function addFinding(findings, finding) {
  const key = `${finding.id}|${finding.line || ""}|${finding.evidence || ""}`;
  if (findings.some(item => `${item.id}|${item.line || ""}|${item.evidence || ""}` === key)) return;
  findings.push({
    severity: finding.severity || "info",
    category: finding.category || "Allgemein",
    title: finding.title,
    detail: finding.detail,
    fix: finding.fix,
    hint: finding.hint,
    evidence: cleanEvidence(finding.evidence || ""),
    line: finding.line || null,
    confidence: finding.confidence ?? 0.7
  });
}

function renderResults(results) {
  const totalFindings = results.reduce((sum, result) => sum + result.findings.filter(item => item.severity !== "info").length, 0);
  const high = results.reduce((sum, result) => sum + result.findings.filter(item => item.severity === "critical" || item.severity === "high").length, 0);
  const avgScore = Math.round(results.reduce((sum, result) => sum + result.score, 0) / Math.max(results.length, 1));

  elements.summary.classList.remove("is-hidden");
  elements.summary.innerHTML = `
    <div><strong>${results.length}</strong><span>Datei(en)</span></div>
    <div><strong>${totalFindings}</strong><span>Befund(e)</span></div>
    <div><strong>${high}</strong><span>hoch/kritisch</span></div>
    <div><strong>${avgScore}</strong><span>Avg Score</span></div>
  `;

  elements.results.innerHTML = results.map(renderResult).join("");
}

function renderResult(result) {
  const weaknessItems = result.findings.length
    ? result.findings.map(renderWeakness).join("")
    : `<p class="empty-copy">Keine typischen Risikomuster gefunden.</p>`;
  const fixItems = result.findings.length
    ? result.findings.map(renderFix).join("")
    : `<p class="empty-copy">Trotzdem manuell pruefen: Abhaengigkeiten, Signaturen, Berechtigungen, Laufzeit-Konfiguration und echte Datenfluesse.</p>`;
  const notes = result.notes.length
    ? `<div class="note-row">${result.notes.map(note => `<span>${escapeHtml(note)}</span>`).join("")}</div>`
    : "";

  return `
    <article class="result-block">
      <header class="result-top">
        <div>
          <p class="file-kind">${escapeHtml(result.type)} - ${escapeHtml(result.extension)} - ${escapeHtml(result.sizeLabel)}</p>
          <h2>${escapeHtml(result.name)}</h2>
          <p class="hash">SHA-256: ${escapeHtml(result.sha256)}</p>
        </div>
        <div class="score-dial" style="--score: ${result.score}%">
          <strong>${result.score}</strong>
          <span>Score</span>
        </div>
      </header>
      <div class="meta-grid">
        <span>Entropie ${result.entropy}</span>
        <span>${result.findings.length} Befund(e)</span>
        <span>${result.zipEntries ? `${result.zipEntries} Archiv-Eintraege` : "statische Analyse"}</span>
      </div>
      <div class="analysis-grid">
        <section class="analysis-column">
          <h3>Schwachstellen</h3>
          <div class="finding-list">${weaknessItems}</div>
        </section>
        <section class="analysis-column">
          <h3>Fixes & Hinweise</h3>
          <div class="finding-list">${fixItems}</div>
        </section>
      </div>
      ${notes}
    </article>
  `;
}

function renderWeakness(item) {
  const confidence = Math.round(item.confidence * 100);
  return `
    <article class="finding-row severity-${escapeHtml(item.severity)}">
      <div class="finding-head">
        <span>${escapeHtml(SEVERITY[item.severity]?.label || item.severity)}</span>
        <small>${escapeHtml(item.category)}${item.line ? ` - Zeile ${item.line}` : ""} - ${confidence}%</small>
      </div>
      <h4>${escapeHtml(item.title)}</h4>
      <p>${escapeHtml(item.detail)}</p>
      ${item.evidence ? `<code>${escapeHtml(item.evidence)}</code>` : ""}
    </article>
  `;
}

function renderFix(item) {
  return `
    <article class="fix-row severity-${escapeHtml(item.severity)}">
      <div class="finding-head">
        <span>${escapeHtml(item.title)}</span>
        <small>${escapeHtml(SEVERITY[item.severity]?.label || item.severity)}</small>
      </div>
      <p>${escapeHtml(item.fix)}</p>
      <p class="hint">${escapeHtml(item.hint || "Nach dem Fix mit Tests und Review erneut pruefen.")}</p>
    </article>
  `;
}

function exportReport() {
  if (!lastResults.length) return;
  const payload = {
    generatedAt: new Date().toISOString(),
    tool: "Static Browser File Security Scanner",
    results: lastResults
  };
  const blob = new Blob([JSON.stringify(payload, null, 2)], { type: "application/json" });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = `security-scan-${new Date().toISOString().slice(0, 10)}.json`;
  document.body.appendChild(link);
  link.click();
  link.remove();
  URL.revokeObjectURL(url);
}

function scoreFindings(findings) {
  const penalty = findings.reduce((sum, item) => sum + (SEVERITY[item.severity]?.weight || 0), 0);
  return Math.max(0, Math.min(100, 100 - penalty));
}

function severityOrder(severity) {
  return { critical: 0, high: 1, medium: 2, low: 3, info: 4 }[severity] ?? 5;
}

function normalizeVersion(versionSpec) {
  const match = String(versionSpec || "").match(/(\d+(?:\.\d+){0,3})/);
  return match ? match[1] : "";
}

function compareVersions(left, right) {
  const a = left.split(".").map(part => Number.parseInt(part, 10) || 0);
  const b = right.split(".").map(part => Number.parseInt(part, 10) || 0);
  const length = Math.max(a.length, b.length);
  for (let i = 0; i < length; i += 1) {
    if ((a[i] || 0) < (b[i] || 0)) return -1;
    if ((a[i] || 0) > (b[i] || 0)) return 1;
  }
  return 0;
}

async function sha256Hex(bytes) {
  if (!window.crypto?.subtle) return "sha256 im aktuellen Browser nicht verfuegbar";
  const digest = await crypto.subtle.digest("SHA-256", bytes);
  return [...new Uint8Array(digest)].map(byte => byte.toString(16).padStart(2, "0")).join("");
}

function entropy(bytes) {
  if (!bytes.length) return 0;
  const counts = new Array(256).fill(0);
  for (const byte of bytes) counts[byte] += 1;
  let value = 0;
  for (const count of counts) {
    if (!count) continue;
    const p = count / bytes.length;
    value -= p * Math.log2(p);
  }
  return value;
}

function extractAsciiStrings(bytes, limit) {
  const end = Math.min(bytes.length, limit);
  const parts = [];
  let start = -1;
  for (let i = 0; i < end; i += 1) {
    const byte = bytes[i];
    if (byte >= 32 && byte <= 126) {
      if (start === -1) start = i;
    } else {
      if (start !== -1 && i - start >= 4) parts.push(asciiSlice(bytes, start, i));
      start = -1;
      if (parts.length > 7000) break;
    }
  }
  if (start !== -1 && end - start >= 4) parts.push(asciiSlice(bytes, start, end));
  return parts.join("\n");
}

function asciiSlice(bytes, start, end) {
  let output = "";
  for (let offset = start; offset < end; offset += 8192) {
    output += String.fromCharCode(...bytes.subarray(offset, Math.min(offset + 8192, end)));
  }
  return output;
}

function printableRatio(bytes) {
  if (!bytes.length) return 1;
  let printable = 0;
  for (const byte of bytes) {
    if (byte === 9 || byte === 10 || byte === 13 || (byte >= 32 && byte <= 126) || byte >= 160) printable += 1;
  }
  return printable / bytes.length;
}

function countByte(bytes, wanted) {
  let count = 0;
  for (const byte of bytes) if (byte === wanted) count += 1;
  return count;
}

function lineNumberAt(text, index) {
  let line = 1;
  for (let i = 0; i < index; i += 1) {
    if (text.charCodeAt(i) === 10) line += 1;
  }
  return line;
}

function evidenceLine(text, line) {
  const lines = text.split(/\r?\n/);
  return cleanEvidence(lines[line - 1] || "");
}

function cleanEvidence(value) {
  return String(value || "").trim().replace(/\s+/g, " ").slice(0, MAX_EVIDENCE);
}

function formatSize(size) {
  const units = ["B", "KB", "MB", "GB"];
  let value = size;
  for (const unit of units) {
    if (value < 1024 || unit === units[units.length - 1]) {
      return unit === "B" ? `${value} ${unit}` : `${value.toFixed(1)} ${unit}`;
    }
    value /= 1024;
  }
  return `${size} B`;
}

function startsWith(bytes, signature) {
  if (bytes.length < signature.length) return false;
  return signature.every((byte, index) => bytes[index] === byte);
}

function startsWithAny(bytes, signatures) {
  return signatures.some(signature => startsWith(bytes, signature));
}

function asciiAt(bytes, offset, length) {
  if (offset + length > bytes.length) return "";
  return String.fromCharCode(...bytes.slice(offset, offset + length));
}

function readU16(view, offset, little) {
  if (offset + 2 > view.byteLength) return 0;
  return view.getUint16(offset, little);
}

function readU32(view, offset, little) {
  if (offset + 4 > view.byteLength) return 0;
  return view.getUint32(offset, little);
}

function readU64(view, offset, little) {
  if (offset + 8 > view.byteLength) return 0n;
  const low = BigInt(view.getUint32(offset + (little ? 0 : 4), little));
  const high = BigInt(view.getUint32(offset + (little ? 4 : 0), little));
  return (high << 32n) + low;
}

function normalizePath(path) {
  return String(path || "").replace(/\\/g, "/");
}

function baseName(path) {
  const normalized = normalizePath(path);
  return normalized.split("/").pop() || normalized;
}

function extensionOf(path) {
  const name = baseName(path).toLowerCase();
  if (name === "dockerfile" || name === "containerfile" || name === "jenkinsfile" || name === "gemfile" || name === "caddyfile" || name === "pipfile") return "";
  const index = name.lastIndexOf(".");
  return index > 0 ? name.slice(index) : "";
}

function specialType(path) {
  const lowerPath = normalizePath(path).toLowerCase();
  const name = baseName(lowerPath);
  if (lowerPath.includes(".github/workflows/")) return "github-actions";
  return SPECIAL_FILENAMES.get(name) || SPECIAL_FILENAMES.get(lowerPath) || "";
}

function languageLabel(language, ext) {
  const labels = {
    python: "Python", javascript: "JavaScript", typescript: "TypeScript", php: "PHP", ruby: "Ruby",
    java: "Java", kotlin: "Kotlin", scala: "Scala", csharp: ".NET/C#", vbnet: ".NET/VB",
    go: "Go", rust: "Rust", "c-cpp": "C/C++", "objective-c": "Objective-C", swift: "Swift",
    dart: "Dart", lua: "Lua", perl: "Perl", r: "R", shell: "Shell", powershell: "PowerShell",
    batch: "Batch", html: "HTML", css: "CSS", svg: "SVG", vue: "Vue", svelte: "Svelte",
    sql: "SQL", graphql: "GraphQL", json: "JSON", yaml: "YAML", toml: "TOML", env: "ENV",
    dockerfile: "Dockerfile", compose: "Docker Compose", terraform: "Terraform", hcl: "HCL",
    "github-actions": "GitHub Actions", "gitlab-ci": "GitLab CI", jenkins: "Jenkins",
    "package-json": "package.json", "python-requirements": "requirements.txt", maven: "Maven",
    gradle: "Gradle", composer: "Composer", cargo: "Cargo", "go-mod": "Go Modules",
    "android-manifest": "Android Manifest", "ios-plist": "iOS Plist", nginx: "Nginx",
    apache: "Apache", caddy: "Caddy", systemd: "systemd", ssh: "SSH"
  };
  return labels[language] || `Text ${ext || ""}`.trim();
}

function labelForBinaryExtension(ext, magicLabel) {
  const labels = {
    ".exe": "Windows EXE", ".dll": "Windows DLL", ".sys": "Windows Driver", ".so": "Linux Shared Object",
    ".dylib": "macOS Library", ".jar": "Java Archive", ".war": "Java WAR", ".apk": "Android APK",
    ".aab": "Android App Bundle", ".ipa": "iOS IPA", ".docx": "Word Document", ".docm": "Word Macro Document",
    ".xlsx": "Excel Workbook", ".xlsm": "Excel Macro Workbook", ".pptx": "PowerPoint", ".pptm": "PowerPoint Macro",
    ".zip": "ZIP Archive", ".pdf": "PDF"
  };
  return labels[ext] || magicLabel;
}

function escapeHtml(value) {
  return String(value ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#039;");
}
