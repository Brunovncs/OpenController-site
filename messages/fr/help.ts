import type { HelpMessages } from "../en/help";

const help: HelpMessages = {
  index: {
    title: "Aide",
    metaTitle: "Aide manette pour les jeux PC | OpenController",
    description: "Réponses aux problèmes courants avec les manettes sur PC : manette PS5 ou PS4, manettes Switch, jeux qui ignorent ta manette, drift et visée au gyroscope.",
    lead: "Des réponses courtes aux problèmes qu'on rencontre avec les manettes sur PC.",
  },
  ui: {
    home: "Accueil",
    help: "Aide",
    answer: "En bref",
    steps: "Étape par étape",
    related: "Voir aussi",
    download: "Télécharger OpenController",
    test: "Tester ta manette",
    free: "Gratuit et open source, pour Windows, Linux et Mac.",
  },
  articles: {
    "ps5-controller-on-pc": {
      title: "Utiliser une manette PS5 sur PC",
      metaTitle: "Comment utiliser une manette PS5 (DualSense) sur PC",
      description: "Branche une DualSense par câble ou en Bluetooth et joue à n'importe quel jeu PC avec, même ceux qui ne connaissent que la manette Xbox.",
      answer:
        "Windows voit la DualSense, mais beaucoup de jeux ne comprennent que les manettes Xbox. OpenController présente ta DualSense aux jeux comme une manette Xbox, donc elle marche dans tous, et garde ses extras : gyroscope, pavé tactile et bouton micro.",
      steps: [
        "<download>Télécharge OpenController</download> et ouvre-le. Sous Windows, sa page « Requirements » installe les deux pilotes gratuits dont il a besoin.",
        "Branche la DualSense avec un câble USB, ou associe-la en Bluetooth : maintiens Create et le bouton PS jusqu'à ce que la lumière clignote, puis ajoute-la dans les paramètres Bluetooth de Windows.",
        "Elle apparaît dans la fenêtre avec un numéro de joueur. Lance ton jeu et joue.",
      ],
      sections: [
        {
          h: "Gâchettes adaptatives et retour haptique",
          p: [
            "Les jeux voient une manette Xbox, donc ils ne peuvent pas utiliser les gâchettes adaptatives. « Native mode », sur la page de la manette, rend la vraie DualSense aux jeux qui la prennent en charge, avec leurs gâchettes et, en filaire, le retour haptique. Sinon, la section « Triggers » leur donne ses propres effets, dans n'importe quel jeu : résistance, vibration ou clic. Elle fait de même sur les Flydigi Apex 3, 4 et 5, dont les gâchettes résistent aussi.",
          ],
        },
        {
          h: "Gyroscope, pavé tactile et micro",
          p: [
            "Tourner la manette peut servir à viser : tout le temps, pendant la visée ou tant que tu maintiens un bouton. Le pavé tactile et le bouton micro peuvent appuyer sur des boutons Xbox, des touches ou des macros. Sous Windows, le pavé tactile peut aussi bouger la souris, et le bouton micro peut couper le micro du PC.",
          ],
        },
        {
          h: "Jeux Steam",
          p: [
            "Si Steam Input est activé pour les manettes PlayStation, Steam lit aussi la DualSense et un appui peut compter deux fois. Désactive la prise en charge PlayStation dans les paramètres de manette de Steam.",
          ],
        },
      ],
      related: ["ps4-controller-on-pc", "controller-works-in-menu-not-in-game", "gyro-aiming-on-pc"],
    },
    "ps4-controller-on-pc": {
      title: "Utiliser une manette PS4 sur PC",
      metaTitle: "Comment utiliser une manette PS4 (DualShock 4) sur PC",
      description: "Joue aux jeux PC avec une DualShock 4 par câble, en Bluetooth ou avec l'adaptateur sans fil de Sony, avec la barre lumineuse qui montre ton joueur.",
      answer:
        "Beaucoup de jeux PC ne lisent pas la manette PS4. OpenController la leur présente comme une manette Xbox, par câble, en Bluetooth ou avec l'adaptateur sans fil de Sony, et sa barre lumineuse montre ton numéro de joueur.",
      steps: [
        "<download>Télécharge OpenController</download> et ouvre-le. Sous Windows, sa page « Requirements » installe les deux pilotes gratuits dont il a besoin.",
        "Branche la DualShock 4 avec un câble USB, ou associe-la en Bluetooth : maintiens Share et le bouton PS jusqu'à ce que la lumière clignote, puis ajoute-la dans les paramètres Bluetooth de Windows.",
        "Sa lumière prend la couleur de son joueur. Lance ton jeu et joue.",
      ],
      sections: [
        {
          h: "Pavé tactile et gyroscope",
          p: [
            "En plus de son clic, le pavé tactile donne trois boutons : sa moitié gauche, sa moitié droite et deux doigts. Chacun peut appuyer sur un bouton Xbox, une touche ou une macro. Tourner la manette peut servir à viser, comme une souris dans la main.",
          ],
        },
        {
          h: "Barre lumineuse",
          p: [
            "La lumière montre la couleur du joueur, comme sur une PlayStation, une couleur que tu choisis, ou la batterie du vert au rouge. Elle clignote quand la batterie est faible.",
          ],
        },
        {
          h: "Si tu viens de DS4Windows",
          p: ["DS4Windows a fait ce travail pendant des années et n'est plus maintenu. <ds4windows>Voici ce qui change</ds4windows> si tu passes à OpenController."],
        },
      ],
      related: ["ds4windows-alternative", "ps5-controller-on-pc", "controller-works-in-menu-not-in-game"],
    },
    "switch-controller-on-pc": {
      title: "Utiliser une Switch Pro Controller ou des Joy-Con sur PC",
      metaTitle: "Utiliser une Switch Pro Controller ou des Joy-Con sur PC",
      description: "Joue aux jeux PC avec une Switch Pro Controller ou des Joy-Con, en paire ou à l'horizontale, avec les boutons là où tu les attends.",
      answer:
        "OpenController fait marcher la Switch Pro Controller et les Joy-Con dans les jeux PC comme des manettes Xbox. Une paire de Joy-Con joue comme une seule manette, ou comme deux, une par ami, tenues à l'horizontale.",
      steps: [
        "<download>Télécharge OpenController</download> et ouvre-le. Sous Windows, sa page « Requirements » installe les deux pilotes gratuits dont il a besoin.",
        "Associe la manette en Bluetooth : maintiens son petit bouton de synchronisation jusqu'à ce que les lumières défilent, puis ajoute-la dans les paramètres Bluetooth de Windows. La Pro Controller marche aussi avec un câble USB.",
        "Elle apparaît dans la fenêtre avec un numéro de joueur. Lance ton jeu et joue.",
      ],
      sections: [
        {
          h: "A ou B ?",
          p: [
            "Les boutons suivent leur position, donc le bouton du bas est A dans les jeux, comme sur une manette Xbox. Pour utiliser les lettres imprimées, active « Use the controller's letters » sous « All buttons », sur la page de la manette.",
          ],
        },
        {
          h: "Deux joueurs avec une paire",
          p: [
            "Sur la page de la paire, « Split Joy-Cons » fait de chaque Joy-Con une manette à part, tenue à l'horizontale : stick à gauche, boutons à droite, SL et SR comme gâchettes hautes. « Join Joy-Cons » les réunit. C'est expérimental, sous Windows et Linux.",
          ],
        },
        {
          h: "Gyroscope et Capture",
          p: ["Les deux ont un gyroscope, donc tourner la manette peut servir à viser. Le bouton Capture peut appuyer sur un bouton Xbox, une touche ou une macro."],
        },
      ],
      related: ["gyro-aiming-on-pc", "controller-works-in-menu-not-in-game", "controller-not-detected"],
    },
    "controller-works-in-menu-not-in-game": {
      title: "La manette marche dans les menus mais pas en jeu",
      metaTitle: "Manette qui marche dans les menus mais pas en jeu sur PC",
      description: "Ta manette fait bouger les menus de Steam ou de Windows, mais ne fait rien en jeu. Pourquoi ça arrive et comment le régler.",
      answer:
        "En général, ça veut dire que le jeu ne lit que les manettes Xbox, alors que Windows et le launcher lisent bien la tienne. OpenController présente ta manette aux jeux comme une manette Xbox, ce qui règle le problème dans la plupart des jeux.",
      sections: [
        {
          h: "Pourquoi ça arrive",
          p: [
            "Windows a plusieurs façons de laisser les programmes lire les manettes. Les launchers et les menus en utilisent souvent une qui voit n'importe quelle manette. Beaucoup de jeux n'utilisent que XInput, qui ne voit que les manettes Xbox, donc une manette PlayStation, Switch ou générique leur est invisible.",
          ],
        },
        {
          h: "La solution",
          p: [
            "<download>Télécharge OpenController</download>, ouvre-le et branche ta manette. Quand elle apparaît avec un numéro de joueur, les jeux la voient comme une manette Xbox. Relance le jeu s'il était déjà ouvert.",
          ],
        },
        {
          h: "Si les appuis comptent deux fois",
          p: [
            "Steam Input ou le jeu peuvent encore lire la manette d'origine à côté de la manette Xbox. HidHide, proposé sur la page « Requirements », cache les manettes d'origine aux jeux : relance le jeu après l'avoir installé. Avec Steam, désactive la prise en charge PlayStation ou Switch dans ses paramètres de manette.",
          ],
        },
        {
          h: "Toujours rien",
          p: [
            "Certains jeux n'écoutent que la première manette. Glisse la vignette de ta manette sur celle de « Player 1 » pour les échanger. Les touches et macros des boutons supplémentaires n'atteignent pas les jeux lancés en administrateur.",
          ],
        },
      ],
      related: ["controller-not-detected", "ps5-controller-on-pc", "ps4-controller-on-pc"],
    },
    "controller-not-detected": {
      title: "Le PC ne reconnaît pas la manette",
      metaTitle: "Le PC ne reconnaît pas ta manette ? Vérifie ça d'abord",
      description: "Quoi vérifier quand le PC ne voit pas ta manette, et comment faire marcher une manette générique ou inconnue dans les jeux.",
      answer:
        "Vérifie d'abord si le PC la lit : <test>le test sur notre page d'accueil</test> affiche n'importe quelle manette en quelques secondes et dit ce que c'est. Si elle y apparaît, le PC la voit, et OpenController peut faire en sorte que les jeux la voient aussi.",
      sections: [
        {
          h: "Vérifie les bases",
          p: [
            "Essaie un autre câble : certains ne font que charger. Branche-la directement sur le PC, pas sur un hub. En Bluetooth, mets la manette en mode association et ajoute-la dans les paramètres de Windows. Sur les 8BitDo et manettes similaires, vérifie le sélecteur de mode : en mode XInput, les boutons supplémentaires et le gyroscope restent cachés.",
          ],
        },
        {
          h: "Manettes génériques et inconnues",
          p: [
            "La plupart des manettes génériques copient la puce d'une manette Xbox, PlayStation ou Switch et marchent comme elle. Si OpenController ne sait pas lire les boutons de la tienne, sa page propose « Map the buttons » : il allume chaque élément sur le dessin et tu appuies dessus. Ensuite, elle marche comme une manette Xbox.",
          ],
        },
        {
          h: "Demande son ajout",
          p: ["« Report a problem », sur la page « Information » de la manette, envoie ses détails pour qu'elle puisse être ajoutée. Tu peux aussi <contact>nous écrire</contact>."],
        },
      ],
      related: ["controller-works-in-menu-not-in-game", "switch-controller-on-pc"],
    },
    "ds4windows-alternative": {
      title: "Une alternative à DS4Windows",
      metaTitle: "Alternative à DS4Windows : gratuite, open source et maintenue",
      description: "Le DS4Windows de Ryochan7 n'est plus en ligne et le dernier fork est archivé. OpenController fait le même travail avec les manettes PlayStation et prend aussi en charge Switch, 8BitDo et des centaines d'autres.",
      answer:
        "Le DS4Windows de Ryochan7, la version que presque tout le monde utilisait, ne s'ouvre plus sur GitHub, et le fork de schmaldeo, le dernier mis à jour, a été archivé en mars 2026. OpenController est une app gratuite et open source qui fait le même travail avec les manettes PlayStation et prend aussi en charge Switch, 8BitDo et des centaines d'autres.",
      steps: [
        "Dans les réglages de DS4Windows, désactive « Run at Startup ». Ferme-le et supprime son dossier, ou désinstalle-le depuis les applications de Windows si tu l'avais installé.",
        "Garde ViGEmBus et HidHide. OpenController les utilise tels quels.",
        "Si tu as utilisé DS4Windows il y a des années, un ancien pilote appelé HidGuardian est peut-être encore installé. Son auteur l'a lui-même remplacé par HidHide. Legacinator, de Nefarius, le trouve et le retire sans risque.",
        "<download>Télécharge OpenController</download>, ouvre-le et branche ta manette.",
      ],
      sections: [
        {
          h: "Où en est DS4Windows",
          p: [
            "L'original, de Jays2Kings, a été archivé en 2021. La suite de Ryochan7, celle que citent la plupart des guides, affiche aujourd'hui une page introuvable sur GitHub, et le fork de schmaldeo a été archivé le 5 mars 2026. Des sites et des comptes qui n'appartiennent pas à ses auteurs proposent encore des téléchargements sous son nom, certains se disant officiels. N'installe que ce qui vient d'une page vérifiable : les téléchargements d'OpenController sont sur ce site et sur GitHub, chacun avec son SHA-256.",
          ],
        },
        {
          h: "Ce que tu retrouves",
          p: [
            "Ta DualShock 4 ou ta DualSense devient une manette Xbox dans les jeux, plusieurs à la fois, chacune avec son numéro de joueur sur sa lumière. Visée au gyroscope, pavé tactile en boutons, couleur et batterie sur la barre lumineuse, et profils qui changent selon le jeu au premier plan : tout y est. Il utilise les mêmes pilotes gratuits, ViGEmBus et HidHide.",
          ],
        },
        {
          h: "Ce qui change",
          p: [
            "Il lit les manettes via SDL, donc il ne se limite pas aux manettes PlayStation. Il tourne sous Windows, Linux et Mac, où il ajoute des boutons et des lumières mais pas de manettes virtuelles. Présenter aux jeux une DualShock 4 au lieu d'une manette Xbox existe sous Windows, en option expérimentale.",
          ],
        },
        {
          h: "Avant de supprimer quoi que ce soit",
          p: [
            "Retirer HidGuardian à la main, sans sa propre procédure, peut laisser le clavier et la souris hors service jusqu'à ce qu'il soit remis. C'est pourquoi Legacinator est la voie la plus sûre. Si tu désinstalles ViGEmBus ou HidHide parce que plus rien n'en a besoin, OpenController les propose de nouveau sur la page « Requirements ».",
          ],
        },
      ],
      related: ["ps4-controller-on-pc", "ps5-controller-on-pc", "gyro-aiming-on-pc"],
    },
    "betterjoy-alternative": {
      title: "Une alternative à BetterJoy",
      metaTitle: "Alternative à BetterJoy pour les Joy-Con et la manette Pro Switch",
      description: "BetterJoy transforme les manettes Switch en manettes Xbox sous Windows. Comment OpenController se compare, et comment changer.",
      answer:
        "BetterJoy fait fonctionner les Joy-Con, la manette Pro Switch et la manette SNES de Nintendo comme des manettes Xbox sous Windows. OpenController fait de même avec celles-ci et avec les manettes PlayStation, 8BitDo et des centaines d'autres, dans une app gratuite et open source pour Windows, Linux et Mac.",
      steps: [
        "Ferme BetterJoy, pour que les deux ne créent pas une manette virtuelle pour la même manette.",
        "Garde ViGEmBus et HidHide : OpenController utilise les deux. Si un ancien BetterJoy a installé HidGuardian, retire-le avec Legacinator, de Nefarius.",
        "<download>Télécharge OpenController</download>, ouvre-le et connecte tes Joy-Con ou ta manette Pro. Les manettes déjà appairées n'ont pas besoin d'être appairées de nouveau.",
        "Pour viser au gyroscope, ouvre la page de la manette, puis « Motion ».",
      ],
      sections: [
        {
          h: "Où en est BetterJoy",
          p: [
            "L'original, de Davidobot, a publié sa dernière version en novembre 2021, et son auteur dit avoir peu de temps pour lui. Un fork de d3xMachina prend la suite, avec des corrections, les manettes NES, N64 et Famicom, et HidHide à la place de HidGuardian. Les deux fonctionnent sous Windows et montrent aux jeux une manette Xbox via ViGEmBus.",
          ],
        },
        {
          h: "Ce qui reste",
          p: [
            "Les Joy-Con fonctionnent en paire ou, séparés, chacun tenu à l'horizontale comme une manette à part. La manette Pro et les manettes SNES et N64 sont dans la liste. Le gyroscope vise dans n'importe quel jeu, et les émulateurs comme Cemu lisent le mouvement via DSU, comme ils lisaient le serveur Cemuhook de BetterJoy. Capture peut appuyer sur un bouton, taper un raccourci ou lancer une macro.",
          ],
        },
        {
          h: "Ce qui change",
          p: [
            "OpenController lit les manettes via SDL, donc une seule app gère tes manettes Switch à côté des manettes PlayStation, 8BitDo et autres, chacune comme un joueur, avec des profils qui changent selon le jeu au premier plan. Il fonctionne aussi sous Linux et Mac. BetterJoy est plus léger et fait uniquement pour les manettes Nintendo, et son fork est celui à essayer si tu veux le garder.",
          ],
        },
      ],
      related: ["switch-controller-on-pc", "gyro-aiming-on-pc", "ds4windows-alternative"],
    },
    "dsx-alternative": {
      title: "Une alternative à DSX",
      metaTitle: "Alternative à DSX : une app gratuite et open source pour ta DualSense sur PC",
      description: "DSX est une app payante pour la DualSense sous Windows. Ce qu'OpenController fait pareil, ce que seul DSX fait, et comment changer.",
      answer:
        "DSX est une app payante sur Steam pour la DualSense, la DualSense Edge et la DualShock 4 sous Windows, pensée pour les gâchettes adaptatives, le retour haptique et l'éclairage. OpenController est gratuit et open source : il montre ces manettes aux jeux comme des manettes Xbox, avec la visée au gyroscope, des profils et des effets de gâchette, et prend aussi en charge Switch, 8BitDo et des centaines d'autres.",
      steps: [
        "Ferme DSX, pour que les deux ne prennent pas la même manette. Si tu le gardes pour certains jeux, utilise l'un ou l'autre.",
        "<download>Télécharge OpenController</download>, ouvre-le et connecte ta DualSense en USB ou en Bluetooth. Sous Windows, la page « Requirements » installe ViGEmBus et HidHide.",
        "Pour un jeu qui prend en charge la DualSense telle quelle, active « Native mode » sur la page de la manette : le jeu reçoit les gâchettes adaptatives et, en filaire, le retour haptique.",
      ],
      sections: [
        {
          h: "Ce que font les deux",
          p: [
            "Les deux lisent la DualSense en USB et en Bluetooth, réassignent ses boutons, changent la couleur de la barre lumineuse, affichent la batterie et gardent les réglages dans des profils. Les deux peuvent donner de la résistance ou des vibrations aux gâchettes dans les jeux qui ne le font pas.",
          ],
        },
        {
          h: "Ce que seul DSX fait",
          p: [
            "Il transforme le son ou les vibrations du jeu en retour haptique sur la DualSense, propose plus de modes de gâchette et des mods pour certains jeux, et vend une extension pour l'audio et le retour haptique en Bluetooth. Il prend aussi en partie en charge les manettes PS VR2 Sense et Access.",
          ],
        },
        {
          h: "Ce que seul OpenController fait",
          p: [
            "Il est gratuit et open source, et fonctionne sous Linux et Mac en plus de Windows. Il lit les manettes Switch, 8BitDo, Flydigi et des centaines d'autres à côté de ta DualSense, chacune comme un joueur, avec la visée au gyroscope, Flick Stick et des réglages qui corrigent un stick qui dérive.",
          ],
        },
      ],
      related: ["ps5-controller-on-pc", "ds4windows-alternative", "gyro-aiming-on-pc"],
    },
    "gyro-aiming-on-pc": {
      title: "Viser au gyroscope sur PC",
      metaTitle: "Visée au gyroscope sur PC avec une manette PlayStation ou Switch",
      description: "Vise en tournant ta manette dans n'importe quel jeu PC, avec une DualSense, DualShock 4, Switch Pro, des Joy-Con ou un Steam Deck.",
      answer:
        "Avec OpenController, une manette avec gyroscope peut viser dans n'importe quel jeu PC : la tourner bouge le stick droit. Ça vaut pour la DualSense, la DualShock 4, la Switch Pro Controller, les Joy-Con, le Steam Deck et les manettes 8BitDo en mode D-input.",
      steps: [
        "<download>Télécharge OpenController</download>, ouvre-le et branche la manette.",
        "Sur sa page, ouvre « Motion » et choisis quand le gyroscope vise : tout le temps, quand la gâchette gauche est enfoncée, ou tant que tu maintiens un bouton.",
        "Monte ou baisse la sensibilité jusqu'à ce qu'un petit mouvement rapide du poignet donne le virage que tu veux.",
      ],
      sections: [
        {
          h: "Réglages fins",
          p: [
            "La visée peut avoir sa propre sensibilité, le haut et le bas peuvent être plus lents que les côtés, et un bouton peut mettre le gyroscope en pause pendant que tu replaces la manette. Sous « Advanced », l'accélération fait aller plus loin les mouvements rapides et la stabilisation calme une main qui tremble.",
          ],
        },
        {
          h: "Flick Stick",
          p: [
            "Sous Windows, le Flick Stick, dans « Sticks », tourne la caméra avec le stick droit comme le ferait une souris, avec le gyroscope pour la visée fine. Règle-le pour chaque jeu, avec l'accélération de la souris du jeu désactivée.",
          ],
        },
      ],
      related: ["ps5-controller-on-pc", "switch-controller-on-pc", "stick-drift-fix"],
    },
    "xinput-mode": {
      title: "Manette en mode XInput",
      metaTitle: "Manette en mode XInput sur PC : ce que ça veut dire et comment changer",
      description: "Pourquoi une manette en mode XInput cache ses boutons en plus et son gyroscope, et comment passer une manette 8BitDo, Flydigi ou autre dans un autre mode.",
      answer:
        "En mode XInput, la manette dit à Windows qu'elle est une manette Xbox 360, et Windows la donne directement aux jeux. Les jeux fonctionnent, mais seuls les boutons Xbox passent, et OpenController laisse la manette telle quelle. Pour réassigner les boutons, corriger le drift ou régler les gâchettes, passe la manette en mode D-input ou Switch.",
      sections: [
        {
          h: "Ce qui change en mode XInput",
          p: [
            "XInput ne transmet que les boutons, sticks et gâchettes Xbox. Les boutons arrière, le gyroscope et le pavé tactile n'envoient rien qu'un programme puisse lire. Comme Windows donne déjà la manette aux jeux, OpenController l'affiche avec un avertissement et n'en fait pas une manette Xbox, donc les réglages des boutons, sticks et gâchettes ne s'appliquent pas.",
          ],
        },
        {
          h: "8BitDo",
          p: [
            "Sur les modèles avec un sélecteur de mode, comme l'Ultimate 2.4G et la Pro 2, mets-le sur D (D-input). Sur les autres, éteins la manette, maintiens B et rallume-la sans lâcher. Si elle a un socle, pose-la dessus pour que le mode reste. L'Ultimate Bluetooth n'a pas de mode D-input : ses boutons arrière ne font que copier d'autres boutons, réglés dans l'app de 8BitDo.",
          ],
        },
        {
          h: "Flydigi",
          p: [
            "En mode 360, une Flydigi n'envoie que les boutons Xbox. Son mode Android envoie aussi C, Z et les boutons M : sur l'Apex 2, maintiens Pairing et Select pendant 3 secondes. L'app de Flydigi la remet en mode 360 chaque fois que tu cliques sur Apply.",
          ],
        },
        {
          h: "Autres manettes",
          p: [
            "Beaucoup de manettes choisissent leur mode avec un sélecteur ou un bouton maintenu à l'allumage. Cherche D-input, Android, PC ou Switch dans le manuel. Tu ne sais pas dans quel mode elle est ? <test>Le test de notre page d'accueil</test> montre ce que voit le PC.",
          ],
        },
        {
          h: "Après le changement",
          p: [
            "Ouvre OpenController. La manette apparaît avec un numéro de joueur, et sa page a « Buttons », « Sticks » et « Triggers ». Si les jeux la voient deux fois, installe HidHide depuis la page « Requirements ».",
          ],
        },
      ],
      related: ["controller-not-detected", "stick-drift-fix", "controller-works-in-menu-not-in-game"],
    },
    "stick-drift-fix": {
      title: "Corriger le drift d'un stick sur PC",
      metaTitle: "Corriger le drift d'une manette sur PC, pour tous les jeux",
      description: "Mesure un stick qui dérive, recentre-le et règle une zone morte juste assez grande, une fois, pour tous les jeux PC.",
      answer:
        "Un stick usé qui bouge tout seul peut souvent se corriger par logiciel : OpenController mesure sa position au repos, en fait son centre et règle une zone morte juste assez grande pour cacher le drift, dans tous les jeux.",
      steps: [
        "<download>Télécharge OpenController</download>, ouvre-le et branche la manette.",
        "Sur sa page, ouvre « Sticks » et clique sur « Measure ». Ne touche pas au stick, puis fais-lui faire le tour de son bord.",
        "Le centre, la zone morte et l'inclinaison maximale sont réglés d'après la mesure. Le dessin montre ce que reçoivent les jeux.",
      ],
      sections: [
        {
          h: "Les réglages",
          p: [
            "La zone morte ignore les petits mouvements autour du centre. L'anti-zone morte fait réagir les jeux au premier mouvement au-delà. L'inclinaison maximale compte comme poussé à fond un stick qui n'atteint plus son bord.",
          ],
        },
        {
          h: "Quand c'est le matériel",
          p: [
            "Si le drift est important, une zone morte qui le cache avale aussi les petits mouvements réels, et le stick doit être nettoyé ou remplacé. Pour un bouton usé qui appuie deux fois, le filtre de boutons, dans « Buttons », ignore le double appui.",
          ],
        },
      ],
      related: ["controller-not-detected", "gyro-aiming-on-pc"],
    },
  },
};

export default help;
