/** Words of the sections that follow the launcher page's layout. The rest of the page's words are in content.ts. */
import type { LauncherLocale } from "@/components/launcher/content";

type Item = { title: string; text: string };
export type CodeSections = {
  devices: { title: string; text: string; phones: string; computers: string };
  models: string;
  tour: { start: Item; labels: [start: string, ask: string, changes: string, result: string] };
  /** The eyebrow, then a heading for each of content.phone.points. */
  phone: { eyebrow: string; points: [string, string, string] };
  pair: { title: string; text: string; steps: [string, string, string] };
  install: { title: string; windows: string; ios: string; steps: [Item, Item]; model: [string, string]; price: [string, string] };
  cta: Item;
};

export const CODE_SECTIONS: Record<LauncherLocale, CodeSections> = {
  ar: {
    devices: { title: "التطبيق على كمبيوترك، والريموت بجوالك", text: "نفس التطبيق كامل على ويندوز وماك ولينكس، ومعه تطبيق للجوال.", phones: "ريموت للتطبيق اللي على كمبيوترك: تطلب وتوافق وتتابع من أي مكان.", computers: "التطبيق كامل بكل ميزاته، مثل نسخة ويندوز." },
    models: "النماذج",
    tour: { start: { title: "اكتب اللي تبغاه بكلامك", text: "افتح مجلد مشروعك واكتب طلبك، واختر النموذج وطريقة الشغل." }, labels: ["اطلب", "وافق", "راجع", "شوف النتيجة"] },
    phone: { eyebrow: "تطبيق الجوال", points: ["الشغل على كمبيوترك", "رسائل مشفّرة", "بدون إشعارات"] },
    pair: { title: "امسح الرمز، وجوالك جاهز", text: "تربطه مرة وحدة، وبعدها يفتح على محادثاتك على طول.", steps: ["افتح الإعدادات ثم الجوال على كمبيوترك", "امسح الرمز بجوالك", "اطلب ووافق من أي مكان"] },
    install: { title: "ثلاث خطوات وتبدأ", windows: "اضغط تحميل، وبعد ما ينزل الملف شغّله وثبّت التطبيق.", ios: "ملف IPA غير موقّع، فلازم توقّعه بنفسك بحساب Apple حقك.", steps: [{ title: "اربط نموذجك", text: "سجّل دخولك بحسابك، أو حط مفتاحك، أو استخدم Ollama على جهازك." }, { title: "افتح مشروعك واطلب", text: "اختر مجلد المشروع واكتب وش تبغى." }], model: ["النموذج", "حسابك أو مفتاحك"], price: ["السعر", "مجاني"] },
    cta: { title: "جاهز تبدأ؟", text: "حمّل Zo7al Code واطلب أول تعديل." },
  },
  en: {
    devices: { title: "The app on your computer, the remote on your phone", text: "The same full app on Windows, Mac and Linux, with an app for your phone.", phones: "A remote for the app on your computer: ask, approve and follow along from anywhere.", computers: "The full app with every feature, the same as on Windows." },
    models: "Models",
    tour: { start: { title: "Say what you want in your own words", text: "Open your project folder, write your request, and pick the model and how it works." }, labels: ["Ask", "Approve", "Review", "See the result"] },
    phone: { eyebrow: "Phone app", points: ["The work stays on your computer", "Encrypted messages", "No notifications"] },
    pair: { title: "Scan the code, and your phone is ready", text: "You pair it once. After that it opens straight on your chats.", steps: ["Open Settings, then Phone, on your computer", "Scan the code with your phone", "Ask and approve from anywhere"] },
    install: { title: "Three steps and you're coding", windows: "Press download, then run the file and install the app.", ios: "The IPA is unsigned, so you have to sign it yourself with your own Apple account.", steps: [{ title: "Connect a model", text: "Sign in with your account, add your key, or use Ollama on your computer." }, { title: "Open a project and ask", text: "Pick the project folder and write what you want." }], model: ["Model", "Your account or key"], price: ["Price", "Free"] },
    cta: { title: "Ready to start?", text: "Download Zo7al Code and ask for your first change." },
  },
  de: {
    devices: { title: "Die App am Computer, die Fernbedienung am Handy", text: "Dieselbe vollständige App für Windows, Mac und Linux, dazu eine App fürs Handy.", phones: "Eine Fernbedienung für die App auf deinem Computer: von überall fragen, genehmigen und zusehen.", computers: "Die vollständige App mit allen Funktionen, genau wie unter Windows." },
    models: "Modelle",
    tour: { start: { title: "Sag in deinen Worten, was du willst", text: "Öffne deinen Projektordner, schreib deine Anfrage und wähle Modell und Arbeitsweise." }, labels: ["Fragen", "Genehmigen", "Prüfen", "Ergebnis sehen"] },
    phone: { eyebrow: "Handy-App", points: ["Gearbeitet wird am Computer", "Verschlüsselte Nachrichten", "Keine Mitteilungen"] },
    pair: { title: "Code scannen, Handy bereit", text: "Du koppelst es einmal. Danach öffnet es direkt deine Chats.", steps: ["Am Computer Einstellungen und dann Handy öffnen", "Den Code mit dem Handy scannen", "Von überall fragen und genehmigen"] },
    install: { title: "Drei Schritte, dann geht es los", windows: "Lade die Datei herunter, starte sie und installiere die App.", ios: "Die IPA ist nicht signiert. Du musst sie selbst mit deinem Apple-Konto signieren.", steps: [{ title: "Modell verbinden", text: "Melde dich mit deinem Konto an, trag deinen Schlüssel ein oder nutze Ollama auf deinem Computer." }, { title: "Projekt öffnen und fragen", text: "Wähle den Projektordner und schreib, was du willst." }], model: ["Modell", "Dein Konto oder Schlüssel"], price: ["Preis", "Kostenlos"] },
    cta: { title: "Bereit?", text: "Lade Zo7al Code und bitte um deine erste Änderung." },
  },
  es: {
    devices: { title: "La app en tu ordenador, el mando en tu móvil", text: "La misma app completa en Windows, Mac y Linux, con una app para el móvil.", phones: "Un mando a distancia de la app de tu ordenador: pide, aprueba y sigue el trabajo desde cualquier lugar.", computers: "La app completa con todas sus funciones, igual que en Windows." },
    models: "Modelos",
    tour: { start: { title: "Di lo que quieres con tus palabras", text: "Abre la carpeta de tu proyecto, escribe tu petición y elige el modelo y la forma de trabajar." }, labels: ["Pide", "Aprueba", "Revisa", "Mira el resultado"] },
    phone: { eyebrow: "App móvil", points: ["El trabajo ocurre en tu ordenador", "Mensajes cifrados", "Sin notificaciones"] },
    pair: { title: "Escanea el código y el móvil está listo", text: "Lo vinculas una sola vez. Después se abre directamente en tus chats.", steps: ["Abre Ajustes y luego Móvil en tu ordenador", "Escanea el código con el móvil", "Pide y aprueba desde cualquier lugar"] },
    install: { title: "Tres pasos y a programar", windows: "Pulsa descargar, abre el archivo e instala la app.", ios: "El IPA no está firmado: tienes que firmarlo tú con tu cuenta de Apple.", steps: [{ title: "Conecta un modelo", text: "Inicia sesión con tu cuenta, añade tu clave o usa Ollama en tu ordenador." }, { title: "Abre un proyecto y pide", text: "Elige la carpeta del proyecto y escribe lo que quieres." }], model: ["Modelo", "Tu cuenta o clave"], price: ["Precio", "Gratis"] },
    cta: { title: "¿Listo para empezar?", text: "Descarga Zo7al Code y pide tu primer cambio." },
  },
  fr: {
    devices: { title: "L’application sur l’ordinateur, la télécommande sur le téléphone", text: "La même application complète sur Windows, Mac et Linux, avec une application pour le téléphone.", phones: "Une télécommande pour l’application de votre ordinateur : demandez, validez et suivez de n’importe où.", computers: "L’application complète avec toutes ses fonctions, comme sur Windows." },
    models: "Modèles",
    tour: { start: { title: "Dites ce que vous voulez avec vos mots", text: "Ouvrez le dossier de votre projet, écrivez votre demande, puis choisissez le modèle et la façon de travailler." }, labels: ["Demander", "Valider", "Relire", "Voir le résultat"] },
    phone: { eyebrow: "Application mobile", points: ["Le travail reste sur l’ordinateur", "Messages chiffrés", "Pas de notifications"] },
    pair: { title: "Scannez le code, votre téléphone est prêt", text: "Vous l’associez une seule fois. Ensuite, il s’ouvre directement sur vos discussions.", steps: ["Ouvrez Réglages puis Téléphone sur l’ordinateur", "Scannez le code avec le téléphone", "Demandez et validez de n’importe où"] },
    install: { title: "Trois étapes et c’est parti", windows: "Téléchargez le fichier, lancez-le et installez l’application.", ios: "Le fichier IPA n’est pas signé : vous devez le signer avec votre compte Apple.", steps: [{ title: "Connectez un modèle", text: "Connectez votre compte, ajoutez votre clé ou utilisez Ollama sur votre ordinateur." }, { title: "Ouvrez un projet et demandez", text: "Choisissez le dossier du projet et écrivez ce que vous voulez." }], model: ["Modèle", "Votre compte ou clé"], price: ["Prix", "Gratuit"] },
    cta: { title: "On commence ?", text: "Téléchargez Zo7al Code et demandez votre première modification." },
  },
  pt: {
    devices: { title: "O app no computador, o controle no celular", text: "O mesmo app completo no Windows, Mac e Linux, com um app para o celular.", phones: "Um controle remoto do app no seu computador: peça, aprove e acompanhe de qualquer lugar.", computers: "O app completo com todos os recursos, igual ao do Windows." },
    models: "Modelos",
    tour: { start: { title: "Diga o que quer com suas palavras", text: "Abra a pasta do projeto, escreva seu pedido e escolha o modelo e o jeito de trabalhar." }, labels: ["Peça", "Aprove", "Revise", "Veja o resultado"] },
    phone: { eyebrow: "App do celular", points: ["O trabalho fica no computador", "Mensagens criptografadas", "Sem notificações"] },
    pair: { title: "Escaneie o código e o celular está pronto", text: "Você conecta uma vez só. Depois ele abre direto nas suas conversas.", steps: ["Abra Configurações e depois Celular no computador", "Escaneie o código com o celular", "Peça e aprove de qualquer lugar"] },
    install: { title: "Três passos e pronto", windows: "Clique em baixar, abra o arquivo e instale o app.", ios: "O IPA não é assinado: você precisa assiná-lo com a sua conta Apple.", steps: [{ title: "Conecte um modelo", text: "Entre com sua conta, adicione sua chave ou use o Ollama no seu computador." }, { title: "Abra um projeto e peça", text: "Escolha a pasta do projeto e escreva o que você quer." }], model: ["Modelo", "Sua conta ou chave"], price: ["Preço", "Grátis"] },
    cta: { title: "Pronto para começar?", text: "Baixe o Zo7al Code e peça sua primeira alteração." },
  },
  tr: {
    devices: { title: "Uygulama bilgisayarında, kumanda telefonunda", text: "Windows, Mac ve Linux’ta aynı tam uygulama, yanında bir telefon uygulaması.", phones: "Bilgisayarındaki uygulamanın kumandası: her yerden iste, onayla ve izle.", computers: "Windows’taki gibi bütün özellikleriyle tam uygulama." },
    models: "Modeller",
    tour: { start: { title: "Ne istediğini kendi sözlerinle yaz", text: "Proje klasörünü aç, isteğini yaz, modeli ve çalışma şeklini seç." }, labels: ["İste", "Onayla", "İncele", "Sonucu gör"] },
    phone: { eyebrow: "Telefon uygulaması", points: ["İş bilgisayarında yapılır", "Şifreli mesajlar", "Bildirim yok"] },
    pair: { title: "Kodu tara, telefonun hazır", text: "Bir kez eşleştirirsin. Sonra doğrudan sohbetlerinle açılır.", steps: ["Bilgisayarda Ayarlar’ı, sonra Telefon’u aç", "Kodu telefonunla tara", "Her yerden iste ve onayla"] },
    install: { title: "Üç adımda başla", windows: "İndir’e bas, inen dosyayı çalıştır ve uygulamayı kur.", ios: "IPA imzasızdır; kendi Apple hesabınla imzalaman gerekir.", steps: [{ title: "Modelini bağla", text: "Hesabınla giriş yap, anahtarını ekle ya da bilgisayarında Ollama kullan." }, { title: "Projeni aç ve iste", text: "Proje klasörünü seç ve ne istediğini yaz." }], model: ["Model", "Hesabın veya anahtarın"], price: ["Fiyat", "Ücretsiz"] },
    cta: { title: "Başlamaya hazır mısın?", text: "Zo7al Code’u indir ve ilk değişikliğini iste." },
  },
  ja: {
    devices: { title: "アプリはパソコンに、リモコンはスマホに", text: "Windows、Mac、Linux で同じ完全版のアプリが使えます。スマホ用アプリもあります。", phones: "パソコンのアプリのリモコンです。どこからでも依頼、承認、確認ができます。", computers: "Windows 版と同じ、全機能入りのアプリです。" },
    models: "モデル",
    tour: { start: { title: "やりたいことを自分の言葉で", text: "プロジェクトのフォルダーを開いて依頼を書き、モデルと進め方を選びます。" }, labels: ["依頼", "承認", "確認", "結果を見る"] },
    phone: { eyebrow: "スマホアプリ", points: ["作業はパソコンで", "暗号化されたメッセージ", "通知はありません"] },
    pair: { title: "コードを読み取れば準備完了", text: "ペアリングは一度だけ。次からはすぐにチャットが開きます。", steps: ["パソコンで設定の「スマホ」を開く", "スマホでコードを読み取る", "どこからでも依頼して承認"] },
    install: { title: "3ステップで始められます", windows: "ダウンロードしたファイルを実行して、アプリをインストールします。", ios: "IPA は未署名です。自分の Apple アカウントで署名する必要があります。", steps: [{ title: "モデルをつなぐ", text: "アカウントでログインするか、キーを入れるか、パソコンの Ollama を使います。" }, { title: "プロジェクトを開いて依頼", text: "フォルダーを選び、やりたいことを書きます。" }], model: ["モデル", "自分のアカウントかキー"], price: ["価格", "無料"] },
    cta: { title: "始めませんか？", text: "Zo7al Code をダウンロードして、最初の変更を頼んでみましょう。" },
  },
  ko: {
    devices: { title: "앱은 컴퓨터에, 리모컨은 휴대폰에", text: "Windows, Mac, Linux에서 똑같은 전체 앱을 쓰고, 휴대폰용 앱도 있습니다.", phones: "컴퓨터에 있는 앱의 리모컨입니다. 어디서든 요청하고, 승인하고, 지켜보세요.", computers: "Windows와 똑같이 모든 기능이 들어 있는 앱입니다." },
    models: "모델",
    tour: { start: { title: "원하는 것을 편하게 말하세요", text: "프로젝트 폴더를 열고 요청을 쓴 다음, 모델과 작업 방식을 고릅니다." }, labels: ["요청", "승인", "검토", "결과 보기"] },
    phone: { eyebrow: "휴대폰 앱", points: ["작업은 컴퓨터에서", "암호화된 메시지", "알림 없음"] },
    pair: { title: "코드를 스캔하면 준비 끝", text: "한 번만 연결하면 됩니다. 그다음부터는 바로 대화가 열립니다.", steps: ["컴퓨터에서 설정의 휴대폰 열기", "휴대폰으로 코드 스캔하기", "어디서든 요청하고 승인하기"] },
    install: { title: "세 단계면 시작합니다", windows: "다운로드한 파일을 실행해 앱을 설치하세요.", ios: "IPA는 서명되지 않았습니다. 본인의 Apple 계정으로 직접 서명해야 합니다.", steps: [{ title: "모델 연결", text: "계정으로 로그인하거나, 키를 넣거나, 컴퓨터의 Ollama를 사용하세요." }, { title: "프로젝트를 열고 요청", text: "프로젝트 폴더를 고르고 원하는 것을 쓰세요." }], model: ["모델", "내 계정 또는 키"], price: ["가격", "무료"] },
    cta: { title: "시작해 볼까요?", text: "Zo7al Code를 받고 첫 변경을 요청해 보세요." },
  },
  zh: {
    devices: { title: "应用在电脑上，遥控器在手机上", text: "Windows、Mac 和 Linux 上是同样的完整应用，另有手机应用。", phones: "电脑端应用的遥控器：在任何地方提要求、批准和查看进度。", computers: "功能齐全的完整应用，与 Windows 版相同。" },
    models: "模型",
    tour: { start: { title: "用自己的话说出需求", text: "打开项目文件夹，写下要求，再选择模型和工作方式。" }, labels: ["提要求", "批准", "检查", "看结果"] },
    phone: { eyebrow: "手机应用", points: ["工作在电脑上进行", "消息已加密", "没有通知"] },
    pair: { title: "扫一下码，手机就绪", text: "只需配对一次，之后打开就是你的对话。", steps: ["在电脑上打开设置，再打开手机", "用手机扫码", "随时随地提要求和批准"] },
    install: { title: "三步开始", windows: "点击下载，运行文件并安装应用。", ios: "IPA 未签名，需要用你自己的 Apple 账号签名。", steps: [{ title: "连接模型", text: "登录你的账号、填入密钥，或使用电脑上的 Ollama。" }, { title: "打开项目并提要求", text: "选择项目文件夹，写下你想要的。" }], model: ["模型", "你的账号或密钥"], price: ["价格", "免费"] },
    cta: { title: "准备好了吗？", text: "下载 Zo7al Code，提出你的第一个修改。" },
  },
};
