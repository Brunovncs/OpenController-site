import type { Dated } from "./guides";

/**
 * Help pages, one per problem people search for, at /help/<slug>. Server only. Facts must match the
 * app's README and CHANGELOG. In bodies, <test>, <download>, <list> and <contact> link to the home
 * page, and the other tags to a guide or help page (see app/[lang]/help/[slug]/page.tsx).
 *
 * `updated` is the day an article's text last changed, for the sitemap and the page's dateModified:
 * set it here whenever the text changes, in English and the translations alike. A translation sets
 * its own only when it changed alone, later (lib/help.ts takes the newer).
 */
const help = {
  index: {
    title: "Help",
    metaTitle: "Controller help for PC games | OpenController",
    description: "Answers to the usual problems with controllers on PC: a PS5 or PS4 controller, Switch controllers, games that ignore your controller, drift and gyro aiming.",
    lead: "Short answers to the problems people run into with controllers on PC.",
  },
  ui: {
    home: "Home",
    help: "Help",
    answer: "In short",
    steps: "Step by step",
    related: "Related",
    download: "Download OpenController",
    test: "Test your controller",
    free: "Free and open source, for Windows, Linux and Mac.",
  },
  articles: {
    "ps5-controller-on-pc": {
      updated: "2026-12-09",
      title: "Use a PS5 controller on PC",
      metaTitle: "How to use a PS5 controller (DualSense) on PC",
      description: "Connect a DualSense by cable or Bluetooth and play any PC game with it, even games that only know the Xbox controller.",
      answer:
        "Windows sees a DualSense, but many games only understand Xbox controllers. OpenController shows your DualSense to games as an Xbox controller, so it works in all of them, and keeps the extras: gyro, touchpad and the mic button.",
      steps: [
        "<download>Download OpenController</download> and open it. On Windows, its Requirements page installs the two free drivers it needs.",
        "Connect the DualSense with a USB cable, or pair it by Bluetooth: hold Create and the PS button until the light flashes, then add it in Windows' Bluetooth settings.",
        "It shows up in the window with a player number. Open your game and play.",
      ],
      sections: [
        {
          h: "Adaptive triggers and haptics",
          p: [
            "Games see an Xbox controller, so they can't use the adaptive triggers. Native mode, on the controller's page, gives the real DualSense back to the games that support it, with their triggers and, over the cable, haptic feedback. Or the Triggers section gives them effects of its own, in any game: resistance, vibration or a click. It does the same on the Flydigi Apex 3, 4 and 5, whose triggers push back too.",
          ],
        },
        {
          h: "Gyro, touchpad and mic",
          p: [
            "Turning the controller can aim: always, while aiming or while you hold a button. The touchpad and the mic button can press Xbox buttons, keys or macros. On Windows the touchpad can also move the mouse, and the mic button can mute the PC's microphone.",
          ],
        },
        {
          h: "Steam games",
          p: [
            "If Steam Input is on for PlayStation controllers, Steam reads the DualSense too and a press can count twice. Turn off PlayStation support in Steam's controller settings.",
          ],
        },
      ],
      related: ["ps4-controller-on-pc", "controller-works-in-menu-not-in-game", "gyro-aiming-on-pc"],
    },
    "ps4-controller-on-pc": {
      updated: "2026-11-18",
      title: "Use a PS4 controller on PC",
      metaTitle: "How to use a PS4 controller (DualShock 4) on PC",
      description: "Play PC games with a DualShock 4 by cable, Bluetooth or Sony's wireless adaptor, with the light bar showing your player.",
      answer:
        "Many PC games don't read a PS4 controller. OpenController shows it to them as an Xbox controller, by cable, Bluetooth or Sony's wireless adaptor, and its light bar shows your player number.",
      steps: [
        "<download>Download OpenController</download> and open it. On Windows, its Requirements page installs the two free drivers it needs.",
        "Connect the DualShock 4 with a USB cable, or pair it by Bluetooth: hold Share and the PS button until the light flashes, then add it in Windows' Bluetooth settings.",
        "Its light turns the colour of its player. Open your game and play.",
      ],
      sections: [
        {
          h: "Touchpad and gyro",
          p: [
            "The touchpad gives three buttons besides its click: its left half, its right half and two fingers. Each can press an Xbox button, a key or a macro. Turning the controller can aim, like a mouse in your hand.",
          ],
        },
        {
          h: "Light bar",
          p: [
            "The light shows the player's colour, as on a PlayStation, a colour you pick, or the battery from green to red. It blinks when the battery is low.",
          ],
        },
        {
          h: "Coming from DS4Windows",
          p: ["DS4Windows did this for years and is no longer maintained. <ds4windows>Here is what changes</ds4windows> if you move to OpenController."],
        },
      ],
      related: ["ds4windows-alternative", "ps5-controller-on-pc", "controller-works-in-menu-not-in-game"],
    },
    "switch-controller-on-pc": {
      updated: "2026-11-18",
      title: "Use a Switch Pro Controller or Joy-Con on PC",
      metaTitle: "How to use a Switch Pro Controller or Joy-Con on PC",
      description: "Play PC games with a Switch Pro Controller or Joy-Cons, as a pair or held sideways, with the buttons where you expect them.",
      answer:
        "OpenController makes the Switch Pro Controller and Joy-Cons work in PC games as Xbox controllers. A pair of Joy-Cons plays as one controller, or as two, one per friend, held sideways.",
      steps: [
        "<download>Download OpenController</download> and open it. On Windows, its Requirements page installs the two free drivers it needs.",
        "Pair the controller by Bluetooth: hold its small sync button until the lights run, then add it in Windows' Bluetooth settings. The Pro Controller also works with a USB cable.",
        "It shows up in the window with a player number. Open your game and play.",
      ],
      sections: [
        {
          h: "A or B?",
          p: [
            "Buttons follow their place, so the bottom button is A in games, as on an Xbox controller. To use the letters as printed, turn on Use the controller's letters under All buttons, on the controller's page.",
          ],
        },
        {
          h: "Two players on one pair",
          p: [
            "On the pair's page, Split Joy-Cons makes each Joy-Con a controller of its own, held sideways: stick on the left, buttons on the right, SL and SR as the bumpers. Join Joy-Cons puts them back. It's experimental, on Windows and Linux.",
          ],
        },
        {
          h: "Gyro and Capture",
          p: ["Both have a gyro, so turning the controller can aim. The Capture button can press an Xbox button, a key or a macro."],
        },
      ],
      related: ["gyro-aiming-on-pc", "controller-works-in-menu-not-in-game", "controller-not-detected"],
    },
    "controller-works-in-menu-not-in-game": {
      updated: "2026-11-18",
      title: "Controller works in menus but not in the game",
      metaTitle: "Controller works in menus but not in game on PC: the fix",
      description: "Your controller moves Steam or Windows menus but does nothing in the game. Why it happens and how to fix it.",
      answer:
        "This usually means the game only reads Xbox controllers, while Windows and the launcher read yours fine. OpenController shows your controller to games as an Xbox controller, which fixes it in most games.",
      sections: [
        {
          h: "Why it happens",
          p: [
            "Windows has more than one way for programs to read controllers. Launchers and menus often use one that sees any controller. Many games only use XInput, which only sees Xbox controllers, so a PlayStation, Switch or generic controller is invisible to them.",
          ],
        },
        {
          h: "The fix",
          p: [
            "<download>Download OpenController</download>, open it and connect your controller. When it shows up with a player number, games see it as an Xbox controller. Restart the game if it was already open.",
          ],
        },
        {
          h: "If presses count twice",
          p: [
            "Steam Input or the game may still read the original controller next to the Xbox one. HidHide, offered on the Requirements page, hides the originals from games: restart the game after installing it. With Steam, turn off PlayStation or Switch support in its controller settings.",
          ],
        },
        {
          h: "Still nothing",
          p: [
            "Some games only listen to the first controller. Drag your controller's tile onto Player 1's to swap them. Keys and macros from extra buttons don't reach games running as administrator.",
          ],
        },
      ],
      related: ["controller-not-detected", "ps5-controller-on-pc", "ps4-controller-on-pc"],
    },
    "controller-not-detected": {
      updated: "2026-11-18",
      title: "PC does not recognize the controller",
      metaTitle: "PC not recognizing your controller? Check this first",
      description: "What to check when the PC doesn't see your controller, and how to get a generic or unknown controller working in games.",
      answer:
        "First see whether the PC reads it at all: <test>the test on our home page</test> shows any controller in seconds and says what it is. If it shows up there, the PC sees it, and OpenController can make games see it too.",
      sections: [
        {
          h: "Check the basics",
          p: [
            "Try another cable: some only charge. Plug it straight into the PC, not a hub. For Bluetooth, put the controller in pairing mode and add it in Windows' settings. On 8BitDo and similar pads, check the mode switch: in XInput mode the extra buttons and gyro stay hidden.",
          ],
        },
        {
          h: "Generic and unknown controllers",
          p: [
            "Most generic controllers copy the chip of an Xbox, PlayStation or Switch controller and work as one. If OpenController can't read the buttons of yours, its page offers Map the buttons: it lights each part on the drawing and you press it. After that it works as an Xbox controller.",
          ],
        },
        {
          h: "Ask for it",
          p: ["Report a problem, on the controller's Information page, sends its details so it can be added. You can also <contact>write to us</contact>."],
        },
      ],
      related: ["controller-works-in-menu-not-in-game", "switch-controller-on-pc"],
    },
    // Checked 2026-12-11:
    // - github.com/Ryochan7/DS4Windows returns 404 (gh api repos/Ryochan7/DS4Windows); it had been
    //   archived on 2024-01-01.
    // - github.com/schmaldeo/DS4Windows: archived, read-only since 2026-03-05.
    // - github.com/Jays2Kings/DS4Windows: archived in 2021.
    // - github.com/ds4windowsapp/DS4Windows, homepage ds4-windows.com, created 2026-02-09 and not a
    //   fork, publishes a "DS4Windows v3.5" marked "Official"; Ryochan7 had called ds4-windows.com a
    //   fan made site (Ryochan7/DS4Windows discussion #2903, now offline with the repository).
    // - HidGuardian: archived, "Its direct successor is HidHide"; removing it by hand "could end up
    //   with no keyboard/mouse" (docs.nefarius.at/projects/HidGuardian/ and its Gen1 installation
    //   page). github.com/nefarius/Legacinator "Detects and removes HidGuardian".
    "ds4windows-alternative": {
      updated: "2026-12-11",
      title: "A DS4Windows alternative",
      metaTitle: "DS4Windows alternative: free, open source and maintained",
      description: "Ryochan7's DS4Windows is offline and the last fork is archived. OpenController does the same job for PlayStation controllers and covers Switch, 8BitDo and hundreds more.",
      answer:
        "Ryochan7's DS4Windows, the version most people used, no longer opens on GitHub, and schmaldeo's fork, the last one updated, was archived in March 2026. OpenController is a free, open source app that does the same job for PlayStation controllers and also covers Switch, 8BitDo and hundreds of others.",
      steps: [
        "In DS4Windows' settings, turn off Run at Startup. Close it and delete its folder, or uninstall it from Windows' apps if you installed it.",
        "Keep ViGEmBus and HidHide. OpenController uses both as they are.",
        "If you used DS4Windows years ago, an old driver called HidGuardian may still be installed. Its own author replaced it with HidHide. Nefarius' Legacinator finds it and removes it safely.",
        "<download>Download OpenController</download>, open it and connect your controller.",
      ],
      sections: [
        {
          h: "Where DS4Windows stands",
          p: [
            "Jays2Kings' original was archived in 2021. Ryochan7's continuation, the one most guides link to, now shows a not found page on GitHub, and schmaldeo's fork was archived on 5 March 2026. Sites and accounts its authors don't run still offer downloads under its name, some calling themselves official. Install only what comes from a page you can check: OpenController's downloads are on this site and on GitHub, each with its SHA-256.",
          ],
        },
        {
          h: "What carries over",
          p: [
            "Your DualShock 4 or DualSense becomes an Xbox controller in games, several at once, each with its player number on its light. Gyro aiming, the touchpad as buttons, the light bar's colour and battery, and profiles that switch with the game in front are all there. It uses the same free drivers, ViGEmBus and HidHide.",
          ],
        },
        {
          h: "What is different",
          p: [
            "It reads controllers through SDL, so it is not limited to PlayStation pads. It runs on Windows, Linux and Mac, where it adds buttons and lights but no virtual controllers. Showing games a DualShock 4 instead of an Xbox controller exists on Windows, as an experimental option.",
          ],
        },
        {
          h: "Before you delete anything",
          p: [
            "Removing HidGuardian by hand, without its own steps, can leave the keyboard and mouse dead until it is put back. That is why the Legacinator is the safer way. If you uninstall ViGEmBus or HidHide because nothing else needs them, OpenController offers them again on the Requirements page.",
          ],
        },
      ],
      related: ["ps4-controller-on-pc", "ps5-controller-on-pc", "gyro-aiming-on-pc"],
    },
    "gyro-aiming-on-pc": {
      updated: "2026-12-09",
      title: "Gyro aiming on PC",
      metaTitle: "Gyro aiming on PC with a PlayStation or Switch controller",
      description: "Aim by turning your controller in any PC game, with a DualSense, DualShock 4, Switch Pro, Joy-Con or Steam Deck.",
      answer:
        "With OpenController, a controller with a gyro can aim in any PC game: turning it moves the right stick. That covers the DualSense, DualShock 4, Switch Pro Controller, Joy-Cons, Steam Deck and 8BitDo pads in D-input mode.",
      steps: [
        "<download>Download OpenController</download>, open it and connect the controller.",
        "On its page, open Motion and pick when the gyro aims: always, while the left trigger is pulled, or while you hold a button.",
        "Turn the sensitivity up or down until a quick wrist turn covers the turn you want.",
      ],
      sections: [
        {
          h: "Fine tuning",
          p: [
            "Aiming can have its own sensitivity, up and down can be slower than sideways, and a button can pause the gyro while you put the controller back. Under Advanced, acceleration makes fast turns go further and steadying holds a shaking hand still.",
          ],
        },
        {
          h: "Flick Stick",
          p: [
            "On Windows, Flick Stick, under Sticks, turns the camera with the right stick as a mouse would, with the gyro for fine aim. Set it up per game, with the game's mouse acceleration off.",
          ],
        },
      ],
      related: ["ps5-controller-on-pc", "switch-controller-on-pc", "stick-drift-fix"],
    },
    "xinput-mode": {
      updated: "2026-12-11",
      title: "Controller in XInput mode",
      metaTitle: "Controller in XInput mode on PC: what it means and how to switch",
      description: "Why a controller in XInput mode hides its extra buttons and gyro, and how to switch 8BitDo, Flydigi and other controllers to another mode.",
      answer:
        "In XInput mode a controller tells Windows it is an Xbox 360 controller, and Windows hands it straight to games. Games work, but only the Xbox buttons get through, and OpenController leaves it as it is. To remap it, fix drift or tune its triggers, switch it to its D-input or Switch mode.",
      sections: [
        {
          h: "What changes in XInput mode",
          p: [
            "XInput carries only the Xbox buttons, sticks and triggers. Back buttons, gyro and touchpads send nothing a program can read. Since Windows already gives the controller to games, OpenController shows it with a note and does not make an Xbox controller of it, so its button, stick and trigger settings don't apply.",
          ],
        },
        {
          h: "8BitDo",
          p: [
            "On models with a mode switch, such as the Ultimate 2.4G and the Pro 2, move it to D (D-input). On others, turn the controller off, hold B and turn it back on while still holding it. If it has a dock, put it there so the mode sticks. The Ultimate Bluetooth has no D-input mode: its back buttons only copy other buttons, set in 8BitDo's app.",
          ],
        },
        {
          h: "Flydigi",
          p: [
            "In 360 mode a Flydigi sends only the Xbox buttons. Its Android mode also sends C, Z and the M buttons: on the Apex 2, hold Pairing and Select for 3 seconds. Flydigi's app puts it back in 360 mode each time you click Apply there.",
          ],
        },
        {
          h: "Other controllers",
          p: [
            "Many controllers pick their mode with a switch or a button held while turning them on. Look for D-input, Android, PC or Switch in the manual. Not sure which mode it is in? <test>The test on our home page</test> shows what the PC sees.",
          ],
        },
        {
          h: "After switching",
          p: [
            "Open OpenController. The controller now shows up with a player number, and its page has Buttons, Sticks and Triggers. If games see it twice, install HidHide from the Requirements page.",
          ],
        },
      ],
      related: ["controller-not-detected", "stick-drift-fix", "controller-works-in-menu-not-in-game"],
    },
    "stick-drift-fix": {
      updated: "2026-12-09",
      title: "Fix stick drift on PC",
      metaTitle: "Fix controller stick drift on PC, for every game",
      description: "Measure a drifting stick, re-centre it and set a deadzone just big enough, once, for every PC game.",
      answer:
        "A worn stick that moves by itself can often be fixed in software: OpenController measures where it rests, makes that its centre and sets a deadzone just big enough to hide the drift, in every game.",
      steps: [
        "<download>Download OpenController</download>, open it and connect the controller.",
        "On its page, open Sticks and click Measure. Leave the stick alone, then roll it around its edge.",
        "The centre, deadzone and full tilt are set from what it measured. The drawing shows what games get.",
      ],
      sections: [
        {
          h: "The settings",
          p: [
            "The deadzone ignores small movements around the centre. The anti-deadzone makes games react to the first movement past it. Full tilt counts a stick that no longer reaches its edge as pushed all the way.",
          ],
        },
        {
          h: "When it's the hardware",
          p: [
            "If the drift is large, a deadzone that hides it also swallows small real movements, and the stick needs cleaning or replacing. For a worn button that presses twice, the button filter, under Buttons, ignores the double press.",
          ],
        },
      ],
      related: ["controller-not-detected", "gyro-aiming-on-pc"],
    },
  },
};

type Articles = typeof help.articles;
export type HelpSlug = keyof Articles;
export type HelpMessages = Omit<typeof help, "articles"> & { articles: { [K in HelpSlug]: Dated<Articles[K]> } };

const typed: HelpMessages = help;
export default typed;
