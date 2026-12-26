/** Words of the Zo7al Code page, in every language of the site. */
import type { LauncherLocale } from "@/components/launcher/content";
import type { Platform } from "@/components/launcher/releases";

type Item = { title: string; text: string };
export type CodeContent = {
  description: string;
  text: string;
  look: string;
  video: string;
  request: string;
  /** One request, start to finish: it asks, it shows every line, it opens the result. */
  steps: { ask: Item; changes: Item; result: Item };
  models: Item & { signIn: string; keys: string; own: string; free: string };
  phone: Item & { points: string[] };
  more: { title: string; items: Item[] };
  install: { title: string; requirement: Record<Platform, string>; unsigned: string };
  faq: { title: string; items: { q: string; a: string }[] };
  credit: string;
};

export const CODE_REPO = "https://github.com/iiZo7al/zo7al-code";
export const CODE_ASSETS = "/assets/code";

const ar: CodeContent = {
  description: "تطبيق برمجة بالذكاء الاصطناعي، عربي كامل ومجاني. يقرأ مشروعك ويعدّل ويشغّل، وتتحكم فيه من جوالك.",
  text: "افتح مجلد مشروعك واطلب بالعربي أو الإنجليزي. يقرأ ويعدّل ويشغّل ويصلّح، وأنت توافق على كل خطوة.",
  look: "شوف كيف يشتغل",
  video: "إعلان Zo7al Code",
  request: "سوي صفحة منيو بنفس شكل الموقع، وحط رابطها في الرئيسية",
  steps: {
    ask: { title: "يستأذنك قبل ما يعدّل", text: "تشوف الملف اللي بيكتبه كامل، وتسمح أو ترفض أو تقول له وش يسوي بدالها. وإذا وثقت فيه، خله يقبل التعديلات لحاله." },
    changes: { title: "كل سطر تغيّر قدامك", text: "الجديد بالأخضر والمحذوف بالأحمر. وزر «رجّع كل شيء» يرجع ملفاتك مثل ما كانت، حتى لو مشروعك بدون Git." },
    result: { title: "والنتيجة بجنب المحادثة", text: "الموقع يفتح داخل التطبيق، ومعه الملفات ومحرر وتيرمنال وGit، كل واحد في تبويب." },
  },
  models: { title: "بحسابك أو بمفتاحك", text: "التطبيق مجاني. استخدام النماذج على اشتراكك أو مفتاحك عند كل شركة.", signIn: "تسجيل دخول", keys: "مفاتيح API", own: "على جهازك", free: "Claude Code يتثبت بزر من داخل التطبيق، وتستخدمه بحسابك." },
  phone: { title: "كمّل من جوالك", text: "تطبيق الجوال ريموت للتطبيق اللي على كمبيوترك. امسح الرمز مرة وحدة، وبعدها اطلب ووافق وتابع من أي مكان.", points: ["الشغل كله يصير على كمبيوترك، فخله شغال والتطبيق مفتوح.", "الرسائل مشفّرة بين جوالك وكمبيوترك، والخادم اللي بينهم ما يقدر يقراها.", "ما فيه إشعارات والتطبيق مقفل. افتحه تشوف وش صار."] },
  more: { title: "وفيه بعد", items: [
    { title: "خطة أول", text: "يقرأ ويخطط بدون ما يلمس ملف، وتنفذ الخطة بضغطة." },
    { title: "أكثر من محادثة مع بعض", text: "كل وحدة على نسخة لحالها من المشروع، وتدمج اللي يعجبك." },
    { title: "قارن النماذج", text: "نفس الطلب لأكثر من نموذج، وتختار أحسن نتيجة." },
    { title: "مهارات وMCP", text: "ابحث في skills.sh وركّب من داخل التطبيق، ومعها نتيجة فحص الأمان." },
    { title: "مهام مجدولة", text: "طلب يتكرر كل يوم أو كل أسبوع والتطبيق مفتوح." },
    { title: "ثيم على ذوقك", text: "اكتب ‎/theme‎ ووصف الشكل، والذكاء الاصطناعي يصممه." },
  ] },
  install: { title: "نزّله على جهازك", requirement: { windows: "Windows 10 أو أحدث، 64 بت", mac: "macOS 11 أو أحدث", linux: "توزيعة 64 بت، ملف AppImage أو deb", android: "Android 9 أو أحدث. ريموت للكمبيوتر", ios: "iOS 16 أو أحدث. ريموت للكمبيوتر، ويحتاج توقيع بحساب Apple حقك" }, unsigned: "التطبيق بدون شهادات مدفوعة، فممكن يحذرك ويندوز أو الماك أول مرة. ونسخ الماك والآيفون انبنت بدون ما نجربها على جهاز حقيقي للحين." },
  faq: { title: "أسئلة", items: [
    { q: "هل هو مجاني؟", a: "إيه، التطبيق مجاني. اللي ممكن تدفع له هو الشركة صاحبة النموذج، حسب اشتراكك أو مفتاحك. وOllama يشتغل على جهازك بدون اشتراك." },
    { q: "لازم أعرف أبرمج؟", a: "لا. تكتب اللي تبغاه بكلامك وتشوف النتيجة قدامك. بس راجع التعديلات، لأن أي نموذج ممكن يغلط." },
    { q: "وين تروح ملفاتي؟", a: "تبقى على جهازك. اللي يحتاجه النموذج من مشروعك يروح للشركة اللي اخترتها، مثل أي أداة برمجة بالذكاء الاصطناعي." },
    { q: "هل الجوال يبرمج لحاله؟", a: "لا، هو ريموت. لازم التطبيق يكون مفتوح على كمبيوترك." },
  ] },
  credit: "يشتغل على محرك OpenCode مفتوح المصدر (MIT). مستقل، وما له علاقة بـ OpenCode ولا OpenAI ولا Anthropic ولا Google ولا أي شركة مذكورة هنا.",
};

const en: CodeContent = {
  description: "A free AI coding app. It reads, edits and runs your project, and you can steer it from your phone.",
  text: "Open your project folder and ask in plain words. It reads, edits, runs and fixes, and you approve every step.",
  look: "See how it works",
  video: "Zo7al Code trailer",
  request: "Make a menu page that matches the site, and link it from the home page",
  steps: {
    ask: { title: "It asks before it edits", text: "You see the whole file it is about to write, then allow it, refuse it, or tell it what to do instead. Once you trust it, let it accept edits by itself." },
    changes: { title: "Every changed line, in front of you", text: "New lines in green, removed lines in red. Undo all puts your files back as they were, even when the project does not use Git." },
    result: { title: "The result sits beside the chat", text: "Your site opens inside the app, next to the files, an editor, a terminal and Git, each in its own tab." },
  },
  models: { title: "Your account or your key", text: "The app is free. The models run on your own subscription or key with each company.", signIn: "Sign in", keys: "API keys", own: "On your computer", free: "Claude Code installs with one button inside the app and runs with your account." },
  phone: { title: "Carry on from your phone", text: "The phone app is a remote for the app on your computer. Scan the code once, then ask, approve and follow along from anywhere.", points: ["All the work happens on your computer, so leave it on with the app open.", "Messages are encrypted between your phone and your computer. The server between them cannot read them.", "There are no notifications while the phone app is closed. Open it to see what happened."] },
  more: { title: "Also inside", items: [
    { title: "Plan first", text: "It reads and plans without touching a file, and one press carries the plan out." },
    { title: "Several chats at once", text: "Each works in its own copy of the project, and you merge the ones you like." },
    { title: "Compare models", text: "Send one request to several models and keep the best result." },
    { title: "Skills and MCP", text: "Search skills.sh and install from inside the app, with each skill's safety results shown." },
    { title: "Scheduled tasks", text: "A request that repeats every day or week while the app is open." },
    { title: "A theme to your taste", text: "Type /theme, describe the look, and the AI designs it." },
  ] },
  install: { title: "Get it for your device", requirement: { windows: "Windows 10 or newer, 64-bit", mac: "macOS 11 or newer", linux: "64-bit, as an AppImage or a deb", android: "Android 9 or newer. A remote for your computer", ios: "iOS 16 or newer. A remote for your computer, signed with your own Apple account" }, unsigned: "The app has no paid certificates, so Windows or macOS may warn you the first time. The Mac and iPhone builds have not been tried on a real device yet." },
  faq: { title: "Questions", items: [
    { q: "Is it free?", a: "Yes, the app is free. What you may pay for is the model, through your subscription or key with its company. Ollama runs on your own computer without a subscription." },
    { q: "Do I need to know how to code?", a: "No. You describe what you want and see the result beside the chat. Do review the changes, because any model can make mistakes." },
    { q: "Where do my files go?", a: "They stay on your computer. The parts of your project the model needs are sent to the company you chose, as with any AI coding tool." },
    { q: "Does the phone app code by itself?", a: "No, it is a remote. The app has to be open on your computer." },
  ] },
  credit: "Runs on the open-source OpenCode engine (MIT). Independent, and not affiliated with OpenCode, OpenAI, Anthropic, Google or any other company named here.",
};

const de: CodeContent = {
  description: "Eine kostenlose KI-App zum Programmieren. Sie liest, ändert und startet dein Projekt, und du steuerst sie vom Handy aus.",
  text: "Öffne deinen Projektordner und frag in normalen Worten. Die App liest, ändert, startet und repariert, und du genehmigst jeden Schritt.",
  look: "So funktioniert es", video: "Trailer zu Zo7al Code", request: en.request,
  steps: {
    ask: { title: "Sie fragt, bevor sie etwas ändert", text: "Du siehst die ganze Datei, die geschrieben werden soll, und erlaubst sie, lehnst sie ab oder sagst, was stattdessen passieren soll. Wenn du ihr vertraust, darf sie Änderungen selbst übernehmen." },
    changes: { title: "Jede geänderte Zeile vor dir", text: "Neues in Grün, Entferntes in Rot. Mit „Undo all“ sind deine Dateien wieder wie vorher, auch ohne Git." },
    result: { title: "Das Ergebnis neben dem Chat", text: "Deine Website öffnet sich in der App, neben Dateien, Editor, Terminal und Git, jeweils in einem eigenen Tab." },
  },
  models: { title: "Dein Konto oder dein Schlüssel", text: "Die App ist kostenlos. Die Modelle laufen über dein eigenes Abo oder deinen Schlüssel beim jeweiligen Anbieter.", signIn: "Anmelden", keys: "API-Schlüssel", own: "Auf deinem Computer", free: "Claude Code lässt sich mit einem Klick in der App installieren und läuft mit deinem Konto." },
  phone: { title: "Mach am Handy weiter", text: "Die Handy-App ist eine Fernbedienung für die App auf deinem Computer. Einmal den Code scannen, dann von überall fragen, genehmigen und zusehen.", points: ["Die Arbeit läuft auf deinem Computer. Lass ihn an und die App offen.", "Nachrichten sind zwischen Handy und Computer verschlüsselt. Der Server dazwischen kann sie nicht lesen.", "Bei geschlossener Handy-App gibt es keine Mitteilungen. Öffne sie, um den Stand zu sehen."] },
  more: { title: "Außerdem dabei", items: [
    { title: "Erst planen", text: "Sie liest und plant, ohne eine Datei anzufassen. Ein Klick setzt den Plan um." },
    { title: "Mehrere Chats zugleich", text: "Jeder arbeitet in einer eigenen Kopie des Projekts, und du übernimmst, was dir gefällt." },
    { title: "Modelle vergleichen", text: "Schick eine Anfrage an mehrere Modelle und behalte das beste Ergebnis." },
    { title: "Skills und MCP", text: "Durchsuche skills.sh und installiere direkt in der App, samt Ergebnis der Sicherheitsprüfung." },
    { title: "Geplante Aufgaben", text: "Eine Anfrage, die sich täglich oder wöchentlich wiederholt, solange die App offen ist." },
    { title: "Ein Design nach deinem Geschmack", text: "Gib /theme ein, beschreibe den Look, und die KI entwirft ihn." },
  ] },
  install: { title: "Für dein Gerät", requirement: { windows: "Windows 10 oder neuer, 64-Bit", mac: "macOS 11 oder neuer", linux: "64-Bit, als AppImage oder deb", android: "Android 9 oder neuer. Fernbedienung für deinen Computer", ios: "iOS 16 oder neuer. Fernbedienung für deinen Computer, signiert mit deinem Apple-Konto" }, unsigned: "Die App hat keine kostenpflichtigen Zertifikate, deshalb können Windows oder macOS beim ersten Start warnen. Die Versionen für Mac und iPhone wurden noch nicht auf einem echten Gerät getestet." },
  faq: { title: "Fragen", items: [
    { q: "Ist sie kostenlos?", a: "Ja, die App ist kostenlos. Zahlen musst du höchstens für das Modell, über dein Abo oder deinen Schlüssel. Ollama läuft ohne Abo auf deinem Computer." },
    { q: "Muss ich programmieren können?", a: "Nein. Du beschreibst, was du willst, und siehst das Ergebnis neben dem Chat. Prüfe die Änderungen trotzdem, denn jedes Modell kann Fehler machen." },
    { q: "Wohin gehen meine Dateien?", a: "Sie bleiben auf deinem Computer. Was das Modell aus dem Projekt braucht, geht an den Anbieter, den du gewählt hast, wie bei jedem KI-Werkzeug zum Programmieren." },
    { q: "Programmiert die Handy-App allein?", a: "Nein, sie ist eine Fernbedienung. Die App muss auf deinem Computer offen sein." },
  ] },
  credit: "Läuft mit der quelloffenen OpenCode-Engine (MIT). Unabhängig und nicht verbunden mit OpenCode, OpenAI, Anthropic, Google oder anderen hier genannten Firmen.",
};

const es: CodeContent = {
  description: "Una app gratuita para programar con IA. Lee, edita y ejecuta tu proyecto, y la controlas desde el móvil.",
  text: "Abre la carpeta de tu proyecto y pide con tus palabras. Lee, edita, ejecuta y corrige, y tú apruebas cada paso.",
  look: "Mira cómo funciona", video: "Tráiler de Zo7al Code", request: en.request,
  steps: {
    ask: { title: "Pregunta antes de editar", text: "Ves el archivo completo que va a escribir y lo permites, lo rechazas o le dices qué hacer en su lugar. Cuando confíes, deja que acepte los cambios por su cuenta." },
    changes: { title: "Cada línea cambiada, a la vista", text: "Lo nuevo en verde y lo eliminado en rojo. «Undo all» deja tus archivos como estaban, aunque el proyecto no use Git." },
    result: { title: "El resultado, junto al chat", text: "Tu sitio se abre dentro de la app, al lado de los archivos, un editor, una terminal y Git, cada uno en su pestaña." },
  },
  models: { title: "Tu cuenta o tu clave", text: "La app es gratuita. Los modelos funcionan con tu propia suscripción o clave en cada empresa.", signIn: "Iniciar sesión", keys: "Claves API", own: "En tu ordenador", free: "Claude Code se instala con un botón dentro de la app y funciona con tu cuenta." },
  phone: { title: "Sigue desde el móvil", text: "La app móvil es un mando a distancia de la app de tu ordenador. Escanea el código una vez y pide, aprueba y sigue el trabajo desde cualquier lugar.", points: ["Todo el trabajo ocurre en tu ordenador: déjalo encendido y con la app abierta.", "Los mensajes van cifrados entre tu móvil y tu ordenador. El servidor intermedio no puede leerlos.", "No hay notificaciones con la app móvil cerrada. Ábrela para ver qué ha pasado."] },
  more: { title: "También incluye", items: [
    { title: "Primero el plan", text: "Lee y planifica sin tocar ningún archivo, y con un clic ejecuta el plan." },
    { title: "Varios chats a la vez", text: "Cada uno trabaja en su propia copia del proyecto, y tú unes los que te gusten." },
    { title: "Compara modelos", text: "Envía la misma petición a varios modelos y quédate con el mejor resultado." },
    { title: "Skills y MCP", text: "Busca en skills.sh e instala desde la app, con los resultados de seguridad a la vista." },
    { title: "Tareas programadas", text: "Una petición que se repite cada día o cada semana con la app abierta." },
    { title: "Un tema a tu gusto", text: "Escribe /theme, describe el aspecto y la IA lo diseña." },
  ] },
  install: { title: "Descárgala para tu dispositivo", requirement: { windows: "Windows 10 o posterior, 64 bits", mac: "macOS 11 o posterior", linux: "64 bits, en AppImage o deb", android: "Android 9 o posterior. Mando a distancia de tu ordenador", ios: "iOS 16 o posterior. Mando a distancia de tu ordenador, firmado con tu cuenta de Apple" }, unsigned: "La app no tiene certificados de pago, así que Windows o macOS pueden avisarte la primera vez. Las versiones para Mac y iPhone aún no se han probado en un dispositivo real." },
  faq: { title: "Preguntas", items: [
    { q: "¿Es gratis?", a: "Sí, la app es gratuita. Lo que quizá pagues es el modelo, con tu suscripción o clave. Ollama funciona en tu ordenador sin suscripción." },
    { q: "¿Tengo que saber programar?", a: "No. Describes lo que quieres y ves el resultado junto al chat. Aun así, revisa los cambios: cualquier modelo puede equivocarse." },
    { q: "¿Adónde van mis archivos?", a: "Se quedan en tu ordenador. Las partes que necesita el modelo se envían a la empresa que elegiste, como en cualquier herramienta de programación con IA." },
    { q: "¿La app móvil programa sola?", a: "No, es un mando a distancia. La app tiene que estar abierta en tu ordenador." },
  ] },
  credit: "Funciona con el motor de código abierto OpenCode (MIT). Es independiente y no está afiliada a OpenCode, OpenAI, Anthropic, Google ni a ninguna otra empresa mencionada.",
};

const fr: CodeContent = {
  description: "Une application gratuite pour coder avec l’IA. Elle lit, modifie et lance votre projet, et vous la pilotez depuis votre téléphone.",
  text: "Ouvrez le dossier de votre projet et demandez avec vos mots. Elle lit, modifie, lance et corrige, et vous validez chaque étape.",
  look: "Voir comment ça marche", video: "Bande-annonce de Zo7al Code", request: en.request,
  steps: {
    ask: { title: "Elle demande avant de modifier", text: "Vous voyez le fichier entier qu’elle va écrire, puis vous autorisez, refusez ou dites quoi faire à la place. Une fois en confiance, laissez-la accepter les modifications seule." },
    changes: { title: "Chaque ligne modifiée sous vos yeux", text: "Les ajouts en vert, les suppressions en rouge. « Undo all » remet vos fichiers comme avant, même sans Git." },
    result: { title: "Le résultat à côté de la discussion", text: "Votre site s’ouvre dans l’application, près des fichiers, d’un éditeur, d’un terminal et de Git, chacun dans son onglet." },
  },
  models: { title: "Votre compte ou votre clé", text: "L’application est gratuite. Les modèles utilisent votre propre abonnement ou votre clé chez chaque société.", signIn: "Connexion", keys: "Clés API", own: "Sur votre ordinateur", free: "Claude Code s’installe d’un bouton dans l’application et fonctionne avec votre compte." },
  phone: { title: "Continuez sur votre téléphone", text: "L’application mobile est une télécommande pour celle de votre ordinateur. Scannez le code une fois, puis demandez, validez et suivez le travail de n’importe où.", points: ["Tout le travail se fait sur votre ordinateur : laissez-le allumé, application ouverte.", "Les messages sont chiffrés entre votre téléphone et votre ordinateur. Le serveur entre les deux ne peut pas les lire.", "Aucune notification quand l’application mobile est fermée. Ouvrez-la pour voir où ça en est."] },
  more: { title: "Et aussi", items: [
    { title: "Le plan d’abord", text: "Elle lit et prépare un plan sans toucher aux fichiers, puis l’exécute d’un clic." },
    { title: "Plusieurs discussions à la fois", text: "Chacune travaille dans sa propre copie du projet, et vous fusionnez celles qui vous plaisent." },
    { title: "Comparer les modèles", text: "Envoyez une même demande à plusieurs modèles et gardez le meilleur résultat." },
    { title: "Skills et MCP", text: "Cherchez sur skills.sh et installez depuis l’application, résultats de sécurité affichés." },
    { title: "Tâches planifiées", text: "Une demande répétée chaque jour ou chaque semaine tant que l’application est ouverte." },
    { title: "Un thème à votre goût", text: "Tapez /theme, décrivez le style, et l’IA le dessine." },
  ] },
  install: { title: "Pour votre appareil", requirement: { windows: "Windows 10 ou plus récent, 64 bits", mac: "macOS 11 ou plus récent", linux: "64 bits, en AppImage ou deb", android: "Android 9 ou plus récent. Télécommande de votre ordinateur", ios: "iOS 16 ou plus récent. Télécommande de votre ordinateur, signée avec votre compte Apple" }, unsigned: "L’application n’a pas de certificats payants : Windows ou macOS peuvent afficher un avertissement au premier lancement. Les versions Mac et iPhone n’ont pas encore été essayées sur un appareil réel." },
  faq: { title: "Questions", items: [
    { q: "Est-ce gratuit ?", a: "Oui, l’application est gratuite. Seul le modèle peut être payant, via votre abonnement ou votre clé. Ollama tourne sur votre ordinateur sans abonnement." },
    { q: "Faut-il savoir coder ?", a: "Non. Vous décrivez ce que vous voulez et voyez le résultat à côté. Relisez quand même les modifications : tout modèle peut se tromper." },
    { q: "Où vont mes fichiers ?", a: "Ils restent sur votre ordinateur. Les parties dont le modèle a besoin sont envoyées à la société choisie, comme avec tout outil de code par IA." },
    { q: "L’application mobile code-t-elle seule ?", a: "Non, c’est une télécommande. L’application doit être ouverte sur votre ordinateur." },
  ] },
  credit: "Fonctionne avec le moteur libre OpenCode (MIT). Indépendante, sans lien avec OpenCode, OpenAI, Anthropic, Google ni aucune autre société citée ici.",
};

const pt: CodeContent = {
  description: "Um app gratuito para programar com IA. Ele lê, edita e executa seu projeto, e você o controla pelo celular.",
  text: "Abra a pasta do projeto e peça com suas palavras. Ele lê, edita, executa e corrige, e você aprova cada passo.",
  look: "Veja como funciona", video: "Trailer do Zo7al Code", request: en.request,
  steps: {
    ask: { title: "Ele pergunta antes de editar", text: "Você vê o arquivo inteiro que será escrito e permite, recusa ou diz o que fazer no lugar. Quando confiar, deixe que ele aceite as edições sozinho." },
    changes: { title: "Cada linha alterada à sua frente", text: "O que entrou em verde, o que saiu em vermelho. “Undo all” devolve seus arquivos como estavam, mesmo sem Git." },
    result: { title: "O resultado ao lado da conversa", text: "Seu site abre dentro do app, junto dos arquivos, de um editor, de um terminal e do Git, cada um em sua aba." },
  },
  models: { title: "Sua conta ou sua chave", text: "O app é gratuito. Os modelos usam sua própria assinatura ou chave em cada empresa.", signIn: "Entrar com a conta", keys: "Chaves de API", own: "No seu computador", free: "O Claude Code é instalado com um botão dentro do app e funciona com a sua conta." },
  phone: { title: "Continue pelo celular", text: "O app do celular é um controle remoto do app no seu computador. Escaneie o código uma vez e peça, aprove e acompanhe de qualquer lugar.", points: ["Todo o trabalho acontece no computador: deixe-o ligado e com o app aberto.", "As mensagens são criptografadas entre o celular e o computador. O servidor no meio não consegue lê-las.", "Não há notificações com o app do celular fechado. Abra para ver o que aconteceu."] },
  more: { title: "E tem mais", items: [
    { title: "Primeiro o plano", text: "Ele lê e planeja sem tocar em nenhum arquivo, e um clique executa o plano." },
    { title: "Várias conversas ao mesmo tempo", text: "Cada uma trabalha em sua própria cópia do projeto, e você junta as que gostar." },
    { title: "Compare modelos", text: "Envie o mesmo pedido a vários modelos e fique com o melhor resultado." },
    { title: "Skills e MCP", text: "Pesquise no skills.sh e instale pelo app, com os resultados de segurança à vista." },
    { title: "Tarefas agendadas", text: "Um pedido que se repete todo dia ou toda semana com o app aberto." },
    { title: "Um tema do seu jeito", text: "Digite /theme, descreva o visual e a IA desenha." },
  ] },
  install: { title: "Baixe para o seu aparelho", requirement: { windows: "Windows 10 ou mais novo, 64 bits", mac: "macOS 11 ou mais novo", linux: "64 bits, em AppImage ou deb", android: "Android 9 ou mais novo. Controle remoto do seu computador", ios: "iOS 16 ou mais novo. Controle remoto do seu computador, assinado com sua conta Apple" }, unsigned: "O app não tem certificados pagos, então o Windows ou o macOS podem avisar na primeira vez. As versões para Mac e iPhone ainda não foram testadas em um aparelho real." },
  faq: { title: "Perguntas", items: [
    { q: "É grátis?", a: "Sim, o app é gratuito. O que pode ter custo é o modelo, pela sua assinatura ou chave. O Ollama roda no seu computador sem assinatura." },
    { q: "Preciso saber programar?", a: "Não. Você descreve o que quer e vê o resultado ao lado. Mesmo assim, revise as mudanças: qualquer modelo pode errar." },
    { q: "Para onde vão meus arquivos?", a: "Eles ficam no seu computador. As partes de que o modelo precisa são enviadas à empresa que você escolheu, como em qualquer ferramenta de programação com IA." },
    { q: "O app do celular programa sozinho?", a: "Não, ele é um controle remoto. O app precisa estar aberto no computador." },
  ] },
  credit: "Funciona com o motor de código aberto OpenCode (MIT). Independente, sem ligação com OpenCode, OpenAI, Anthropic, Google ou qualquer outra empresa citada aqui.",
};

const tr: CodeContent = {
  description: "Yapay zekâ ile kod yazan ücretsiz bir uygulama. Projeni okur, düzenler ve çalıştırır; telefonundan yönetirsin.",
  text: "Proje klasörünü aç ve kendi sözlerinle iste. Okur, düzenler, çalıştırır ve düzeltir; her adımı sen onaylarsın.",
  look: "Nasıl çalıştığını gör", video: "Zo7al Code tanıtımı", request: en.request,
  steps: {
    ask: { title: "Düzenlemeden önce sorar", text: "Yazacağı dosyanın tamamını görürsün; izin verir, reddeder ya da yerine ne yapacağını söylersin. Güvendiğinde düzenlemeleri kendi kabul etsin." },
    changes: { title: "Değişen her satır önünde", text: "Yeniler yeşil, silinenler kırmızı. “Undo all” dosyalarını eski hâline döndürür, proje Git kullanmasa bile." },
    result: { title: "Sonuç sohbetin yanında", text: "Siten uygulamanın içinde açılır; dosyalar, düzenleyici, terminal ve Git de yanında, her biri kendi sekmesinde." },
  },
  models: { title: "Kendi hesabın ya da anahtarın", text: "Uygulama ücretsiz. Modeller, her şirketteki kendi aboneliğin veya anahtarınla çalışır.", signIn: "Giriş yap", keys: "API anahtarları", own: "Bilgisayarında", free: "Claude Code uygulama içinden tek düğmeyle kurulur ve kendi hesabınla çalışır." },
  phone: { title: "Telefonundan devam et", text: "Telefon uygulaması, bilgisayarındaki uygulamanın uzaktan kumandasıdır. Kodu bir kez tara; sonra her yerden iste, onayla ve izle.", points: ["Bütün iş bilgisayarında yapılır; bilgisayarı açık, uygulamayı da açık bırak.", "Mesajlar telefonunla bilgisayarın arasında şifrelidir. Aradaki sunucu onları okuyamaz.", "Telefon uygulaması kapalıyken bildirim gelmez. Ne olduğunu görmek için aç."] },
  more: { title: "Ayrıca", items: [
    { title: "Önce plan", text: "Hiçbir dosyaya dokunmadan okur ve planlar; tek tıkla planı uygular." },
    { title: "Aynı anda birkaç sohbet", text: "Her biri projenin kendi kopyasında çalışır, beğendiklerini birleştirirsin." },
    { title: "Modelleri karşılaştır", text: "Aynı isteği birkaç modele gönder, en iyi sonucu seç." },
    { title: "Skills ve MCP", text: "skills.sh içinde ara ve uygulamadan kur; güvenlik sonuçları da görünür." },
    { title: "Zamanlanmış görevler", text: "Uygulama açıkken her gün ya da her hafta tekrarlanan bir istek." },
    { title: "Zevkine göre tema", text: "/theme yaz, görünümü anlat, yapay zekâ tasarlasın." },
  ] },
  install: { title: "Cihazın için indir", requirement: { windows: "Windows 10 veya üzeri, 64 bit", mac: "macOS 11 veya üzeri", linux: "64 bit, AppImage veya deb", android: "Android 9 veya üzeri. Bilgisayarın için kumanda", ios: "iOS 16 veya üzeri. Bilgisayarın için kumanda, kendi Apple hesabınla imzalanır" }, unsigned: "Uygulamanın ücretli sertifikası yok; Windows veya macOS ilk açılışta uyarabilir. Mac ve iPhone sürümleri henüz gerçek bir cihazda denenmedi." },
  faq: { title: "Sorular", items: [
    { q: "Ücretsiz mi?", a: "Evet, uygulama ücretsiz. Ödeme yapman gerekebilecek şey modeldir; aboneliğin ya da anahtarın üzerinden. Ollama aboneliksiz, bilgisayarında çalışır." },
    { q: "Kod bilmem gerekiyor mu?", a: "Hayır. İstediğini anlatır, sonucu sohbetin yanında görürsün. Yine de değişiklikleri gözden geçir, çünkü her model hata yapabilir." },
    { q: "Dosyalarım nereye gidiyor?", a: "Bilgisayarında kalır. Modelin ihtiyaç duyduğu kısımlar, diğer yapay zekâ araçlarında olduğu gibi seçtiğin şirkete gönderilir." },
    { q: "Telefon uygulaması tek başına kod yazar mı?", a: "Hayır, o bir kumanda. Uygulama bilgisayarında açık olmalı." },
  ] },
  credit: "Açık kaynaklı OpenCode motoruyla (MIT) çalışır. Bağımsızdır; OpenCode, OpenAI, Anthropic, Google veya burada adı geçen başka bir şirketle bağlantısı yoktur.",
};

const ja: CodeContent = {
  description: "無料のAIコーディングアプリ。プロジェクトを読み、編集し、実行します。スマホからも操作できます。",
  text: "プロジェクトのフォルダーを開いて、普段の言葉で頼んでください。読んで、編集して、実行して、直します。どの手順もあなたが承認します。",
  look: "動きを見る", video: "Zo7al Code の紹介動画", request: en.request,
  steps: {
    ask: { title: "編集の前に確認します", text: "書き込む内容を全部見てから、許可、拒否、または別の指示ができます。慣れたら、編集を自動で受け入れる設定にもできます。" },
    changes: { title: "変わった行がすべて見えます", text: "追加は緑、削除は赤。「Undo all」を押せば、Git を使っていなくてもファイルは元どおりです。" },
    result: { title: "結果はチャットの隣に", text: "サイトはアプリの中で開きます。ファイル、エディター、ターミナル、Git もそれぞれタブで並びます。" },
  },
  models: { title: "自分のアカウントかキーで", text: "アプリは無料です。モデルは各社の自分のサブスクリプションかキーで動きます。", signIn: "ログイン", keys: "API キー", own: "自分のパソコンで", free: "Claude Code はアプリ内のボタンひとつでインストールでき、自分のアカウントで動きます。" },
  phone: { title: "続きはスマホで", text: "スマホアプリは、パソコンのアプリのリモコンです。コードを一度読み取れば、どこからでも依頼、承認、確認ができます。", points: ["作業はすべてパソコンで行われます。電源を入れ、アプリを開いたままにしてください。", "メッセージはスマホとパソコンの間で暗号化され、途中のサーバーには読めません。", "スマホアプリを閉じている間、通知は届きません。開いて確認してください。"] },
  more: { title: "ほかにも", items: [
    { title: "まず計画", text: "ファイルに触れずに読んで計画し、ワンクリックで実行します。" },
    { title: "複数のチャットを同時に", text: "それぞれがプロジェクトの別のコピーで作業し、気に入ったものを取り込めます。" },
    { title: "モデルを比較", text: "同じ依頼を複数のモデルに送り、いちばん良い結果を選べます。" },
    { title: "スキルと MCP", text: "skills.sh を検索してアプリからインストール。安全性の検査結果も表示します。" },
    { title: "予約タスク", text: "アプリを開いている間、毎日や毎週くり返す依頼を設定できます。" },
    { title: "好みのテーマ", text: "/theme と入力して見た目を説明すると、AI がデザインします。" },
  ] },
  install: { title: "お使いの端末に", requirement: { windows: "Windows 10 以降、64 ビット", mac: "macOS 11 以降", linux: "64 ビット、AppImage または deb", android: "Android 9 以降。パソコンのリモコン", ios: "iOS 16 以降。パソコンのリモコン。自分の Apple アカウントでの署名が必要" }, unsigned: "有料の証明書がないため、初回に Windows や macOS が警告を出すことがあります。Mac 版と iPhone 版は、まだ実機で試していません。" },
  faq: { title: "質問", items: [
    { q: "無料ですか？", a: "はい、アプリは無料です。費用がかかるとすればモデルの利用料で、自分のサブスクリプションかキーで支払います。Ollama なら契約なしで自分のパソコンで動きます。" },
    { q: "プログラミングの知識は必要ですか？", a: "いいえ。やりたいことを書けば、結果がチャットの隣に出ます。ただし、どのモデルも間違えることがあるので、変更は確認してください。" },
    { q: "ファイルはどこへ送られますか？", a: "ファイルはパソコンに残ります。モデルに必要な部分だけが、ほかの AI ツールと同じように、選んだ会社へ送られます。" },
    { q: "スマホアプリだけでコードを書けますか？", a: "いいえ、リモコンです。パソコンでアプリを開いておく必要があります。" },
  ] },
  credit: "オープンソースの OpenCode エンジン（MIT）で動作します。独立したアプリで、OpenCode、OpenAI、Anthropic、Google、その他ここに記載の企業とは提携していません。",
};

const ko: CodeContent = {
  description: "무료 AI 코딩 앱입니다. 프로젝트를 읽고, 고치고, 실행하며, 휴대폰으로도 조종할 수 있습니다.",
  text: "프로젝트 폴더를 열고 평소 말투로 요청하세요. 읽고, 고치고, 실행하고, 바로잡습니다. 모든 단계는 직접 승인합니다.",
  look: "작동 모습 보기", video: "Zo7al Code 소개 영상", request: en.request,
  steps: {
    ask: { title: "고치기 전에 먼저 묻습니다", text: "쓰려는 파일 전체를 보고 허용하거나, 거절하거나, 다르게 하라고 말할 수 있습니다. 믿음이 생기면 스스로 적용하게 두세요." },
    changes: { title: "바뀐 줄이 모두 보입니다", text: "추가된 줄은 초록색, 지워진 줄은 빨간색입니다. ‘Undo all’을 누르면 Git을 쓰지 않아도 파일이 원래대로 돌아갑니다." },
    result: { title: "결과는 대화 바로 옆에", text: "사이트가 앱 안에서 열리고, 파일, 편집기, 터미널, Git도 각각 탭으로 놓입니다." },
  },
  models: { title: "내 계정이나 내 키로", text: "앱은 무료입니다. 모델은 각 회사의 내 구독이나 키로 작동합니다.", signIn: "로그인", keys: "API 키", own: "내 컴퓨터에서", free: "Claude Code는 앱 안의 버튼 하나로 설치되고 내 계정으로 작동합니다." },
  phone: { title: "휴대폰에서 이어서", text: "휴대폰 앱은 컴퓨터에 있는 앱의 리모컨입니다. 코드를 한 번 스캔하면 어디서든 요청하고, 승인하고, 지켜볼 수 있습니다.", points: ["모든 작업은 컴퓨터에서 이루어집니다. 컴퓨터를 켜고 앱을 열어 두세요.", "메시지는 휴대폰과 컴퓨터 사이에서 암호화되며, 중간 서버는 읽을 수 없습니다.", "휴대폰 앱이 닫혀 있으면 알림이 오지 않습니다. 열어서 확인하세요."] },
  more: { title: "이것도 있습니다", items: [
    { title: "계획 먼저", text: "파일을 건드리지 않고 읽고 계획한 뒤, 한 번의 클릭으로 실행합니다." },
    { title: "여러 대화를 동시에", text: "각각 프로젝트의 다른 복사본에서 작업하고, 마음에 드는 것을 합칩니다." },
    { title: "모델 비교", text: "같은 요청을 여러 모델에 보내고 가장 좋은 결과를 고르세요." },
    { title: "스킬과 MCP", text: "skills.sh를 검색해 앱에서 바로 설치하고, 안전 검사 결과도 볼 수 있습니다." },
    { title: "예약 작업", text: "앱이 열려 있는 동안 매일 또는 매주 반복되는 요청입니다." },
    { title: "취향대로 테마", text: "/theme을 입력하고 모습을 설명하면 AI가 디자인합니다." },
  ] },
  install: { title: "내 기기에 설치하기", requirement: { windows: "Windows 10 이상, 64비트", mac: "macOS 11 이상", linux: "64비트, AppImage 또는 deb", android: "Android 9 이상. 컴퓨터용 리모컨", ios: "iOS 16 이상. 컴퓨터용 리모컨, 본인 Apple 계정으로 서명 필요" }, unsigned: "유료 인증서가 없어 처음 실행할 때 Windows나 macOS가 경고할 수 있습니다. Mac과 iPhone 버전은 아직 실제 기기에서 시험하지 못했습니다." },
  faq: { title: "질문", items: [
    { q: "무료인가요?", a: "네, 앱은 무료입니다. 비용이 들 수 있는 것은 모델이며, 내 구독이나 키로 결제됩니다. Ollama는 구독 없이 내 컴퓨터에서 돌아갑니다." },
    { q: "코딩을 알아야 하나요?", a: "아니요. 원하는 것을 설명하면 결과가 대화 옆에 나타납니다. 다만 어떤 모델이든 틀릴 수 있으니 변경 내용을 확인하세요." },
    { q: "내 파일은 어디로 가나요?", a: "컴퓨터에 그대로 있습니다. 모델에 필요한 부분만 다른 AI 코딩 도구처럼 내가 고른 회사로 전송됩니다." },
    { q: "휴대폰 앱만으로 코딩이 되나요?", a: "아니요, 리모컨입니다. 컴퓨터에서 앱이 열려 있어야 합니다." },
  ] },
  credit: "오픈 소스 OpenCode 엔진(MIT)으로 작동합니다. 독립적인 앱이며 OpenCode, OpenAI, Anthropic, Google 등 여기 언급된 회사와 제휴 관계가 없습니다.",
};

const zh: CodeContent = {
  description: "一款免费的 AI 编程应用。它能阅读、修改并运行你的项目，还能用手机遥控。",
  text: "打开项目文件夹，用平常的话提出要求。它会阅读、修改、运行和修复，每一步都由你批准。",
  look: "看看它怎么工作", video: "Zo7al Code 宣传片", request: en.request,
  steps: {
    ask: { title: "修改之前先问你", text: "你会看到它要写入的完整文件，然后允许、拒绝，或告诉它换个做法。信任之后，也可以让它自动接受修改。" },
    changes: { title: "改动的每一行都在眼前", text: "新增为绿色，删除为红色。点“Undo all”，文件就恢复原样，项目没用 Git 也可以。" },
    result: { title: "结果就在对话旁边", text: "网站直接在应用里打开，旁边还有文件、编辑器、终端和 Git，各占一个标签页。" },
  },
  models: { title: "用你自己的账号或密钥", text: "应用免费。模型使用你在各家公司的订阅或密钥。", signIn: "登录", keys: "API 密钥", own: "在你的电脑上", free: "Claude Code 可在应用内一键安装，并使用你的账号运行。" },
  phone: { title: "用手机接着做", text: "手机应用是电脑端应用的遥控器。扫一次码，之后在任何地方都能提要求、批准和查看进度。", points: ["所有工作都在电脑上进行，请保持电脑开机并打开应用。", "消息在手机和电脑之间加密，中间的服务器无法读取。", "手机应用关闭时没有通知，打开即可查看进展。"] },
  more: { title: "还有这些", items: [
    { title: "先做计划", text: "先阅读和规划，不碰任何文件，再一键执行计划。" },
    { title: "多个对话同时进行", text: "每个对话都在项目的独立副本中工作，满意的再合并。" },
    { title: "对比模型", text: "把同一个要求发给多个模型，留下最好的结果。" },
    { title: "技能和 MCP", text: "在应用内搜索 skills.sh 并安装，同时显示安全检查结果。" },
    { title: "定时任务", text: "应用打开时，每天或每周重复执行的要求。" },
    { title: "随你喜好的主题", text: "输入 /theme 并描述外观，由 AI 来设计。" },
  ] },
  install: { title: "下载到你的设备", requirement: { windows: "Windows 10 或更新版本，64 位", mac: "macOS 11 或更新版本", linux: "64 位，AppImage 或 deb", android: "Android 9 或更新版本，电脑的遥控器", ios: "iOS 16 或更新版本，电脑的遥控器，需用你自己的 Apple 账号签名" }, unsigned: "应用没有付费证书，首次打开时 Windows 或 macOS 可能会提示。Mac 和 iPhone 版本尚未在真机上测试。" },
  faq: { title: "常见问题", items: [
    { q: "它免费吗？", a: "是的，应用免费。可能需要付费的是模型，通过你的订阅或密钥结算。Ollama 无需订阅，在你的电脑上运行。" },
    { q: "需要会编程吗？", a: "不需要。描述你想要的，结果就会出现在对话旁边。不过任何模型都可能出错，请检查改动。" },
    { q: "我的文件会去哪里？", a: "文件留在你的电脑上。模型需要的部分会发送给你选择的公司，和其他 AI 编程工具一样。" },
    { q: "手机应用能单独编程吗？", a: "不能，它是遥控器。电脑上的应用必须处于打开状态。" },
  ] },
  credit: "基于开源的 OpenCode 引擎（MIT）。独立开发，与 OpenCode、OpenAI、Anthropic、Google 及此处提到的其他公司均无关联。",
};

export const CODE_CONTENT: Record<LauncherLocale, CodeContent> = { ar, en, de, es, fr, ja, ko, pt, tr, zh };
