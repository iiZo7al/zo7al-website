import type { LauncherLocale } from "./content";
import type { FileKey, Platform } from "./releases";

/**
 * Per-device copy and the "New in 2.0.0" section of the launcher page.
 * Every claim comes from the release notes, including what was not tested:
 * 2.0.0 for the devices, and 1.6.0 to 1.6.3 for the cards.
 * https://github.com/iiZo7al/zo7al-launcher/releases
 */

export const LATEST_NOTES_VERSION = "2.0.0";

export type ReleaseIcon = "store" | "friends" | "versions" | "move" | "memory" | "optifine";

export type PlatformCopy = {
  names: Record<Platform, string>;
  /** Download button of each device. */
  download: Record<Platform, string>;
  files: Partial<Record<FileKey, string>>;
  requirement: Record<Platform, string>;
  /** First install step. Windows uses the page's own text. */
  install: Record<Exclude<Platform, "windows">, string>;
  /** Limits of each device, shown under the install steps. */
  limits: Record<Platform, string>;
  otherDevices: string;
  chooseDevice: string;
  bedrockWindowsOnly: string;
  release: {
    pill: string;
    eyebrow: string;
    title: string;
    text: string;
    phones: string;
    computers: string;
    cards: { icon: ReleaseIcon; title: string; text: string }[];
    note: string;
  };
};

const NAMES: Record<Platform, string> = { windows: "Windows", android: "Android", ios: "iPhone / iPad", mac: "Mac", linux: "Linux" };

export const PLATFORM_COPY: Record<LauncherLocale, PlatformCopy> = {
  ar: {
    names: { windows: "ويندوز", android: "أندرويد", ios: "آيفون وآيباد", mac: "ماك", linux: "لينكس" },
    download: { windows: "حمّل لويندوز", android: "حمّل لأندرويد", ios: "حمّل للآيفون والآيباد", mac: "حمّل للماك", linux: "حمّل للينكس" },
    files: { macArm: "ماك M1 وفوق", macIntel: "ماك Intel", appImage: "AppImage", deb: "Ubuntu وDebian (deb)" },
    requirement: { windows: "Windows 10 أو أحدث", android: "Android 9 أو أحدث، 64-بت", ios: "iOS 16 أو أحدث، وتوقّعه بنفسك", mac: "macOS 11 أو أحدث", linux: "Ubuntu 24.04 أو أحدث" },
    install: {
      android: "افتح ملف APK بعد ما ينزل، واسمح بالتثبيت من خارج المتجر.",
      ios: "ملف IPA غير موقّع، فلازم توقّعه بنفسك. ألعاب Java تحتاج كمان شهادة مطوّر وتطبيق StikDebug.",
      mac: "فك الضغط وانقله إلى Applications وافتحه. الماك يمنعه أول مرة: روح System Settings ثم Privacy & Security واضغط Open Anyway.",
      linux: "ملف AppImage: كليك يمين، ثم خصائص، واسمح بتشغيله كبرنامج. ملف deb تثبته زي أي برنامج.",
    },
    limits: {
      windows: "ممكن يطلع لك تحذير SmartScreen من ويندوز، لأن اللانشر ما عليه شهادة مدفوعة.",
      android: "Bedrock يفتح لعبتك المثبتة من المتجر، بدون الكلاينت. جربنا اللانشر على محاكي، مو على جوال حقيقي. الإصدارات الجديدة تنزلها من هنا.",
      ios: "Bedrock يفتح لعبتك المثبتة من المتجر، بدون الكلاينت. اللانشر فتح على آيفون حقيقي، وما تأكدنا من تشغيل الألعاب عليه. الإصدارات الجديدة تنزلها من هنا.",
      mac: "Bedrock غير مدعوم على الماك. ما جربنا اللانشر على جهاز ماك حقيقي. إصدارات اللعبة قبل 1.19 على M1 وفوق تحتاج Rosetta.",
      linux: "Bedrock غير مدعوم على لينكس. جربنا اللعب، وما جربنا الصوت.",
    },
    otherDevices: "كل الأجهزة",
    chooseDevice: "اختر جهازك",
    bedrockWindowsOnly: "Bedrock مع الكلاينت على ويندوز بس. الجوال يفتح لعبتك المثبتة، ولينكس والماك غير مدعومين.",
    release: {
      pill: "صار على كل أجهزتك",
      eyebrow: "الجديد في 2.0.0",
      title: "من الكمبيوتر إلى الجوال",
      text: "اللانشر وZo7al Client صاروا على ويندوز ولينكس وماك وأندرويد وآيفون وآيباد.",
      phones: "اللانشر كامل بترتيب يناسب الجوال والآيباد، مع Java من 1.7.10 إلى 26.4 وMinecraft Rust، وأزرار لمس داخل اللعبة.",
      computers: "اللانشر كامل بنفس شكل الويندوز، مع Java وMinecraft Rust وZo7al Client.",
      cards: [
        { icon: "store", title: "متجر أغراض ورقصات", text: "كابات وأجنحة وشنط وهالات، كلها مجانية وتنفتح بوقت لعبك. واللي معك في السيرفر بنفس الكلاينت يشوفونها على نسخ Java." },
        { icon: "friends", title: "أصدقاء لحسابات Offline", text: "كل حساب له رقم زي Discord، يضيفك صديقك باسمك ورقمك. ومعه رمز استرجاع لو غيّرت جهازك." },
        { icon: "versions", title: "إصدارات Bedrock وRust القديمة", text: "اختر لمودباكك من 145 إصدار Bedrock قديم أو 84 إصدار Horizon، واللانشر ينزله ويثبته." },
        { icon: "move", title: "انقل مودباكك للكلاينت", text: "زر واحد ينقل المودباك بموده وعوالمه وإعداداته إلى Zo7al Client." },
        { icon: "memory", title: "الرام والجافا لكل مودباك", text: "حدد الرام واختر الجافا لكل مودباك لحاله، واللانشر ينبهك لو ما تناسب الإصدار." },
        { icon: "optifine", title: "OptiFine للإصدارات القديمة", text: "على 1.7.10 و1.8.9 و1.12.2: اللانشر يفتح لك صفحة OptiFine، وتضغط Download مرة وحدة." },
      ],
      note: "هذا أول إصدار للجوال ولينكس والماك، فتوقع مشاكل وبلّغنا عنها.",
    },
  },
  en: {
    names: { ...NAMES, ios: "iPhone and iPad" },
    download: { windows: "Download for Windows", android: "Download for Android", ios: "Download for iPhone and iPad", mac: "Download for Mac", linux: "Download for Linux" },
    files: { macArm: "Mac with M1 or later", macIntel: "Intel Mac", appImage: "AppImage", deb: "Ubuntu and Debian (deb)" },
    requirement: { windows: "Windows 10 or newer", android: "Android 9 or newer, 64-bit", ios: "iOS 16 or later, signed by you", mac: "macOS 11 or later", linux: "Ubuntu 24.04 or newer" },
    install: {
      android: "Open the APK once it's downloaded and allow installing from outside the store.",
      ios: "The IPA is unsigned, so you have to sign it yourself. Java games also need a developer certificate and the StikDebug app.",
      mac: "Unzip it, move it to Applications and open it. macOS blocks it the first time: go to System Settings, Privacy & Security, and press Open Anyway.",
      linux: "AppImage: right-click, Properties, and allow running it as a program. Install the deb like any other package.",
    },
    limits: {
      windows: "Windows may show a SmartScreen warning, because the launcher has no paid certificate.",
      android: "Bedrock opens the game you installed from the store, without the client. We tried the launcher on an emulator, not on a real phone. Get new versions from here.",
      ios: "Bedrock opens the game you installed from the store, without the client. The launcher opened on a real iPhone, but we haven't confirmed that games run on it. Get new versions from here.",
      mac: "Bedrock isn't supported on Mac. We haven't tried the launcher on a real Mac. Game versions before 1.19 need Rosetta on M1 and later.",
      linux: "Bedrock isn't supported on Linux. We tried playing, but not sound.",
    },
    otherDevices: "All devices",
    chooseDevice: "Choose your device",
    bedrockWindowsOnly: "Bedrock with the client is for Windows only. Phones open the game you installed, and Linux and Mac aren't supported.",
    release: {
      pill: "Now on all your devices",
      eyebrow: "New in 2.0.0",
      title: "From your PC to your phone",
      text: "The launcher and Zo7al Client now run on Windows, Linux, Mac, Android, iPhone and iPad.",
      phones: "The whole launcher, laid out for phones and tablets, with Java 1.7.10 to 26.4, Minecraft Rust and touch controls in game.",
      computers: "The whole launcher, looking the same as on Windows, with Java, Minecraft Rust and Zo7al Client.",
      cards: [
        { icon: "store", title: "A store of items and emotes", text: "Capes, wings, backpacks and auras, all free and unlocked by play time. On Java versions, players with the client on your server see them too." },
        { icon: "friends", title: "Friends for offline accounts", text: "Each account gets a number, like Discord, so friends can add you by name and number. A recovery code brings it back on another PC." },
        { icon: "versions", title: "Older Bedrock and Rust versions", text: "Pick from 145 older Bedrock versions or 84 Horizon versions for your modpack, and the launcher installs it." },
        { icon: "move", title: "Move modpacks to the client", text: "One button moves a modpack to Zo7al Client with its mods, worlds and settings." },
        { icon: "memory", title: "Memory and Java per modpack", text: "Set the memory and pick the Java for each modpack. The launcher warns you if it doesn't suit the version." },
        { icon: "optifine", title: "OptiFine for older versions", text: "On 1.7.10, 1.8.9 and 1.12.2, the launcher opens OptiFine's page and you press Download once." },
      ],
      note: "This is the first release for phones, Linux and Mac, so expect problems and tell us about them.",
    },
  },
  de: {
    names: { ...NAMES, ios: "iPhone und iPad" },
    download: { windows: "Für Windows laden", android: "Für Android laden", ios: "Für iPhone und iPad laden", mac: "Für Mac laden", linux: "Für Linux laden" },
    files: { macArm: "Mac ab M1", macIntel: "Mac mit Intel", appImage: "AppImage", deb: "Ubuntu und Debian (deb)" },
    requirement: { windows: "Windows 10 oder neuer", android: "Android 9 oder neuer, 64 Bit", ios: "iOS 16 oder neuer, selbst signiert", mac: "macOS 11 oder neuer", linux: "Ubuntu 24.04 oder neuer" },
    install: {
      android: "Öffne die geladene APK und erlaube die Installation außerhalb des Stores.",
      ios: "Die IPA ist nicht signiert, du musst sie selbst signieren. Java-Spiele brauchen außerdem ein Entwicklerzertifikat und die App StikDebug.",
      mac: "Entpacken, in den Ordner Programme verschieben und öffnen. macOS blockiert den ersten Start: Systemeinstellungen, Datenschutz & Sicherheit, dann „Dennoch öffnen“.",
      linux: "AppImage: Rechtsklick, Eigenschaften, Ausführen als Programm erlauben. Die deb installierst du wie jedes andere Paket.",
    },
    limits: {
      windows: "Windows zeigt eventuell eine SmartScreen-Warnung, weil der Launcher kein kostenpflichtiges Zertifikat hat.",
      android: "Bedrock öffnet das im Store installierte Spiel, ohne Client. Getestet im Emulator, nicht auf einem echten Handy. Neue Versionen lädst du hier.",
      ios: "Bedrock öffnet das im Store installierte Spiel, ohne Client. Der Launcher startete auf einem echten iPhone, ob Spiele laufen, ist nicht bestätigt. Neue Versionen lädst du hier.",
      mac: "Bedrock wird auf dem Mac nicht unterstützt. Nicht auf einem echten Mac getestet. Spielversionen vor 1.19 brauchen ab M1 Rosetta.",
      linux: "Bedrock wird unter Linux nicht unterstützt. Das Spielen ist getestet, der Ton nicht.",
    },
    otherDevices: "Alle Geräte",
    chooseDevice: "Wähle dein Gerät",
    bedrockWindowsOnly: "Bedrock mit dem Client gibt es nur unter Windows. Handys öffnen dein installiertes Spiel, Linux und Mac werden nicht unterstützt.",
    release: {
      pill: "Jetzt auf allen Geräten",
      eyebrow: "Neu in 2.0.0",
      title: "Vom PC aufs Handy",
      text: "Launcher und Zo7al Client laufen jetzt unter Windows, Linux, Mac, Android, iPhone und iPad.",
      phones: "Der ganze Launcher, angepasst für Handy und Tablet, mit Java 1.7.10 bis 26.4, Minecraft Rust und Touch-Steuerung im Spiel.",
      computers: "Der ganze Launcher im gleichen Look wie unter Windows, mit Java, Minecraft Rust und Zo7al Client.",
      cards: [
        { icon: "store", title: "Shop für Items und Emotes", text: "Umhänge, Flügel, Rucksäcke und Auren, alles kostenlos und per Spielzeit freigeschaltet. In Java-Versionen sehen sie auch andere mit dem Client auf deinem Server." },
        { icon: "friends", title: "Freunde für Offline-Konten", text: "Jedes Konto bekommt eine Nummer wie bei Discord. Ein Wiederherstellungscode bringt sie auf einen anderen PC." },
        { icon: "versions", title: "Ältere Bedrock- und Rust-Versionen", text: "Wähle für dein Modpack aus 145 älteren Bedrock- oder 84 Horizon-Versionen, der Launcher installiert sie." },
        { icon: "move", title: "Modpacks in den Client verschieben", text: "Ein Knopf verschiebt das Modpack mit Mods, Welten und Einstellungen in Zo7al Client." },
        { icon: "memory", title: "RAM und Java pro Modpack", text: "Lege RAM und Java für jedes Modpack fest. Der Launcher warnt, wenn Java nicht zur Version passt." },
        { icon: "optifine", title: "OptiFine für ältere Versionen", text: "Bei 1.7.10, 1.8.9 und 1.12.2 öffnet der Launcher die OptiFine-Seite und du klickst einmal auf Download." },
      ],
      note: "Das ist die erste Version für Handys, Linux und Mac. Rechne mit Fehlern und melde sie uns.",
    },
  },
  es: {
    names: { ...NAMES, ios: "iPhone y iPad" },
    download: { windows: "Descargar para Windows", android: "Descargar para Android", ios: "Descargar para iPhone y iPad", mac: "Descargar para Mac", linux: "Descargar para Linux" },
    files: { macArm: "Mac con M1 o posterior", macIntel: "Mac Intel", appImage: "AppImage", deb: "Ubuntu y Debian (deb)" },
    requirement: { windows: "Windows 10 o superior", android: "Android 9 o superior, 64 bits", ios: "iOS 16 o superior, firmado por ti", mac: "macOS 11 o superior", linux: "Ubuntu 24.04 o superior" },
    install: {
      android: "Abre el APK descargado y permite instalar desde fuera de la tienda.",
      ios: "El IPA no está firmado, así que debes firmarlo tú. Los juegos de Java también necesitan un certificado de desarrollador y la app StikDebug.",
      mac: "Descomprímelo, muévelo a Aplicaciones y ábrelo. macOS lo bloquea la primera vez: Ajustes del Sistema, Privacidad y seguridad, y pulsa «Abrir igualmente».",
      linux: "AppImage: clic derecho, Propiedades, y permite ejecutarlo como programa. El deb se instala como cualquier paquete.",
    },
    limits: {
      windows: "Windows puede mostrar un aviso de SmartScreen, porque el launcher no tiene un certificado de pago.",
      android: "Bedrock abre el juego que instalaste desde la tienda, sin el cliente. Probado en un emulador, no en un móvil real. Las versiones nuevas se descargan aquí.",
      ios: "Bedrock abre el juego que instalaste desde la tienda, sin el cliente. El launcher se abrió en un iPhone real, pero no hemos confirmado que los juegos funcionen. Las versiones nuevas se descargan aquí.",
      mac: "Bedrock no es compatible con Mac. No lo hemos probado en un Mac real. Las versiones del juego anteriores a la 1.19 necesitan Rosetta en M1 y posteriores.",
      linux: "Bedrock no es compatible con Linux. Probamos a jugar, pero no el sonido.",
    },
    otherDevices: "Todos los dispositivos",
    chooseDevice: "Elige tu dispositivo",
    bedrockWindowsOnly: "Bedrock con el cliente es solo para Windows. En el móvil se abre el juego que instalaste; Linux y Mac no son compatibles.",
    release: {
      pill: "Ahora en todos tus dispositivos",
      eyebrow: "Novedades de la 2.0.0",
      title: "Del PC al móvil",
      text: "El launcher y Zo7al Client ya funcionan en Windows, Linux, Mac, Android, iPhone y iPad.",
      phones: "El launcher completo, adaptado a móviles y tablets, con Java de 1.7.10 a 26.4, Minecraft Rust y controles táctiles en el juego.",
      computers: "El launcher completo, igual que en Windows, con Java, Minecraft Rust y Zo7al Client.",
      cards: [
        { icon: "store", title: "Tienda de objetos y gestos", text: "Capas, alas, mochilas y auras, todo gratis y desbloqueado con tiempo de juego. En las versiones Java también los ven quienes usan el cliente en tu servidor." },
        { icon: "friends", title: "Amigos para cuentas offline", text: "Cada cuenta tiene un número, como en Discord. Un código de recuperación lo restaura en otro PC." },
        { icon: "versions", title: "Versiones antiguas de Bedrock y Rust", text: "Elige entre 145 versiones antiguas de Bedrock u 84 de Horizon para tu modpack, y el launcher la instala." },
        { icon: "move", title: "Mueve modpacks al cliente", text: "Un botón mueve el modpack a Zo7al Client con sus mods, mundos y ajustes." },
        { icon: "memory", title: "Memoria y Java por modpack", text: "Ajusta la memoria y elige el Java de cada modpack. El launcher avisa si no encaja con la versión." },
        { icon: "optifine", title: "OptiFine para versiones antiguas", text: "En 1.7.10, 1.8.9 y 1.12.2, el launcher abre la página de OptiFine y pulsas Download una vez." },
      ],
      note: "Es la primera versión para móviles, Linux y Mac, así que puede haber fallos. Cuéntanos los que encuentres.",
    },
  },
  fr: {
    names: { ...NAMES, ios: "iPhone et iPad" },
    download: { windows: "Télécharger pour Windows", android: "Télécharger pour Android", ios: "Télécharger pour iPhone et iPad", mac: "Télécharger pour Mac", linux: "Télécharger pour Linux" },
    files: { macArm: "Mac M1 ou plus récent", macIntel: "Mac Intel", appImage: "AppImage", deb: "Ubuntu et Debian (deb)" },
    requirement: { windows: "Windows 10 ou plus récent", android: "Android 9 ou plus récent, 64 bits", ios: "iOS 16 ou plus récent, à signer vous-même", mac: "macOS 11 ou plus récent", linux: "Ubuntu 24.04 ou plus récent" },
    install: {
      android: "Ouvrez l'APK téléchargé et autorisez l'installation hors du store.",
      ios: "L'IPA n'est pas signé : vous devez le signer vous-même. Les jeux Java demandent aussi un certificat de développeur et l'app StikDebug.",
      mac: "Décompressez-le, placez-le dans Applications et ouvrez-le. macOS le bloque la première fois : Réglages Système, Confidentialité et sécurité, puis « Ouvrir quand même ».",
      linux: "AppImage : clic droit, Propriétés, puis autorisez l'exécution comme programme. Le deb s'installe comme tout autre paquet.",
    },
    limits: {
      windows: "Windows peut afficher un avertissement SmartScreen, car le launcher n'a pas de certificat payant.",
      android: "Bedrock ouvre le jeu installé depuis le store, sans le client. Testé sur un émulateur, pas sur un vrai téléphone. Les nouvelles versions se téléchargent ici.",
      ios: "Bedrock ouvre le jeu installé depuis le store, sans le client. Le launcher s'est ouvert sur un vrai iPhone, mais nous n'avons pas confirmé que les jeux y tournent. Les nouvelles versions se téléchargent ici.",
      mac: "Bedrock n'est pas pris en charge sur Mac. Non testé sur un vrai Mac. Les versions du jeu antérieures à 1.19 demandent Rosetta sur M1 et plus récent.",
      linux: "Bedrock n'est pas pris en charge sur Linux. Le jeu a été testé, mais pas le son.",
    },
    otherDevices: "Tous les appareils",
    chooseDevice: "Choisissez votre appareil",
    bedrockWindowsOnly: "Bedrock avec le client est réservé à Windows. Sur téléphone, c'est votre jeu installé qui s'ouvre ; Linux et Mac ne sont pas pris en charge.",
    release: {
      pill: "Maintenant sur tous vos appareils",
      eyebrow: "Nouveautés de la 2.0.0",
      title: "Du PC au téléphone",
      text: "Le launcher et Zo7al Client tournent maintenant sur Windows, Linux, Mac, Android, iPhone et iPad.",
      phones: "Le launcher complet, adapté aux téléphones et tablettes, avec Java 1.7.10 à 26.4, Minecraft Rust et des commandes tactiles en jeu.",
      computers: "Le launcher complet, identique à la version Windows, avec Java, Minecraft Rust et Zo7al Client.",
      cards: [
        { icon: "store", title: "Une boutique d'objets et d'emotes", text: "Capes, ailes, sacs et auras, tout est gratuit et se débloque avec le temps de jeu. Sur les versions Java, les joueurs équipés du client sur votre serveur les voient aussi." },
        { icon: "friends", title: "Des amis pour les comptes hors ligne", text: "Chaque compte reçoit un numéro, comme sur Discord. Un code de récupération le restaure sur un autre PC." },
        { icon: "versions", title: "Anciennes versions Bedrock et Rust", text: "Choisissez parmi 145 anciennes versions de Bedrock ou 84 de Horizon pour votre modpack, le launcher l'installe." },
        { icon: "move", title: "Déplacez vos modpacks vers le client", text: "Un bouton déplace le modpack vers Zo7al Client avec ses mods, mondes et réglages." },
        { icon: "memory", title: "Mémoire et Java par modpack", text: "Réglez la mémoire et le Java de chaque modpack. Le launcher prévient si Java ne convient pas à la version." },
        { icon: "optifine", title: "OptiFine pour les anciennes versions", text: "En 1.7.10, 1.8.9 et 1.12.2, le launcher ouvre la page d'OptiFine et vous cliquez une fois sur Download." },
      ],
      note: "C'est la première version pour téléphones, Linux et Mac : attendez-vous à des problèmes et signalez-les-nous.",
    },
  },
  pt: {
    names: { ...NAMES, ios: "iPhone e iPad" },
    download: { windows: "Baixar para Windows", android: "Baixar para Android", ios: "Baixar para iPhone e iPad", mac: "Baixar para Mac", linux: "Baixar para Linux" },
    files: { macArm: "Mac com M1 ou superior", macIntel: "Mac Intel", appImage: "AppImage", deb: "Ubuntu e Debian (deb)" },
    requirement: { windows: "Windows 10 ou superior", android: "Android 9 ou superior, 64 bits", ios: "iOS 16 ou superior, assinado por você", mac: "macOS 11 ou superior", linux: "Ubuntu 24.04 ou superior" },
    install: {
      android: "Abra o APK baixado e permita a instalação fora da loja.",
      ios: "O IPA não é assinado, então você precisa assiná-lo. Jogos Java também precisam de um certificado de desenvolvedor e do app StikDebug.",
      mac: "Descompacte, mova para Aplicativos e abra. O macOS bloqueia na primeira vez: Ajustes do Sistema, Privacidade e Segurança, e clique em “Abrir Mesmo Assim”.",
      linux: "AppImage: botão direito, Propriedades, e permita executar como programa. O deb é instalado como qualquer pacote.",
    },
    limits: {
      windows: "O Windows pode mostrar um aviso do SmartScreen, porque o launcher não tem certificado pago.",
      android: "O Bedrock abre o jogo instalado pela loja, sem o cliente. Testado em um emulador, não em um celular real. Baixe as novas versões aqui.",
      ios: "O Bedrock abre o jogo instalado pela loja, sem o cliente. O launcher abriu em um iPhone real, mas não confirmamos que os jogos rodam nele. Baixe as novas versões aqui.",
      mac: "O Bedrock não é compatível com Mac. Não testamos em um Mac real. Versões do jogo anteriores à 1.19 precisam do Rosetta no M1 e superiores.",
      linux: "O Bedrock não é compatível com Linux. Testamos o jogo, mas não o som.",
    },
    otherDevices: "Todos os dispositivos",
    chooseDevice: "Escolha seu dispositivo",
    bedrockWindowsOnly: "Bedrock com o cliente é só no Windows. No celular abre o jogo que você instalou; Linux e Mac não são compatíveis.",
    release: {
      pill: "Agora em todos os seus dispositivos",
      eyebrow: "Novidades da 2.0.0",
      title: "Do PC ao celular",
      text: "O launcher e o Zo7al Client agora rodam no Windows, Linux, Mac, Android, iPhone e iPad.",
      phones: "O launcher completo, adaptado para celulares e tablets, com Java 1.7.10 a 26.4, Minecraft Rust e controles de toque no jogo.",
      computers: "O launcher completo, com o mesmo visual do Windows, com Java, Minecraft Rust e Zo7al Client.",
      cards: [
        { icon: "store", title: "Loja de itens e emotes", text: "Capas, asas, mochilas e auras, tudo grátis e liberado por tempo de jogo. Nas versões Java, quem usa o cliente no seu servidor também vê." },
        { icon: "friends", title: "Amigos para contas offline", text: "Cada conta ganha um número, como no Discord. Um código de recuperação o restaura em outro PC." },
        { icon: "versions", title: "Versões antigas de Bedrock e Rust", text: "Escolha entre 145 versões antigas do Bedrock ou 84 do Horizon para o seu modpack, e o launcher instala." },
        { icon: "move", title: "Mova modpacks para o cliente", text: "Um botão move o modpack para o Zo7al Client com mods, mundos e configurações." },
        { icon: "memory", title: "Memória e Java por modpack", text: "Defina a memória e o Java de cada modpack. O launcher avisa se não combinar com a versão." },
        { icon: "optifine", title: "OptiFine para versões antigas", text: "Na 1.7.10, 1.8.9 e 1.12.2, o launcher abre a página do OptiFine e você clica em Download uma vez." },
      ],
      note: "Esta é a primeira versão para celulares, Linux e Mac, então pode haver problemas. Conte para nós.",
    },
  },
  tr: {
    names: { ...NAMES, ios: "iPhone ve iPad" },
    download: { windows: "Windows için indir", android: "Android için indir", ios: "iPhone ve iPad için indir", mac: "Mac için indir", linux: "Linux için indir" },
    files: { macArm: "M1 ve üzeri Mac", macIntel: "Intel Mac", appImage: "AppImage", deb: "Ubuntu ve Debian (deb)" },
    requirement: { windows: "Windows 10 veya üzeri", android: "Android 9 veya üzeri, 64 bit", ios: "iOS 16 veya üzeri, kendin imzalarsın", mac: "macOS 11 veya üzeri", linux: "Ubuntu 24.04 veya üzeri" },
    install: {
      android: "İndirilen APK'yı aç ve mağaza dışından kuruluma izin ver.",
      ios: "IPA imzasızdır, kendin imzalaman gerekir. Java oyunları ayrıca geliştirici sertifikası ve StikDebug uygulaması ister.",
      mac: "Arşivi aç, Uygulamalar'a taşı ve çalıştır. macOS ilk seferde engeller: Sistem Ayarları, Gizlilik ve Güvenlik, ardından “Yine de Aç”.",
      linux: "AppImage: sağ tık, Özellikler, program olarak çalıştırmaya izin ver. deb dosyasını diğer paketler gibi kur.",
    },
    limits: {
      windows: "Launcher'ın ücretli sertifikası olmadığı için Windows bir SmartScreen uyarısı gösterebilir.",
      android: "Bedrock, mağazadan kurduğun oyunu client olmadan açar. Gerçek telefonda değil, emülatörde denendi. Yeni sürümleri buradan indir.",
      ios: "Bedrock, mağazadan kurduğun oyunu client olmadan açar. Launcher gerçek bir iPhone'da açıldı, ancak oyunların çalıştığı doğrulanmadı. Yeni sürümleri buradan indir.",
      mac: "Mac'te Bedrock desteklenmiyor. Gerçek bir Mac'te denenmedi. 1.19 öncesi oyun sürümleri M1 ve üzerinde Rosetta ister.",
      linux: "Linux'ta Bedrock desteklenmiyor. Oyun denendi, ses denenmedi.",
    },
    otherDevices: "Tüm cihazlar",
    chooseDevice: "Cihazını seç",
    bedrockWindowsOnly: "Client ile Bedrock yalnızca Windows'ta. Telefonlar kurduğun oyunu açar; Linux ve Mac desteklenmiyor.",
    release: {
      pill: "Artık tüm cihazlarında",
      eyebrow: "2.0.0 ile gelenler",
      title: "Bilgisayardan telefona",
      text: "Launcher ve Zo7al Client artık Windows, Linux, Mac, Android, iPhone ve iPad'de.",
      phones: "Telefon ve tabletlere uygun düzende eksiksiz launcher; Java 1.7.10 - 26.4, Minecraft Rust ve oyun içi dokunmatik kontroller.",
      computers: "Windows'takiyle aynı görünümde eksiksiz launcher; Java, Minecraft Rust ve Zo7al Client ile.",
      cards: [
        { icon: "store", title: "Eşya ve ifade mağazası", text: "Pelerinler, kanatlar, çantalar ve auralar; hepsi ücretsiz ve oyun süresiyle açılır. Java sürümlerinde sunucundaki client kullanıcıları da görür." },
        { icon: "friends", title: "Çevrimdışı hesaplara arkadaşlık", text: "Her hesap Discord'daki gibi bir numara alır. Kurtarma kodu onu başka bir bilgisayarda geri getirir." },
        { icon: "versions", title: "Eski Bedrock ve Rust sürümleri", text: "Mod paketin için 145 eski Bedrock veya 84 Horizon sürümünden birini seç, launcher kursun." },
        { icon: "move", title: "Mod paketini client'a taşı", text: "Tek düğme, mod paketini modları, dünyaları ve ayarlarıyla Zo7al Client'a taşır." },
        { icon: "memory", title: "Her pakete özel bellek ve Java", text: "Her mod paketi için belleği ve Java'yı seç. Sürüme uymazsa launcher uyarır." },
        { icon: "optifine", title: "Eski sürümler için OptiFine", text: "1.7.10, 1.8.9 ve 1.12.2'de launcher OptiFine sayfasını açar, bir kez Download'a basarsın." },
      ],
      note: "Bu, telefonlar, Linux ve Mac için ilk sürüm. Sorunlar çıkabilir, bize bildir.",
    },
  },
  ja: {
    names: { ...NAMES, ios: "iPhone・iPad" },
    download: { windows: "Windows版をダウンロード", android: "Android版をダウンロード", ios: "iPhone・iPad版をダウンロード", mac: "Mac版をダウンロード", linux: "Linux版をダウンロード" },
    files: { macArm: "M1以降のMac", macIntel: "Intel Mac", appImage: "AppImage", deb: "Ubuntu・Debian（deb）" },
    requirement: { windows: "Windows 10 以降", android: "Android 9 以降、64ビット", ios: "iOS 16 以降（自分で署名）", mac: "macOS 11 以降", linux: "Ubuntu 24.04 以降" },
    install: {
      android: "ダウンロードしたAPKを開き、ストア外からのインストールを許可します。",
      ios: "IPAは未署名のため、自分で署名する必要があります。Javaのゲームには開発者証明書とStikDebugアプリも必要です。",
      mac: "解凍して「アプリケーション」に移動し、開きます。初回はmacOSにブロックされるので、「システム設定」→「プライバシーとセキュリティ」で「このまま開く」を押します。",
      linux: "AppImageは右クリック→プロパティで、プログラムとしての実行を許可します。debは通常のパッケージと同じようにインストールします。",
    },
    limits: {
      windows: "有料の証明書がないため、WindowsでSmartScreenの警告が表示されることがあります。",
      android: "Bedrockはストアから入れたゲームをクライアントなしで開きます。実機ではなくエミュレーターで確認しました。新しいバージョンはここからダウンロードします。",
      ios: "Bedrockはストアから入れたゲームをクライアントなしで開きます。ランチャーは実機のiPhoneで起動しましたが、ゲームの動作は未確認です。新しいバージョンはここからダウンロードします。",
      mac: "MacではBedrockに対応していません。実機のMacでは未確認です。M1以降で1.19より前のバージョンを遊ぶにはRosettaが必要です。",
      linux: "LinuxではBedrockに対応していません。プレイは確認済みですが、音声は未確認です。",
    },
    otherDevices: "すべてのデバイス",
    chooseDevice: "デバイスを選択",
    bedrockWindowsOnly: "クライアント付きのBedrockはWindows専用です。スマホではインストール済みのゲームが開き、LinuxとMacは非対応です。",
    release: {
      pill: "すべてのデバイスに対応",
      eyebrow: "2.0.0の新機能",
      title: "PCからスマホまで",
      text: "ランチャーとZo7al ClientがWindows、Linux、Mac、Android、iPhone、iPadで使えるようになりました。",
      phones: "スマホとタブレット向けに配置したランチャーの全機能。Java 1.7.10〜26.4、Minecraft Rust、ゲーム内のタッチ操作に対応。",
      computers: "Windowsと同じ見た目の全機能。Java、Minecraft Rust、Zo7al Clientに対応。",
      cards: [
        { icon: "store", title: "アイテムとエモートのストア", text: "マント、翼、バッグ、オーラはすべて無料で、プレイ時間で解放。Java版では、同じサーバーのクライアント利用者にも見えます。" },
        { icon: "friends", title: "オフラインアカウントのフレンド", text: "Discordのような番号が各アカウントに付きます。復元コードで別のPCにも引き継げます。" },
        { icon: "versions", title: "BedrockとRustの旧バージョン", text: "Bedrockの旧バージョン145種、またはHorizonの84種からMODパック用に選ぶと、ランチャーが導入します。" },
        { icon: "move", title: "MODパックをクライアントへ移動", text: "ボタン一つで、MOD、ワールド、設定ごとZo7al Clientに移動します。" },
        { icon: "memory", title: "MODパックごとのメモリとJava", text: "メモリとJavaをパックごとに設定。バージョンに合わない場合は警告します。" },
        { icon: "optifine", title: "旧バージョン向けOptiFine", text: "1.7.10、1.8.9、1.12.2では、ランチャーがOptiFineのページを開き、Downloadを一度押すだけです。" },
      ],
      note: "スマホ、Linux、Mac向けの最初のリリースです。不具合があればお知らせください。",
    },
  },
  ko: {
    names: { ...NAMES, ios: "iPhone 및 iPad" },
    download: { windows: "Windows용 다운로드", android: "Android용 다운로드", ios: "iPhone 및 iPad용 다운로드", mac: "Mac용 다운로드", linux: "Linux용 다운로드" },
    files: { macArm: "M1 이상 Mac", macIntel: "Intel Mac", appImage: "AppImage", deb: "Ubuntu 및 Debian(deb)" },
    requirement: { windows: "Windows 10 이상", android: "Android 9 이상, 64비트", ios: "iOS 16 이상, 직접 서명 필요", mac: "macOS 11 이상", linux: "Ubuntu 24.04 이상" },
    install: {
      android: "다운로드한 APK를 열고 스토어 외부 설치를 허용하세요.",
      ios: "IPA는 서명되지 않아 직접 서명해야 합니다. Java 게임에는 개발자 인증서와 StikDebug 앱도 필요합니다.",
      mac: "압축을 풀고 응용 프로그램으로 옮긴 뒤 여세요. 처음에는 macOS가 차단하므로 시스템 설정, 개인정보 보호 및 보안에서 ‘그래도 열기’를 누르세요.",
      linux: "AppImage는 우클릭 후 속성에서 프로그램으로 실행을 허용하세요. deb는 다른 패키지처럼 설치합니다.",
    },
    limits: {
      windows: "유료 인증서가 없어 Windows에서 SmartScreen 경고가 나타날 수 있습니다.",
      android: "Bedrock은 스토어에서 설치한 게임을 클라이언트 없이 엽니다. 실제 휴대폰이 아닌 에뮬레이터에서 테스트했습니다. 새 버전은 여기에서 받으세요.",
      ios: "Bedrock은 스토어에서 설치한 게임을 클라이언트 없이 엽니다. 런처는 실제 iPhone에서 열렸지만 게임 실행은 확인하지 못했습니다. 새 버전은 여기에서 받으세요.",
      mac: "Mac에서는 Bedrock을 지원하지 않습니다. 실제 Mac에서 테스트하지 않았습니다. M1 이상에서 1.19 이전 버전은 Rosetta가 필요합니다.",
      linux: "Linux에서는 Bedrock을 지원하지 않습니다. 플레이는 테스트했지만 소리는 테스트하지 않았습니다.",
    },
    otherDevices: "모든 기기",
    chooseDevice: "기기를 선택하세요",
    bedrockWindowsOnly: "클라이언트가 포함된 Bedrock은 Windows 전용입니다. 휴대폰에서는 설치된 게임이 열리고, Linux와 Mac은 지원하지 않습니다.",
    release: {
      pill: "이제 모든 기기에서",
      eyebrow: "2.0.0 새 기능",
      title: "PC에서 휴대폰까지",
      text: "런처와 Zo7al Client를 이제 Windows, Linux, Mac, Android, iPhone, iPad에서 사용할 수 있습니다.",
      phones: "휴대폰과 태블릿에 맞춘 전체 런처. Java 1.7.10~26.4, Minecraft Rust, 게임 내 터치 조작을 지원합니다.",
      computers: "Windows와 같은 모습의 전체 런처. Java, Minecraft Rust, Zo7al Client를 지원합니다.",
      cards: [
        { icon: "store", title: "아이템과 감정 표현 상점", text: "망토, 날개, 가방, 오라가 모두 무료이며 플레이 시간으로 열립니다. Java 버전에서는 같은 서버의 클라이언트 사용자에게도 보입니다." },
        { icon: "friends", title: "오프라인 계정 친구", text: "계정마다 Discord처럼 번호가 생깁니다. 복구 코드로 다른 PC에서도 되살릴 수 있습니다." },
        { icon: "versions", title: "이전 Bedrock 및 Rust 버전", text: "이전 Bedrock 버전 145개나 Horizon 버전 84개 중에서 고르면 런처가 설치합니다." },
        { icon: "move", title: "모드팩을 클라이언트로 이동", text: "버튼 하나로 모드, 월드, 설정까지 Zo7al Client로 옮깁니다." },
        { icon: "memory", title: "모드팩별 메모리와 Java", text: "모드팩마다 메모리와 Java를 정하세요. 버전에 맞지 않으면 런처가 알려 줍니다." },
        { icon: "optifine", title: "이전 버전용 OptiFine", text: "1.7.10, 1.8.9, 1.12.2에서는 런처가 OptiFine 페이지를 열고 Download를 한 번만 누르면 됩니다." },
      ],
      note: "휴대폰, Linux, Mac용 첫 버전이라 문제가 있을 수 있습니다. 발견하면 알려 주세요.",
    },
  },
  zh: {
    names: { ...NAMES, ios: "iPhone 和 iPad" },
    download: { windows: "下载 Windows 版", android: "下载 Android 版", ios: "下载 iPhone 和 iPad 版", mac: "下载 Mac 版", linux: "下载 Linux 版" },
    files: { macArm: "M1 及更新的 Mac", macIntel: "Intel Mac", appImage: "AppImage", deb: "Ubuntu 和 Debian（deb）" },
    requirement: { windows: "Windows 10 或更高版本", android: "Android 9 或更高版本，64 位", ios: "iOS 16 或更高版本，需自行签名", mac: "macOS 11 或更高版本", linux: "Ubuntu 24.04 或更高版本" },
    install: {
      android: "下载后打开 APK，并允许从商店以外安装。",
      ios: "IPA 未签名，需要你自行签名。Java 游戏还需要开发者证书和 StikDebug 应用。",
      mac: "解压后移到“应用程序”并打开。macOS 首次会阻止：前往“系统设置”>“隐私与安全性”，点击“仍要打开”。",
      linux: "AppImage：右键点击“属性”，允许作为程序运行。deb 按普通软件包安装即可。",
    },
    limits: {
      windows: "启动器没有付费证书，Windows 可能会显示 SmartScreen 警告。",
      android: "基岩版会打开你从商店安装的游戏，不含客户端。我们在模拟器上测试过，未在真机上测试。新版本请在此下载。",
      ios: "基岩版会打开你从商店安装的游戏，不含客户端。启动器已在真实 iPhone 上打开，但尚未确认游戏能否运行。新版本请在此下载。",
      mac: "Mac 不支持基岩版。尚未在真实 Mac 上测试。在 M1 及更新机型上，1.19 之前的游戏版本需要 Rosetta。",
      linux: "Linux 不支持基岩版。已测试游戏运行，未测试声音。",
    },
    otherDevices: "所有设备",
    chooseDevice: "选择你的设备",
    bedrockWindowsOnly: "带客户端的基岩版仅限 Windows。手机会打开你已安装的游戏，Linux 和 Mac 不支持。",
    release: {
      pill: "现已支持所有设备",
      eyebrow: "2.0.0 新功能",
      title: "从电脑到手机",
      text: "启动器和 Zo7al Client 现已支持 Windows、Linux、Mac、Android、iPhone 和 iPad。",
      phones: "为手机和平板重新布局的完整启动器，支持 Java 1.7.10 至 26.4、Minecraft Rust 和游戏内触控。",
      computers: "与 Windows 外观一致的完整启动器，支持 Java、Minecraft Rust 和 Zo7al Client。",
      cards: [
        { icon: "store", title: "物品与动作商店", text: "披风、翅膀、背包和光环全部免费，随游戏时长解锁。在 Java 版本中，同服使用客户端的玩家也能看到。" },
        { icon: "friends", title: "离线账号也能加好友", text: "每个账号都有类似 Discord 的编号。恢复码可在另一台电脑上找回。" },
        { icon: "versions", title: "旧版基岩版与 Rust", text: "从 145 个旧版基岩版或 84 个 Horizon 版本中为整合包选择，启动器会自动安装。" },
        { icon: "move", title: "把整合包移到客户端", text: "一键将整合包连同模组、世界和设置移到 Zo7al Client。" },
        { icon: "memory", title: "每个整合包独立设置内存和 Java", text: "分别设置内存和 Java，若与版本不符，启动器会提醒你。" },
        { icon: "optifine", title: "旧版本的 OptiFine", text: "在 1.7.10、1.8.9 和 1.12.2 上，启动器会打开 OptiFine 页面，你只需点一次 Download。" },
      ],
      note: "这是手机、Linux 和 Mac 的首个版本，可能会有问题，欢迎反馈。",
    },
  },
};
