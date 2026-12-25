import type { LauncherLocale } from "./content";

/**
 * Bedrock section of the launcher page.
 * Every claim comes from the v1.5.0 release notes, including the limits in `note`:
 * https://github.com/iiZo7al/zo7al-launcher/releases/tag/v1.5.0
 */

export type WhatsNewIcon = "addons" | "rust" | "modpacks" | "import" | "discord" | "look";

export type WhatsNew = {
  title: string;
  text: string;
  bedrock: { title: string; text: string; groups: { title: string; text: string }[] };
  cards: { icon: WhatsNewIcon; title: string; text: string }[];
  note: string;
  /** Shown first in the page's FAQ. */
  faq: { q: string; a: string }[];
};

export const WHATS_NEW: Record<LauncherLocale, WhatsNew> = {
  ar: {
    title: "Bedrock وصل للانشر",
    text: "Java وBedrock من نفس اللانشر، ومعهم Minecraft Rust (Horizon).",
    bedrock: {
      title: "Minecraft Bedrock داخل Zo7al Client",
      text: "شغّل Bedrock من اللانشر مباشرة، بشكل Zo7al الكامل: القائمة الرئيسية وقائمة التوقف وشاشات التحميل، وقائمة المودات بزر Right Shift.",
      groups: [
        { title: "HUD", text: "FPS وCPS والأزرار والدروع والإحداثيات والبنق، تحركها وتكبرها وتغير لونها." },
        { title: "ميزات Java", text: "شاشة F3 والزوم وقائمة Tab وحدود التشنكات." },
        { title: "PvP", text: "Toggle Sprint وFreelook والكومبو والمسافة والكروسهير والهيت بوكس." },
        { title: "الشكل", text: "Fullbright وMotion Blur والضباب والنار المنخفضة ووقت اليوم." },
        { title: "الخريطة", text: "خريطة صغيرة وكبيرة، والكهوف، ونقاط الطريق." },
        { title: "الفيديو", text: "سجّل لعبك، احفظ آخر الثواني، وقص المقاطع داخل اللعبة." },
      ],
    },
    cards: [
      { icon: "addons", title: "إضافات Bedrock من CurseForge", text: "إضافات وتكستشرات ومابات وسكنات وسكربتات بضغطة، أو من ملفات جهازك، وتختار إضافات كل عالم." },
      { icon: "rust", title: "Minecraft Rust (Horizon)", text: "له بطاقته في الكلاينت، مع مودات وشيدرات وحزم Horizon جاهزة للتحميل." },
      { icon: "modpacks", title: "مودباكات Bedrock وRust", text: "سوّ مودباكك لـ Bedrock أو Rust من اللانشر والكلاينت." },
      { icon: "import", title: "استيراد أوسع", text: "من لانشرات أكثر، ومن كلاينتات مثل Lunar وFeather وLaby، أو من أي مجلد تختاره." },
      { icon: "discord", title: "حالة Discord أوضح", text: "تعرض اسم السيرفر أو Single Player وأنت تلعب، والمودباك وأنت في اللانشر." },
      { icon: "look", title: "بداية جديدة للانشر", text: "شاشة ترحيب تختار منها اللغة والثيم واللون والغرفة، ومعها جولة تعريفية." },
    ],
    note: "كلاينت Bedrock جديد: ممكن تتوقف بعض الميزات بعد تحديث اللعبة لين ينزل تحديث للكلاينت، وبعض السيرفرات ممكن تمنع الكلاينتات المعدلة.",
    faq: [
      { q: "هل يدعم Minecraft Bedrock؟", a: "إيه، من الإصدار 1.5.0 تشغّل Bedrock من اللانشر مع Zo7al Client، وتثبت الإضافات من CurseForge بضغطة. Bedrock مع الكلاينت على ويندوز بس. الجوال يفتح لعبتك المثبتة، ولينكس والماك غير مدعومين." },
      { q: "وش هو Minecraft Rust (Horizon)؟", a: "نسخة Horizon لها بطاقة خاصة في الكلاينت، واللانشر يثبتها لك مع مودات وشيدرات وحزم. الريبلاي والفويس والأصدقاء غير متوفرة فيها." },
    ],
  },
  en: {
    title: "Bedrock is here",
    text: "Java and Bedrock from the same launcher, plus Minecraft Rust (Horizon).",
    bedrock: {
      title: "Minecraft Bedrock in Zo7al Client",
      text: "Start Bedrock straight from the launcher with the full Zo7al look: main menu, pause menu, loading screens and a mod menu on Right Shift.",
      groups: [
        { title: "HUD", text: "FPS, CPS, keystrokes, armour, coordinates and ping. Move, resize and recolour each one." },
        { title: "Java features", text: "F3 screen, zoom, Tab list and chunk borders." },
        { title: "PvP", text: "Toggle Sprint, freelook, combo, reach, crosshair and hitboxes." },
        { title: "Visuals", text: "Fullbright, motion blur, fog, low fire and time of day." },
        { title: "Map", text: "Minimap, big map, caves and waypoints." },
        { title: "Video", text: "Record, save the last seconds and trim clips in game." },
      ],
    },
    cards: [
      { icon: "addons", title: "Bedrock add-ons from CurseForge", text: "Add-ons, textures, maps, skins and scripts in one click or from your own files, chosen per world." },
      { icon: "rust", title: "Minecraft Rust (Horizon)", text: "Its own card in the client, with Horizon mods, shaders and resource packs ready to download." },
      { icon: "modpacks", title: "Bedrock and Rust modpacks", text: "Make your own Bedrock or Rust modpack in the launcher and client." },
      { icon: "import", title: "Import from more places", text: "More launchers, clients such as Lunar, Feather and Laby, or any folder you choose." },
      { icon: "discord", title: "Clearer Discord status", text: "Shows the server name or Single Player while you play, and your modpack while you're in the launcher." },
      { icon: "look", title: "A fresh start screen", text: "Pick your language, theme, colour and room on the new welcome screen, then take a short tour." },
    ],
    note: "The Bedrock client is new: some features may stop working after a game update until the client is updated, and some servers may block modified clients.",
    faq: [
      { q: "Does it support Minecraft Bedrock?", a: "Yes. Since 1.5.0 you can start Bedrock from the launcher with Zo7al Client, and install CurseForge add-ons in one click. Bedrock with the client is for Windows only. Phones open the game you installed, and Linux and Mac aren't supported." },
      { q: "What is Minecraft Rust (Horizon)?", a: "Horizon has its own card in the client, and the launcher installs it for you with mods, shaders and packs. Replay, voice chat and friends aren't available in it." },
    ],
  },
  de: {
    title: "Bedrock ist da",
    text: "Java und Bedrock im selben Launcher, dazu Minecraft Rust (Horizon).",
    bedrock: {
      title: "Minecraft Bedrock im Zo7al Client",
      text: "Starte Bedrock direkt aus dem Launcher im kompletten Zo7al-Look: Hauptmenü, Pausenmenü, Ladebildschirme und Mod-Menü mit der rechten Umschalttaste.",
      groups: [
        { title: "HUD", text: "FPS, CPS, Tasten, Rüstung, Koordinaten und Ping – verschiebbar, skalierbar und umfärbbar." },
        { title: "Java-Funktionen", text: "F3-Bildschirm, Zoom, Tab-Liste und Chunk-Grenzen." },
        { title: "PvP", text: "Toggle Sprint, Freelook, Combo, Reichweite, Fadenkreuz und Hitboxen." },
        { title: "Grafik", text: "Fullbright, Bewegungsunschärfe, Nebel, niedriges Feuer und Tageszeit." },
        { title: "Karte", text: "Minimap, große Karte, Höhlen und Wegpunkte." },
        { title: "Video", text: "Aufnehmen, die letzten Sekunden speichern und Clips im Spiel schneiden." },
      ],
    },
    cards: [
      { icon: "addons", title: "Bedrock-Add-ons von CurseForge", text: "Add-ons, Texturen, Karten, Skins und Skripte mit einem Klick oder aus eigenen Dateien, je Welt wählbar." },
      { icon: "rust", title: "Minecraft Rust (Horizon)", text: "Eigene Karte im Client, mit Horizon-Mods, Shadern und Ressourcenpaketen zum Herunterladen." },
      { icon: "modpacks", title: "Modpacks für Bedrock und Rust", text: "Erstelle eigene Bedrock- oder Rust-Modpacks im Launcher und Client." },
      { icon: "import", title: "Import aus mehr Quellen", text: "Mehr Launcher, Clients wie Lunar, Feather und Laby oder ein beliebiger Ordner." },
      { icon: "discord", title: "Klarerer Discord-Status", text: "Zeigt beim Spielen den Servernamen oder Single Player und im Launcher dein Modpack." },
      { icon: "look", title: "Neuer Willkommensbildschirm", text: "Sprache, Design, Farbe und Raum wählen, danach folgt eine kurze Tour." },
    ],
    note: "Der Bedrock-Client ist neu: Nach einem Spiel-Update können einzelne Funktionen bis zum nächsten Client-Update ausfallen, und manche Server blockieren möglicherweise modifizierte Clients.",
    faq: [
      { q: "Wird Minecraft Bedrock unterstützt?", a: "Ja. Seit 1.5.0 startest du Bedrock mit Zo7al Client aus dem Launcher und installierst CurseForge-Add-ons mit einem Klick. Bedrock mit dem Client gibt es nur unter Windows. Handys öffnen dein installiertes Spiel, Linux und Mac werden nicht unterstützt." },
      { q: "Was ist Minecraft Rust (Horizon)?", a: "Horizon hat eine eigene Karte im Client und wird vom Launcher samt Mods, Shadern und Paketen installiert. Replay, Voice-Chat und Freunde gibt es dort nicht." },
    ],
  },
  es: {
    title: "Bedrock ya está aquí",
    text: "Java y Bedrock desde el mismo launcher, además de Minecraft Rust (Horizon).",
    bedrock: {
      title: "Minecraft Bedrock en Zo7al Client",
      text: "Inicia Bedrock desde el launcher con todo el estilo Zo7al: menú principal, menú de pausa, pantallas de carga y menú de mods con Shift derecho.",
      groups: [
        { title: "HUD", text: "FPS, CPS, teclas, armadura, coordenadas y ping. Mueve, escala y cambia el color de cada uno." },
        { title: "Funciones de Java", text: "Pantalla F3, zoom, lista Tab y bordes de chunks." },
        { title: "PvP", text: "Toggle Sprint, freelook, combo, alcance, mira y hitboxes." },
        { title: "Visuales", text: "Fullbright, desenfoque de movimiento, niebla, fuego bajo y hora del día." },
        { title: "Mapa", text: "Minimapa, mapa grande, cuevas y puntos de ruta." },
        { title: "Video", text: "Graba, guarda los últimos segundos y recorta clips en el juego." },
      ],
    },
    cards: [
      { icon: "addons", title: "Add-ons de Bedrock desde CurseForge", text: "Add-ons, texturas, mapas, skins y scripts en un clic o desde tus archivos, a elegir por mundo." },
      { icon: "rust", title: "Minecraft Rust (Horizon)", text: "Con su propia tarjeta en el cliente y mods, shaders y paquetes de recursos de Horizon para descargar." },
      { icon: "modpacks", title: "Modpacks de Bedrock y Rust", text: "Crea tu propio modpack de Bedrock o Rust en el launcher y el cliente." },
      { icon: "import", title: "Importa desde más sitios", text: "Más launchers, clientes como Lunar, Feather y Laby, o cualquier carpeta que elijas." },
      { icon: "discord", title: "Estado de Discord más claro", text: "Muestra el servidor o Single Player mientras juegas, y tu modpack cuando estás en el launcher." },
      { icon: "look", title: "Nueva pantalla de bienvenida", text: "Elige idioma, tema, color y habitación, y haz un breve recorrido." },
    ],
    note: "El cliente de Bedrock es nuevo: algunas funciones pueden fallar tras una actualización del juego hasta que se actualice el cliente, y algunos servidores pueden bloquear clientes modificados.",
    faq: [
      { q: "¿Es compatible con Minecraft Bedrock?", a: "Sí. Desde la 1.5.0 puedes iniciar Bedrock desde el launcher con Zo7al Client e instalar add-ons de CurseForge en un clic. Bedrock con el cliente es solo para Windows. En el móvil se abre el juego que instalaste; Linux y Mac no son compatibles." },
      { q: "¿Qué es Minecraft Rust (Horizon)?", a: "Horizon tiene su propia tarjeta en el cliente y el launcher lo instala con mods, shaders y paquetes. No incluye repeticiones, chat de voz ni amigos." },
    ],
  },
  fr: {
    title: "Bedrock est arrivé",
    text: "Java et Bedrock dans le même launcher, avec en plus Minecraft Rust (Horizon).",
    bedrock: {
      title: "Minecraft Bedrock dans Zo7al Client",
      text: "Lancez Bedrock depuis le launcher avec tout le style Zo7al : menu principal, menu pause, écrans de chargement et menu des mods avec Maj droite.",
      groups: [
        { title: "HUD", text: "FPS, CPS, touches, armure, coordonnées et ping, à déplacer, redimensionner et recolorer." },
        { title: "Fonctions de Java", text: "Écran F3, zoom, liste Tab et limites des chunks." },
        { title: "PvP", text: "Toggle Sprint, freelook, combo, portée, viseur et hitbox." },
        { title: "Visuels", text: "Fullbright, flou de mouvement, brouillard, feu bas et heure du jour." },
        { title: "Carte", text: "Mini-carte, grande carte, grottes et points de repère." },
        { title: "Vidéo", text: "Enregistrez, gardez les dernières secondes et coupez vos clips en jeu." },
      ],
    },
    cards: [
      { icon: "addons", title: "Add-ons Bedrock depuis CurseForge", text: "Add-ons, textures, cartes, skins et scripts en un clic ou depuis vos fichiers, au choix pour chaque monde." },
      { icon: "rust", title: "Minecraft Rust (Horizon)", text: "Sa propre carte dans le client, avec mods, shaders et packs de ressources Horizon à télécharger." },
      { icon: "modpacks", title: "Modpacks Bedrock et Rust", text: "Créez votre modpack Bedrock ou Rust dans le launcher et le client." },
      { icon: "import", title: "Un import plus large", text: "Plus de launchers, des clients comme Lunar, Feather et Laby, ou le dossier de votre choix." },
      { icon: "discord", title: "Un statut Discord plus clair", text: "Affiche le serveur ou Single Player en jeu, et votre modpack dans le launcher." },
      { icon: "look", title: "Un nouvel écran d'accueil", text: "Choisissez langue, thème, couleur et pièce, puis suivez une courte visite." },
    ],
    note: "Le client Bedrock est récent : certaines fonctions peuvent cesser de marcher après une mise à jour du jeu, le temps que le client soit mis à jour, et certains serveurs peuvent bloquer les clients modifiés.",
    faq: [
      { q: "Minecraft Bedrock est-il pris en charge ?", a: "Oui. Depuis la 1.5.0, lancez Bedrock depuis le launcher avec Zo7al Client et installez des add-ons CurseForge en un clic. Bedrock avec le client est réservé à Windows. Sur téléphone, c'est votre jeu installé qui s'ouvre ; Linux et Mac ne sont pas pris en charge." },
      { q: "Qu'est-ce que Minecraft Rust (Horizon) ?", a: "Horizon a sa propre carte dans le client et le launcher l'installe avec mods, shaders et packs. Replay, chat vocal et amis n'y sont pas disponibles." },
    ],
  },
  pt: {
    title: "O Bedrock chegou",
    text: "Java e Bedrock no mesmo launcher, além do Minecraft Rust (Horizon).",
    bedrock: {
      title: "Minecraft Bedrock no Zo7al Client",
      text: "Inicie o Bedrock direto do launcher com todo o visual Zo7al: menu principal, menu de pausa, telas de carregamento e menu de mods no Shift direito.",
      groups: [
        { title: "HUD", text: "FPS, CPS, teclas, armadura, coordenadas e ping. Mova, redimensione e mude a cor de cada um." },
        { title: "Recursos do Java", text: "Tela F3, zoom, lista Tab e bordas de chunks." },
        { title: "PvP", text: "Toggle Sprint, freelook, combo, alcance, mira e hitboxes." },
        { title: "Visual", text: "Fullbright, desfoque de movimento, neblina, fogo baixo e hora do dia." },
        { title: "Mapa", text: "Minimapa, mapa grande, cavernas e pontos de referência." },
        { title: "Vídeo", text: "Grave, salve os últimos segundos e corte clipes dentro do jogo." },
      ],
    },
    cards: [
      { icon: "addons", title: "Add-ons de Bedrock do CurseForge", text: "Add-ons, texturas, mapas, skins e scripts em um clique ou dos seus arquivos, escolhidos por mundo." },
      { icon: "rust", title: "Minecraft Rust (Horizon)", text: "Com seu próprio cartão no cliente e mods, shaders e pacotes de recursos do Horizon para baixar." },
      { icon: "modpacks", title: "Modpacks de Bedrock e Rust", text: "Crie seu modpack de Bedrock ou Rust no launcher e no cliente." },
      { icon: "import", title: "Importe de mais lugares", text: "Mais launchers, clientes como Lunar, Feather e Laby, ou qualquer pasta que você escolher." },
      { icon: "discord", title: "Status do Discord mais claro", text: "Mostra o servidor ou Single Player enquanto você joga, e seu modpack quando está no launcher." },
      { icon: "look", title: "Nova tela de boas-vindas", text: "Escolha idioma, tema, cor e quarto, e faça um tour rápido." },
    ],
    note: "O cliente de Bedrock é novo: alguns recursos podem parar após uma atualização do jogo até o cliente ser atualizado, e alguns servidores podem bloquear clientes modificados.",
    faq: [
      { q: "Tem suporte ao Minecraft Bedrock?", a: "Sim. Desde a 1.5.0 você inicia o Bedrock pelo launcher com o Zo7al Client e instala add-ons do CurseForge em um clique. Bedrock com o cliente é só no Windows. No celular abre o jogo que você instalou; Linux e Mac não são compatíveis." },
      { q: "O que é o Minecraft Rust (Horizon)?", a: "O Horizon tem seu próprio cartão no cliente e o launcher o instala com mods, shaders e pacotes. Replay, chat de voz e amigos não estão disponíveis nele." },
    ],
  },
  tr: {
    title: "Bedrock geldi",
    text: "Java ve Bedrock aynı launcher'da, üstelik Minecraft Rust (Horizon) ile birlikte.",
    bedrock: {
      title: "Zo7al Client'ta Minecraft Bedrock",
      text: "Bedrock'u doğrudan launcher'dan, tam Zo7al görünümüyle başlat: ana menü, duraklatma menüsü, yükleme ekranları ve sağ Shift ile açılan mod menüsü.",
      groups: [
        { title: "HUD", text: "FPS, CPS, tuşlar, zırh, koordinatlar ve ping. Her birini taşı, boyutlandır, renklendir." },
        { title: "Java özellikleri", text: "F3 ekranı, yakınlaştırma, Tab listesi ve chunk sınırları." },
        { title: "PvP", text: "Toggle Sprint, freelook, kombo, menzil, nişangâh ve hitbox'lar." },
        { title: "Görsellik", text: "Fullbright, hareket bulanıklığı, sis, alçak ateş ve günün saati." },
        { title: "Harita", text: "Mini harita, büyük harita, mağaralar ve yol noktaları." },
        { title: "Video", text: "Kaydet, son saniyeleri sakla ve klipleri oyun içinde kırp." },
      ],
    },
    cards: [
      { icon: "addons", title: "CurseForge'dan Bedrock eklentileri", text: "Eklenti, doku, harita, skin ve betikler tek tıkla ya da kendi dosyalarından, her dünya için ayrı." },
      { icon: "rust", title: "Minecraft Rust (Horizon)", text: "Client'ta kendi kartı var; Horizon modları, shader'ları ve kaynak paketleri indirilmeye hazır." },
      { icon: "modpacks", title: "Bedrock ve Rust mod paketleri", text: "Launcher'da ve client'ta kendi Bedrock veya Rust mod paketini oluştur." },
      { icon: "import", title: "Daha fazla yerden aktarım", text: "Daha çok launcher, Lunar, Feather ve Laby gibi client'lar ya da seçtiğin herhangi bir klasör." },
      { icon: "discord", title: "Daha net Discord durumu", text: "Oynarken sunucu adını veya Single Player'ı, launcher'dayken mod paketini gösterir." },
      { icon: "look", title: "Yeni karşılama ekranı", text: "Dilini, temanı, rengini ve odanı seç, ardından kısa tura katıl." },
    ],
    note: "Bedrock client'ı yeni: oyun güncellemelerinden sonra bazı özellikler client güncellenene kadar çalışmayabilir ve bazı sunucular değiştirilmiş client'ları engelleyebilir.",
    faq: [
      { q: "Minecraft Bedrock destekleniyor mu?", a: "Evet. 1.5.0'dan itibaren Bedrock'u Zo7al Client ile launcher'dan başlatabilir, CurseForge eklentilerini tek tıkla kurabilirsin. Client ile Bedrock yalnızca Windows'ta. Telefonlar kurduğun oyunu açar; Linux ve Mac desteklenmiyor." },
      { q: "Minecraft Rust (Horizon) nedir?", a: "Horizon'un client'ta kendi kartı var; launcher onu mod, shader ve paketlerle kurar. Replay, sesli sohbet ve arkadaşlar bu sürümde yok." },
    ],
  },
  ja: {
    title: "Bedrockが登場",
    text: "JavaもBedrockも同じランチャーから。Minecraft Rust（Horizon）にも対応。",
    bedrock: {
      title: "Zo7al ClientでMinecraft Bedrock",
      text: "ランチャーからBedrockを直接起動。メインメニュー、ポーズメニュー、ロード画面、右Shiftで開くMODメニューまで、すべてZo7alデザインです。",
      groups: [
        { title: "HUD", text: "FPS、CPS、キー入力、防具、座標、Ping。位置・サイズ・色を自由に変更。" },
        { title: "Javaの機能", text: "F3画面、ズーム、Tabリスト、チャンク境界。" },
        { title: "PvP", text: "Toggle Sprint、フリールック、コンボ、リーチ、クロスヘア、ヒットボックス。" },
        { title: "ビジュアル", text: "フルブライト、モーションブラー、霧、低い炎、時刻の変更。" },
        { title: "マップ", text: "ミニマップ、全体マップ、洞窟、ウェイポイント。" },
        { title: "動画", text: "録画、直前の数秒の保存、ゲーム内でのクリップ編集。" },
      ],
    },
    cards: [
      { icon: "addons", title: "CurseForgeのBedrockアドオン", text: "アドオン、テクスチャ、マップ、スキン、スクリプトをワンクリックまたは手元のファイルから導入。ワールドごとに選択可能。" },
      { icon: "rust", title: "Minecraft Rust（Horizon）", text: "クライアントに専用カードを用意。Horizon用のMOD、シェーダー、リソースパックをすぐにダウンロード。" },
      { icon: "modpacks", title: "BedrockとRustのMODパック", text: "ランチャーとクライアントで自分だけのMODパックを作成。" },
      { icon: "import", title: "より多くの移行元に対応", text: "対応ランチャーを拡大。Lunar、Feather、Labyなどのクライアントや任意のフォルダーからも。" },
      { icon: "discord", title: "わかりやすいDiscordステータス", text: "プレイ中はサーバー名またはSingle Player、ランチャーではMODパックを表示。" },
      { icon: "look", title: "新しいウェルカム画面", text: "言語、テーマ、カラー、部屋を選んで、短いツアーへ。" },
    ],
    note: "Bedrockクライアントは新しい機能です。ゲームの更新後、クライアントが更新されるまで一部の機能が使えない場合があります。また、改造クライアントを禁止しているサーバーもあります。",
    faq: [
      { q: "Minecraft Bedrockに対応していますか？", a: "はい。1.5.0からZo7al Client付きでBedrockをランチャーから起動でき、CurseForgeのアドオンもワンクリックで導入できます。クライアント付きのBedrockはWindows専用です。スマホではインストール済みのゲームが開き、LinuxとMacは非対応です。" },
      { q: "Minecraft Rust（Horizon）とは？", a: "Horizonはクライアントに専用カードがあり、ランチャーがMOD、シェーダー、パックとともに導入します。リプレイ、ボイスチャット、フレンド機能は利用できません。" },
    ],
  },
  ko: {
    title: "Bedrock이 도착했습니다",
    text: "Java와 Bedrock을 하나의 런처에서, Minecraft Rust(Horizon)까지.",
    bedrock: {
      title: "Zo7al Client로 즐기는 Minecraft Bedrock",
      text: "런처에서 Bedrock을 바로 실행하세요. 메인 메뉴, 일시정지 메뉴, 로딩 화면, 오른쪽 Shift로 여는 모드 메뉴까지 모두 Zo7al 디자인입니다.",
      groups: [
        { title: "HUD", text: "FPS, CPS, 키 입력, 갑옷, 좌표, 핑. 위치, 크기, 색상을 자유롭게 변경." },
        { title: "Java 기능", text: "F3 화면, 줌, Tab 목록, 청크 경계." },
        { title: "PvP", text: "Toggle Sprint, 프리룩, 콤보, 리치, 조준점, 히트박스." },
        { title: "비주얼", text: "풀브라이트, 모션 블러, 안개, 낮은 불, 시간대." },
        { title: "지도", text: "미니맵, 큰 지도, 동굴, 웨이포인트." },
        { title: "영상", text: "녹화, 마지막 몇 초 저장, 게임 내 클립 자르기." },
      ],
    },
    cards: [
      { icon: "addons", title: "CurseForge의 Bedrock 애드온", text: "애드온, 텍스처, 맵, 스킨, 스크립트를 클릭 한 번 또는 내 파일로 설치하고 월드별로 선택." },
      { icon: "rust", title: "Minecraft Rust(Horizon)", text: "클라이언트에 전용 카드가 있으며 Horizon 모드, 셰이더, 리소스 팩을 바로 다운로드." },
      { icon: "modpacks", title: "Bedrock 및 Rust 모드팩", text: "런처와 클라이언트에서 나만의 Bedrock 또는 Rust 모드팩을 만드세요." },
      { icon: "import", title: "더 넓어진 가져오기", text: "더 많은 런처, Lunar·Feather·Laby 같은 클라이언트, 원하는 폴더까지 지원." },
      { icon: "discord", title: "더 명확한 Discord 상태", text: "플레이 중에는 서버 이름이나 Single Player를, 런처에서는 모드팩을 표시." },
      { icon: "look", title: "새로운 환영 화면", text: "언어, 테마, 색상, 방을 고르고 짧은 둘러보기를 시작하세요." },
    ],
    note: "Bedrock 클라이언트는 새로운 기능입니다. 게임 업데이트 후 클라이언트가 업데이트될 때까지 일부 기능이 작동하지 않을 수 있으며, 일부 서버는 수정된 클라이언트를 차단할 수 있습니다.",
    faq: [
      { q: "Minecraft Bedrock을 지원하나요?", a: "네. 1.5.0부터 런처에서 Zo7al Client와 함께 Bedrock을 실행하고 CurseForge 애드온을 클릭 한 번으로 설치할 수 있습니다. 클라이언트가 포함된 Bedrock은 Windows 전용입니다. 휴대폰에서는 설치된 게임이 열리고, Linux와 Mac은 지원하지 않습니다." },
      { q: "Minecraft Rust(Horizon)란 무엇인가요?", a: "Horizon은 클라이언트에 전용 카드가 있으며 런처가 모드, 셰이더, 팩과 함께 설치합니다. 리플레이, 음성 채팅, 친구 기능은 제공되지 않습니다." },
    ],
  },
  zh: {
    title: "基岩版来了",
    text: "Java 版与基岩版同在一个启动器，还有 Minecraft Rust（Horizon）。",
    bedrock: {
      title: "Zo7al Client 中的 Minecraft 基岩版",
      text: "直接从启动器启动基岩版，享受完整的 Zo7al 风格：主菜单、暂停菜单、加载界面，以及按右 Shift 打开的模组菜单。",
      groups: [
        { title: "HUD", text: "FPS、CPS、按键、护甲、坐标和延迟，可移动、缩放和改色。" },
        { title: "Java 版功能", text: "F3 界面、缩放、Tab 列表和区块边界。" },
        { title: "PvP", text: "Toggle Sprint、自由视角、连击、攻击距离、准星和碰撞箱。" },
        { title: "视觉效果", text: "全亮、动态模糊、雾、低火焰和时间调整。" },
        { title: "地图", text: "小地图、大地图、洞穴和路径点。" },
        { title: "视频", text: "录制、保存最后几秒，并在游戏内剪辑片段。" },
      ],
    },
    cards: [
      { icon: "addons", title: "来自 CurseForge 的基岩版附加包", text: "附加包、材质、地图、皮肤和脚本一键安装，也可使用本地文件，并按世界分别选择。" },
      { icon: "rust", title: "Minecraft Rust（Horizon）", text: "在客户端中拥有独立卡片，Horizon 模组、光影和资源包随时可下载。" },
      { icon: "modpacks", title: "基岩版与 Rust 整合包", text: "在启动器和客户端中制作你自己的基岩版或 Rust 整合包。" },
      { icon: "import", title: "更多导入来源", text: "支持更多启动器，Lunar、Feather、Laby 等客户端，以及任意文件夹。" },
      { icon: "discord", title: "更清晰的 Discord 状态", text: "游戏时显示服务器名称或 Single Player，在启动器中显示整合包。" },
      { icon: "look", title: "全新欢迎界面", text: "选择语言、主题、颜色和房间，然后开始简短导览。" },
    ],
    note: "基岩版客户端刚刚推出：游戏更新后，部分功能可能需要等客户端更新才能恢复，部分服务器也可能禁止修改版客户端。",
    faq: [
      { q: "支持 Minecraft 基岩版吗？", a: "支持。从 1.5.0 起，你可以在启动器中通过 Zo7al Client 启动基岩版，并一键安装 CurseForge 附加包。带客户端的基岩版仅限 Windows。手机会打开你已安装的游戏，Linux 和 Mac 不支持。" },
      { q: "什么是 Minecraft Rust（Horizon）？", a: "Horizon 在客户端中有独立卡片，启动器会为你安装它以及模组、光影和资源包。它不支持回放、语音聊天和好友功能。" },
    ],
  },
};
