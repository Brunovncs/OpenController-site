import type { HomeMessages } from "../en/home";

const home: HomeMessages = {
  meta: {
    title: "OpenController：どんなコントローラーもPCゲームで無料で使える",
    description:
      "PlayStation、Switch、8BitDoなど数百種類のコントローラーを、ひとりでも友だちとでもPCゲームで使えます。Windows・Linux・Mac対応の無料オープンソースアプリです。",
    features: [
      "PlayStation、Switch、8BitDoなどのコントローラーが、ゲームからXbox 360コントローラーとして見える",
      "複数のコントローラーを同時に使え、それぞれにプレイヤー番号がつく",
      "どのボタンも、1つまたは複数のボタン、キー、マクロに割り当て可能。ゲームごとのプロファイル付き",
      "ジャイロエイム",
      "スティックのデッドゾーン、反応カーブ、ドリフト補正",
      "コントローラーのライトとバッテリー",
    ],
  },

  hero: {
    tagline: "あなたのコントローラーを、すべてのPCゲームで。",
    lead: "PlayStation、Switch、8BitDoなどのコントローラーを、ひとりでも友だちとでもPCゲームで使えます。",
    test: "コントローラーをテスト",
    video: "OpenControllerのアプリが、DualSense、Joy-Con 2本、フライトスティック、ハンドルコントローラーの操作を表示し、最後に5台すべてを同時に表示している様子。",
    facts: [
      { k: "対応OS", v: "Windows、Linux、Mac" },
      { k: "対応機種", v: "数百種類のコントローラー" },
      { k: "料金", v: "無料。オープンソースです" },
      { k: "送信する情報", v: "あなたに関するものは何もなし" },
    ],
  },

  check: {
    title: "ここでコントローラーをテスト。",
  },

  features: {
    title: "つないで、すぐ遊べる。",
    games: {
      title: "いつものゲームで使える",
      body: "Xboxコントローラーはもともと使えるので、手を加えません。ゲームがお使いのコントローラーにそのまま対応しているなら、「Native mode」をオンにすると、ゲームから本物のコントローラーが見えます。",
      steps: ["コントローラーをつなぐ", "ゲームを開く", "遊ぶ"],
    },
    friends: {
      title: "友だちと遊べる",
      body: "一瞬接続が切れても、同じプレイヤーのままです。",
      hint: "試してみてください：1つをもう1つの上にドラッグするか、2つをタップすると入れ替わります。",
    },
    custom: {
      title: "自分好みに",
      body: "ボタンの割り当てを変えたり、押している間の連打やボタンの無効化を設定したり、ジャイロでエイムしたり、ドリフトするスティックを直したりできます。ゲームごとに設定を保存すれば、そのゲームを開いたときに自動で切り替わり、ファイルにして友だちと共有することもできます。試験的な機能では、DualSenseのトリガー効果に加え、WindowsではFlick Stickやタッチパッドのマウス操作も使えます。",
      setups: { default: "標準", racing: "レースゲーム", shooter: "シューター" },
      inUse: "使用中",
    },
    updates: {
      title: "いつも最新",
      body: "Windowsならワンクリックで更新でき、設定もそのまま残ります。",
      notice: "新しいバージョンがあります。",
      button: "今すぐ更新",
    },
  },

  swap: {
    players: "プレイヤー",
    player: "プレイヤー{n}",
    pad: "{name}、プレイヤー{n}",
    receiver: "レシーバー",
    swapped: "{a}はプレイヤー{i}に、{b}はプレイヤー{j}になりました。",
  },

  performance: {
    title: "バックグラウンドではほぼ何もしません。",
    memory: "メモリ使用量",
    games: "ゲーム中",
    measures: [
      { k: "コントローラーに加わる遅延", v: "通常1ミリ秒未満" },
      { k: "CPU使用率（コントローラー未接続時）", v: "0 %" },
    ],
    bars: {
      summary: "ウィンドウを閉じると最大{closed} MB、開いているときは約{open} MBです。",
      open: "ウィンドウを開いているとき：{n} MB",
      closed: "ウィンドウを閉じると<b>最大{n} MB</b>。",
    },
  },

  controllers: {
    title: "コントローラーを探す。",
  },

  platforms: {
    title: "Windows、Linux、Mac用をダウンロード。",
    caption: "OSごとにできること",
    feature: "機能",
    yes: "あり",
    no: "なし",
    rows: {
      games: { label: "いつものゲームで使える", mac: "macOSに内蔵" },
      players: { label: "友だちごとにプレイヤーが固定", mac: "" },
      remap: { label: "ボタンの割り当て変更とゲームごとの設定", mac: "追加ボタンをキーとして" },
      light: { label: "コントローラーのライトとバッテリー", mac: "" },
    },
    windows: {
      title: "Windows 10、11",
      body: [
        "管理者権限なしでインストールでき、再インストールなしで更新できます。必要な無料ドライバー2つはワンクリックで入ります。",
        "元のコントローラーを隠すドライバーHidHideには、まだARM版がありません。ARMのPCでは、元のコントローラーも読むゲームだと二重に見えることがあります。",
      ],
      firstRun: "インストーラーはまだ署名されていないので、初回はWindowsが「WindowsによってPCが保護されました」と表示することがあります。「詳細情報」をクリックし、「実行」を押してください。",
    },
    linux: {
      title: "Linux",
      body: [
        "Ubuntu 22.04、Debian 12、Fedora 36以降、またはglibc 2.35以降のディストリビューションで動きます。ネイティブのゲームでもProtonやWineでも使えます。",
        "トレイのアイコンから、ウィンドウを開いたりプロファイルを切り替えたりできます。GNOMEではAppIndicator拡張機能が必要です。",
        "「すべてのリリース」には、.debと.rpmのパッケージもあります。",
      ],
      firstRun: "アプリがコントローラーを使えるように、インストーラーが一度だけパスワードを求めます。Steam Deckでは、先にKonsoleでpasswdを実行してパスワードを設定してください。",
    },
    mac: {
      title: "macOS 13+",
      body: [
        "Apple シリコンとIntelのMacで使える1つのアプリです。Macではもともと、PlayStation、Xbox、Switch Proのコントローラーがゲームで使えます。また、macOSはアプリがコントローラーを追加することを許可していません。",
        "追加ボタンのキー入力には「アクセシビリティ」の許可が必要で、ウィンドウから求められます。",
      ],
      firstRun: "初回はmacOSにブロックされます。一度開いてから「システム設定」の「プライバシーとセキュリティ」で「このまま開く」をクリックしてください。",
    },
  },

  download: {
    for: "{os}版をダウンロード",
    any: "Windows・Linux・Mac版をダウンロード",
    github: "GitHubからダウンロード",
    githubDown: "GitHubから応答がありませんでした。リリースページにすべてのビルドがあります。",
    missing: "{version}には{os}版がありません",
    build: "自分でビルドする",
    releases: "すべてのリリース",
    whatsNew: "更新情報",
    copy: "SHA-256をコピー",
    copied: "コピーしました",
    verify: "<c>{cmd}</c> でファイルを確認できます",
    smartscreen: "アプリはまだ署名されていないため、初回はWindowsが「WindowsによってPCが保護されました」と表示することがあります。「詳細情報」をクリックし、「実行」を押してください。",
    winget: "ターミナルからも：<c>{cmd}</c>",
    wingetVersion: "現在インストールされるのはバージョン {version} です。",
    soon: "近日対応",
    copyCommand: "コマンドをコピー",
    release: "GitHubのリリース {version}",
    phone: "OpenControllerはパソコンで動きます。正しいファイルをダウンロードするには、パソコンでこのページを開いてください。",
    platforms: {
      "windows-x64": { name: "Windows", ask: "IntelかAMDのPCですか？" },
      "windows-arm64": { name: "Windows（ARM）", ask: "ARMのPCですか？" },
      "linux-x64": { name: "Linux", ask: "IntelかAMDのパソコンですか？" },
      "linux-arm64": { name: "Linux（ARM）", ask: "ARMのパソコンですか？" },
      "macos-universal": { name: "Mac", ask: "Macですか？" },
      "macos-arm64": { name: "Mac（Apple シリコン）", ask: "Apple シリコンのMacですか？" },
      "macos-x64": { name: "Mac（Intel）", ask: "IntelのMacですか？" },
    },
  },

  faq: {
    title: "よくある質問。",
    search: "質問を検索",
    clear: "検索をクリア",
    placeholder: "Linux、マクロ、更新など",
    count: { one: "{n}件の質問", other: "{n}件の質問" },
    none: "「{q}」に関する質問はありません。",
    ask: "<a>直接質問する</a>。",
    items: [
      {
        id: "free",
        q: "無料ですか？",
        a: "はい。オープンソースで、Windowsで使うドライバーも無料です。",
      },
      {
        id: "how",
        q: "どういう仕組みですか？",
        a: "お使いのコントローラーは、それぞれプレイヤー番号つきのXbox 360コントローラーとしてゲームに見えます。元のコントローラーは隠されるので、ゲームに二重に認識されません。Windowsでは無料のドライバーViGEmBusとHidHideを使います。Linuxではシステムに内蔵の機能を使います。",
      },
      {
        id: "data",
        q: "データを送信しますか？",
        a: "あなたに関するものは何も送りません。アカウントも追跡もありません。ウィンドウを開いたときと、開いている間は数時間ごとにGitHubで新しいバージョンを確認しますが、「Settings」の「Check for updates」でオフにできます。Windowsでは、インストールを選んだ更新とドライバーもダウンロードします。",
      },
      {
        id: "dataReports",
        q: "データを送信しますか？",
        a: "あなたに関するものは何も送りません。アカウントも追跡もありません。ウィンドウを開いたときと、開いている間は数時間ごとにGitHubで新しいバージョンを確認しますが、「Settings」の「Check for updates」でオフにできます。Windowsでは、インストールを選んだ更新とドライバーもダウンロードします。「Report a problem」で送るのは技術情報だけです。そのコントローラーの情報、接続中のほかのコントローラーの機種、システムのバージョン、Steamなどコントローラーを使う起動中のプログラムが含まれます。送る前にすべて確認できます。",
      },
      {
        id: "languages",
        q: "アプリは何語に対応していますか？",
        a: "英語、ポルトガル語、簡体字中国語です。「Settings」の「Language」で選べます。",
      },
      {
        id: "update",
        q: "どうやって更新しますか？",
        a: "新しいバージョンが出ると、アプリに「Update now」が表示されます。Windowsでは更新をインストールし、設定はそのまま残ります。LinuxとMacではダウンロードページが開きます。",
      },
      {
        id: "steam",
        q: "Steamでも使えますか？",
        a: "はい。Steamの設定で、PlayStationとSwitchのコントローラーのSteam Inputをオフにしてください。オンのままだと、ゲームがボタン入力を二重に受け取ることがあります。",
      },
      {
        id: "icons",
        q: "ゲームにPlayStationのボタンアイコンは表示されますか？",
        a: "初期状態では表示されません。ゲームからはXboxコントローラーに見えるからです。ゲームがお使いのコントローラーに対応しているなら、アプリでコントローラーを開いて「Native mode」をオンにしてください。ゲームから本物のコントローラーが見え、アイコン、アダプティブトリガー、有線ならハプティックフィードバックも使えます。ネイティブの間は、プロファイル、ジャイロエイム、ボタンの割り当て変更はオフになります。切り替える前にゲームを閉じてください。一部のゲームだけで切り替えるには、プロファイルで「Native mode with this profile」をオンにしてください。そのプロファイルのゲームが起動するとネイティブになり、終了するとXboxに戻ります。「Native mode」なら、DS5Dongleと一緒にアプリを使うこともできます。",
      },
      {
        id: "remap",
        q: "Steamなしでゲームごとにボタンの割り当てを変えられますか？",
        a: "はい、WindowsとLinuxでできます。「Buttons」の「All buttons」で、どのボタンもほかのボタン、複数のボタン、キー、マクロにでき、押している間の連打（Repeat while held）や無効化（Nothing）も設定できます。プロファイルに保存してゲームを追加すると、そのゲームが前面にあるときに自動で切り替わります。プロファイルはエクスポートして共有したり、別のPCに移したりできます。",
      },
      {
        id: "letters",
        q: "SwitchのコントローラーでAとBが逆になります。",
        a: "ゲームはXboxコントローラーと同じように、ボタンを位置で読み取ります。そのため下にあるBは、ゲームではAになります。印字どおりの文字にしたい場合は、「Buttons」の「All buttons」で「Use the controller's letters」をオンにしてください。",
      },
      {
        id: "drift",
        q: "スティックがドリフトする、または端まで届かなくなりました。",
        a: "WindowsとLinuxでは、コントローラーを開いて「Sticks」に進み、「Measure the stick」を押してください。スティックの実際の動きから、中心、デッドゾーン、最大の傾きを設定します。スティックごとに手動で調整することもできます。",
      },
      {
        id: "joycons",
        q: "Joy-Conを1本ずつ別のコントローラーにできますか？",
        a: "はい、WindowsとLinuxでできます。ペアを開いて「Split Joy-Cons」を押すと、それぞれが横持ちのコントローラーになり、1組で2人遊べます。「Join Joy-Cons」で元に戻ります。試験的な機能です。",
      },
      {
        id: "sleep",
        q: "遊ぶのをやめたら、コントローラーの電源を切れますか？",
        a: "はい、WindowsとLinuxでできます。「Settings」の「Turn off unused controllers」で5分から30分を選ぶか、4時間までの好きな時間を入力します。ページに「Turn off」ボタンがあるBluetoothコントローラーで使えます。",
      },
      {
        id: "gyro",
        q: "ゲームでコントローラーのジャイロを使えますか？",
        a: "Xboxコントローラーしか知らないゲームでは使えませんが、OpenControllerの「Motion」でジャイロエイムができます。WindowsとLinuxでは、「Information」でコントローラーをDualShock 4としてゲームに見せることもでき、モーションを読むゲームやSteam Inputにジャイロが届きます。これは試験的な機能で、初期状態ではオフです。オンにすると、Xboxコントローラーしか知らないゲームからは見えなくなるためです。Cemuなどのエミュレーターは、「Motion」でジャイロを読み取れます。",
      },
      {
        id: "sticks",
        q: "フライトスティックやハンドルコントローラーでも使えますか？",
        a: "はい。手を加えないので、フライトゲームやレースゲームがひねり、スロットル、フォースフィードバックも含めて直接読み取ります。Logitech Extreme 3D Pro、またはLinuxやMacでLogitech G29やDriving Force GTをゲームパッド用のゲームで使うには、アプリで開いて「Native mode」をオフにしてください。ほかの機種は、アプリから情報を送ってください。",
      },
      {
        id: "players",
        q: "5人以上で遊べますか？",
        a: "ほとんどのPCゲームはコントローラー4台までです。新しいゲームの中にはそれ以上に対応するものもあり、その場合はアプリがお知らせします。Linuxでは、5人目以降のプレイヤーにも番号がつきます。",
      },
      {
        id: "viiper",
        q: "ゲームがコントローラーを認識しない、またはPCがブルースクリーンになります。",
        a: "WindowsではVIIPERを試してください。ゲームを閉じてから、「Settings」の「Advanced」で、仮想コントローラーをViGEmBusではなくVIIPERで作るように設定します。その後「Requirements」で必要なものがインストールされます。管理者権限や再起動を求められることがあります。試験的な機能で、起動しない場合はアプリがViGEmBusに戻してお知らせします。",
      },
      {
        id: "keys",
        q: "キーを割り当てたボタンがゲームで反応しません。",
        a: "ゲームによっては、特にアンチチートのあるゲームでは、ほかのソフトからのキー入力を無視します。また、管理者として実行しているゲームでは、Windowsがキー入力をブロックします。マクロを禁止しているゲームもあるので、先にルールを確認してください。",
      },
      {
        id: "hidhide",
        q: "HidHideのウィンドウが勝手に開きます。",
        a: "それはHidHide自身のインストーラーかアップデーターで、OpenControllerではありません。更新後はWindowsを再起動し、完了するためにもう一度開きます。バージョン1.5からは、Windowsと一緒に起動するアップデーターも追加されます。タスクマネージャーの「スタートアップ アプリ」でオフにできます。",
      },
      {
        id: "name",
        q: "アプリでコントローラーが別の名前で表示されます。",
        a: "ほかの機種のUSB IDをまねるコントローラーがあります。たとえばOnikuma C1は、Switch Pro Controllerだと名乗ります。コントローラーを開いて「Information」に進み、「Model」で正しい機種を選んでください。",
      },
      {
        id: "offList",
        q: "コントローラーがリストにない、または正しく動きません。",
        a: "多くのコントローラーはXbox、PlayStation、Switchのコントローラーだと名乗るので、リストになくてもたいてい動きます。追加や修正を希望する場合は、アプリでコントローラーを開き、「Information」で「Report a problem」を押してください。実機がなくても対応できるだけの情報が送られます。",
      },
      {
        id: "offListMapping",
        q: "コントローラーがリストにない、または正しく動きません。",
        a: "多くのコントローラーはXbox、PlayStation、Switchのコントローラーだと名乗るので、リストになくてもたいてい動きます。アプリがボタンを読み取れない場合は、コントローラーのページに「Map the buttons」が表示されます。指示に従って各部分を押すと、Xboxコントローラーとして使えるようになります。ボタンやスティックがずれている場合は、「Information」の「Map it yourself」で同じように設定し直せます。みんなのために追加や修正を希望する場合は、アプリでコントローラーを開き、「Information」で「Report a problem」を押してください。",
      },
      {
        id: "finished",
        q: "もう完成していますか？",
        a: "はい、バージョン1.0で正式版になりました。コントローラーの追加と修正は今も続けています。うまく動かないときは<a>お知らせください</a>。",
      },
    ],
  },

  contact: {
    title: "うまく動きませんか？教えてください。",
    report: "問題を報告",
    issue: "issueを作成",
    idea: "提案を送る",
  },

  contactForm: {
    title: "お問い合わせ",
    kind: "件名",
    kinds: { problem: "問題", idea: "提案", other: "その他" },
    system: "OS",
    systemOther: "その他",
    systemDetail: "バージョンまたはディストリビューション",
    systemDetailHint: "例：23H2、Ubuntu 24.04、Sonoma",
    version: "OpenControllerのバージョン",
    versionHint: "ウィンドウの上部に表示されています",
    controller: "コントローラー",
    controllerHint: "正確な機種名。例：8BitDo Ultimate 2 Wireless",
    connection: "接続方法",
    connections: ["有線", "Bluetooth", "専用レシーバー", "わからない"],
    choose: "選択してください",
    message: { problem: "何が起きましたか？", idea: "提案内容", other: "メッセージ" },
    messageHint: {
      problem: "何をして、どうなるはずで、実際にはどうなったか。エラーメッセージが出た場合は、ここに貼り付けてください。",
      idea: "OpenControllerに何をしてほしいですか？どんなときに役立ちますか？",
      other: "必要なだけ書いてください。",
    },
    email: "メールアドレス（任意）",
    emailHint: "返信がほしい場合のみ。返信にだけ使います。",
    send: "送信",
    close: "閉じる",
    sentTitle: "送信しました。ありがとうございます！",
    sentBody: "メールアドレスを書いた場合は、そちらに返信します。",
    errors: {
      message: "もう少し、せめて一文は書いてください。",
      email: "メールアドレスが正しくないようです。",
      rate: "短時間にメッセージが多すぎます。1時間後にもう一度お試しください。",
      other: "今は送信できませんでした。少し待ってからもう一度試すか、GitHubでissueを作成してください。",
    },
  },

  request: {
    title: "コントローラーをリクエスト",
    intro: "リストに追加してほしいコントローラーを教えてください。よく使われているものから対応します。",
    model: "メーカーと機種",
    modelHint: "販売されている名前で。例：Redragon Darkflame G820",
    ids: "コントローラーテストで読み取った情報",
    notes: "その他（任意）",
    notesHint: "購入した場所、接続方法、動かないところなど。",
    email: "メールアドレス（任意）",
    emailHint: "追加されたときのお知らせにだけ使います。",
    app: "OpenControllerをお持ちですか？アプリからコントローラーの情報を送れます。コントローラーを開き、「Information」、「Report a problem」の順に進んでください。",
    send: "リクエストを送信",
    close: "閉じる",
    sentTitle: "リクエストを送信しました。ありがとうございます！",
    sentBody: "メールアドレスを書いた場合は、追加されたときにお知らせします。",
    errors: {
      model: "メーカーと機種を書いてください。",
      email: "メールアドレスが正しくないようです。",
      rate: "短時間にリクエストが多すぎます。1時間後にもう一度お試しください。",
      other: "今はリクエストを送信できませんでした。少し待ってからもう一度お試しください。",
    },
  },

  opendoo: "OpenDooも試してみる",

  footer: {
    nav: "プロジェクト",
    controllers: "コントローラー",
    whatsNew: "更新情報",
    report: "問題を報告",
    contact: "お問い合わせ",
    codeSigning: "コード署名ポリシー",
    license: "MITライセンス",
    notices: "サードパーティーの表記",
    official: "OpenControllerの配布元は<a>{repo}</a>と{domain}だけです。この名前を使うほかのサイトは、このプロジェクトとは関係ありません。",
    disclaimer:
      "Sony、Microsoft、Nintendo、Valve、8BitDo、そのほかのコントローラーメーカーとは関係ありません。名前は対応ハードウェアを示すためだけに使っています。ViGEmBus、HidHide、DsHidMini、BthPS3はNefarius Software Solutionsのソフトで、同梱ではなく各リリースページからダウンロードされます。ご利用は自己責任でお願いします。マクロを禁止しているゲームでの使用などによるBANやその他のペナルティについて、作者は責任を負いません。",
    analytics: "このサイトは訪問数を匿名で数えています。Cookieは使わず、IPアドレスも保存せず、翌日には誰が誰かを区別できる情報は残りません。",
    madeBy: "制作：<a>{name}</a>",
  },
};

export default home;
