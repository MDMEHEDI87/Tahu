/**
 * Bilingual content dictionary for "A Letter for You".
 * Strict separation: zero English/Bangla mixing inside either mode.
 * Sincere, grounded prose — zero invented dates, events, or conversations.
 */
(function () {
  window.RomanticLetter = window.RomanticLetter || {};

  window.RomanticLetter.content = {
    en: {
      pageTitle: "A Letter for You — Israt Jahan Tanha",
      deskEyebrow: "A Letter Waiting to Be Read",
      deskHint: "Tap the seal or envelope to open",
      envToLabel: "To",
      envRecipient: "Israt Jahan Tanha",
      envLetterSalutation: "Dear Israt Jahan Tanha,",
      btnOpenLetter: "Open Your Letter",
      deskFrom: "With sincerity, from Mehedi Hasan",

      langAriaLabel: "Language selector",
      audioPlayLabel: "Play background music",
      audioPauseLabel: "Pause background music",
      audioMuteLabel: "Mute background music",
      audioUnmuteLabel: "Unmute background music",

      prevLabel: "Back",
      nextLabel: "Next",
      prevAria: "Previous page",
      nextAria: "Next page",
      pageCounter: (current, total) => `Page ${current} of ${total}`,

      chapters: [
        {
          roman: "Chapter I",
          label: "A Little Introduction",
          title: "A Little Introduction",
          salutation: "Dear Israt Jahan Tanha,",
          paragraphs: [
            "This is a small letter created especially for you — put together slowly, thoughtfully, and without any rush.",
            "In a world where messages disappear in seconds, I wanted to place a few sincere words on a quiet page, the way letters used to be written when someone wished to speak from the heart.",
            "Please take your time turning each page. Every word here is meant with warmth, honesty, and respect."
          ],
          signature: null
        },
        {
          roman: "Chapter II",
          label: "How We Connected",
          title: "How We Connected",
          salutation: "Dear Israt,",
          paragraphs: [
            "Our paths crossed simply enough — through Facebook, where we found ourselves talking and exchanging messages.",
            "I am not here to make it sound larger than it was. It began in an ordinary way, yet even simple conversations can leave a quiet warmth behind.",
            "Somehow, those moments made me pause and appreciate the fact that we had connected at all."
          ],
          signature: null
        },
        {
          roman: "Chapter III",
          label: "A First Impression",
          title: "A First Impression",
          salutation: "In honesty,",
          paragraphs: [
            "I have seen your photographs, and I want to say plainly and respectfully that I found you truly beautiful and appealing.",
            "There is a grace in your appearance that genuinely caught my attention and stayed with me longer than I expected.",
            "Still, I know a photograph can only show a glimpse. It made me sincerely curious to know the person behind those pictures — patiently and at your own pace."
          ],
          signature: null
        },
        {
          roman: "Chapter IV",
          label: "Something I Want to Say",
          title: "Something I Want to Say",
          salutation: "From Mehedi,",
          paragraphs: [
            "Sometimes, someone quietly becomes interesting to us, and we find ourselves wanting to know more about them — not because of any grand promise, simply because the feeling feels real.",
            "I do not pretend to know everything about you yet. What I do know is that my interest in you is genuine, calm, and thoughtful.",
            "I would love the chance to learn who you truly are, to listen, and to see if something meaningful can grow between us."
          ],
          signature: {
            prefix: "Sincerely yours,",
            name: "Mehedi Hasan"
          }
        },
        {
          roman: "Chapter V",
          label: "A Special Question",
          title: "A Special Question",
          salutation: "",
          paragraphs: [],
          isProposal: true,
          question: "Israt Jahan Tanha, Would You Like to Be My Life Partner?",
          subtext: "If you feel the same way, I would truly love to walk forward with you and build a meaningful future together — honestly, gently, and side by side.",
          yesLabel: "YES ❤️",
          timeLabel: "I NEED MORE TIME",
          signature: {
            prefix: "With respect and hope,",
            name: "Mehedi Hasan"
          }
        }
      ],

      outcomes: {
        yes: {
          kicker: "With Full Gratitude",
          title: "One Beautiful Beginning ❤️",
          body: "Thank you, Israt Jahan Tanha, for saying yes and trusting this sincere step. May this be the start of something calm, honest, kind, and lasting — built carefully one day at a time.",
          closing: "Always yours, Mehedi Hasan",
          shareLabel: "Share Your Reply",
          revisitLabel: "Read the Letter Again",
          shareTitle: "A Reply to Your Letter",
          shareText: "Yes, Mehedi Hasan — I read your letter, and I would love to begin this beautiful journey with you. ❤️ — Israt Jahan Tanha"
        },
        more_time: {
          kicker: "With Complete Respect",
          title: "Take All the Time You Need.",
          body: "Your comfort, peace of mind, and own decision matter more than anything else. There is no rush and no pressure at all — whenever you feel ready, I will be glad to hear from you.",
          closing: "With warm respect, Mehedi Hasan",
          shareLabel: "Share Your Reply",
          revisitLabel: "Read the Letter Again",
          shareTitle: "A Reply to Your Letter",
          shareText: "Thank you for the thoughtful letter, Mehedi Hasan. I appreciate your sincerity and would like a little more time to think calmly. — Israt Jahan Tanha"
        }
      },

      copiedToast: "Reply copied so you can send it anytime.",
      shareUnavailableToast: "Reply saved to your clipboard."
    },

    bn: {
      pageTitle: "আপনার জন্য একটি চিঠি — ইসরাত জাহান তানহা",
      deskEyebrow: "একটি চিঠি পড়ার অপেক্ষায়",
      deskHint: "খোলার জন্য সীলমোহর বা খামে স্পর্শ করুন",
      envToLabel: "প্রাপক",
      envRecipient: "ইসরাত জাহান তানহা",
      envLetterSalutation: "প্রিয় ইসরাত জাহান তানহা,",
      btnOpenLetter: "আপনার চিঠি খুলুন",
      deskFrom: "আন্তরিকতার সাথে, মেহেদী হাসান",

      langAriaLabel: "ভাষা নির্বাচন",
      audioPlayLabel: "সুর চালু করুন",
      audioPauseLabel: "সুর থামান",
      audioMuteLabel: "শব্দ বন্ধ করুন",
      audioUnmuteLabel: "শব্দ চালু করুন",

      prevLabel: "পূর্ববর্তী",
      nextLabel: "পরবর্তী",
      prevAria: "পূর্ববর্তী পৃষ্ঠা",
      nextAria: "পরবর্তী পৃষ্ঠা",
      pageCounter: (current, total) => {
        const bnDigits = ["০", "১", "২", "৩", "৪", "৫", "৬", "৭", "৮", "৯"];
        const toBn = (n) => String(n).replace(/\d/g, (d) => bnDigits[Number(d)]);
        return `পৃষ্ঠা ${toBn(current)} / ${toBn(total)}`;
      },

      chapters: [
        {
          roman: "অধ্যায় ১",
          label: "ছোট্ট একটি ভূমিকা",
          title: "ছোট্ট একটি ভূমিকা",
          salutation: "প্রিয় ইসরাত জাহান তানহা,",
          paragraphs: [
            "এই ছোট্ট চিঠিটি বিশেষভাবে আপনার জন্য তৈরি — একটু সময় নিয়ে, যত্ন করে, কোনো তাড়াহুড়ো ছাড়াই।",
            "যে সময়ে বার্তাগুলো মুহূর্তেই হারিয়ে যায়, আমি চেয়েছিলাম কিছু আন্তরিক কথা শান্ত একটি পাতায় লিখে রাখতে, ঠিক পুরোনো দিনের চিঠির মতো।",
            "অনুগ্রহ করে নিজের মতো সময় নিয়ে প্রতিটি পৃষ্ঠা উল্টান। এখানে প্রতিটি শব্দ লেখা হয়েছে উষ্ণতা, সততা এবং সম্মানের সাথে।"
          ],
          signature: null
        },
        {
          roman: "অধ্যায় ২",
          label: "আমাদের পরিচয়",
          title: "আমাদের পরিচয়",
          salutation: "প্রিয় ইসরাত,",
          paragraphs: [
            "আমাদের পরিচয় হয়েছিল খুব সাধারণভাবেই — ফেসবুকের মাধ্যমে, যেখানে আমাদের কিছু কথা হয়েছে ও বার্তা বিনিময় হয়েছে।",
            "আমি একে অতিরঞ্জিত করে বলতে চাই না। শুরুটা ছিল খুবই স্বাভাবিক, তবুও সাধারণ কথোপকথনও কখনো কখনো মনে এক নীরব উষ্ণতা রেখে যায়।",
            "সেই মুহূর্তগুলোই আমাকে থমকে ভাবতে শিখিয়েছে যে আমাদের পরিচয় হওয়াটা আমার কাছে সত্যিই ভালো লাগার বিষয়।"
          ],
          signature: null
        },
        {
          roman: "অধ্যায় ৩",
          label: "প্রথম অনুভূতি",
          title: "প্রথম অনুভূতি",
          salutation: "সত্যি বলতে,",
          paragraphs: [
            "আমি আপনার ছবিগুলো দেখেছি, এবং অত্যন্ত সম্মানের সাথে ও স্পষ্টভাবে বলতে চাই — আমার চোখে আপনাকে সত্যিই খুব সুন্দর ও আকর্ষণীয় লেগেছে।",
            "আপনার মাঝে এমন এক স্নিগ্ধ সৌন্দর্য আছে, যা আন্তরিকভাবে আমার দৃষ্টি কেড়েছে এবং আমার মনে দীর্ঘ সময় থেকে গেছে।",
            "তবুও আমি জানি, একটি ছবি কেবল এক ঝলক দেখায়। তাই আমি আপনাকে আরও ভালোভাবে জানার আন্তরিক আগ্রহ অনুভব করছি — ধৈর্য ও সম্মানের সাথে।"
          ],
          signature: null
        },
        {
          roman: "অধ্যায় ৪",
          label: "কিছু কথা যা বলতে চাই",
          title: "কিছু কথা যা বলতে চাই",
          salutation: "মেহেদীর পক্ষ থেকে,",
          paragraphs: [
            "কখনো কখনো কোনো একজন মানুষ খুব নীরবেই আমাদের কাছে কৌতূহলের ও ভালো লাগার হয়ে ওঠেন — বড় কোনো প্রতিশ্রুতির কারণে নয়, কেবল অনুভূতিটা সত্য বলে।",
            "আমি দাবি করছি না যে আমি আপনাকে পুরোপুরি চিনি। কিন্তু আমি জানি, আপনার প্রতি আমার আগ্রহটা সম্পূর্ণ আন্তরিক, শান্ত এবং সৎ।",
            "আমি চাই আপনাকে ধীরে ধীরে জানতে, আপনার কথা মন দিয়ে শুনতে, এবং দেখতে — আমাদের মাঝে অর্থবহ কিছু গড়ে উঠতে পারে কি না।"
          ],
          signature: {
            prefix: "আন্তরিক শুভকামনায়,",
            name: "মেহেদী হাসান"
          }
        },
        {
          roman: "অধ্যায় ৫",
          label: "একটি বিশেষ প্রশ্ন",
          title: "একটি বিশেষ প্রশ্ন",
          salutation: "",
          paragraphs: [],
          isProposal: true,
          question: "ইসরাত জাহান তানহা, আপনি কি আমার জীবনসঙ্গী হতে চাইবেন?",
          subtext: "আপনার অনুভূতিও যদি একই হয়, তবে আমি সত্যিই চাইব আপনার সাথে পথ চলতে এবং আন্তরিকতা, সম্মান ও ভালোবাসায় একটি অর্থবহ ভবিষ্যৎ গড়ে তুলতে।",
          yesLabel: "হ্যাঁ ❤️",
          timeLabel: "আমার আরও সময় প্রয়োজন",
          signature: {
            prefix: "শ্রদ্ধা ও আশার সাথে,",
            name: "মেহেদী হাসান"
          }
        }
      ],

      outcomes: {
        yes: {
          kicker: "অফুরন্ত কৃতজ্ঞতার সাথে",
          title: "একটি সুন্দর শুরু ❤️",
          body: "ধন্যবাদ, ইসরাত জাহান তানহা, এই আন্তরিক পদক্ষেপকে গ্রহণ করার জন্য এবং বিশ্বাস রাখার জন্য। আশা করি এটি হবে শান্ত, সৎ, মমতাময় ও দীর্ঘস্থায়ী এক পথচলার শুরু।",
          closing: "আন্তরিকতার সাথে, মেহেদী হাসান",
          shareLabel: "আপনার উত্তর পাঠান",
          revisitLabel: "চিঠিটি আবার পড়ুন",
          shareTitle: "আপনার চিঠির উত্তর",
          shareText: "হ্যাঁ, মেহেদী হাসান — আমি আপনার চিঠিটি পড়েছি, এবং আমি আপনার সাথে এই সুন্দর যাত্রা শুরু করতে চাই। ❤️ — ইসরাত জাহান তানহা"
        },
        more_time: {
          kicker: "পূর্ণ সম্মানের সাথে",
          title: "যতটা সময় প্রয়োজন, নিন।",
          body: "আপনার স্বস্তি, মানসিক শান্তি এবং নিজস্ব সিদ্ধান্তই সবচেয়ে গুরুত্বপূর্ণ। কোনো তাড়াহুড়ো নেই, কোনো চাপও নেই — আপনি যখন প্রস্তুত মনে করবেন, আপনার কথা জানতে পারলে আমি খুশি হব।",
          closing: "উষ্ণ সম্মানের সাথে, মেহেদী হাসান",
          shareLabel: "আপনার উত্তর পাঠান",
          revisitLabel: "চিঠিটি আবার পড়ুন",
          shareTitle: "আপনার চিঠির উত্তর",
          shareText: "সুন্দর ও আন্তরিক চিঠিটির জন্য ধন্যবাদ, মেহেদী হাসান। আপনার সততা আমি সম্মান করি, আর শান্তভাবে ভাবার জন্য আমার একটু সময় প্রয়োজন। — ইসরাত জাহান তানহা"
        }
      },

      copiedToast: "উত্তরটি কপি করা হয়েছে, যখন খুশি পাঠাতে পারবেন।",
      shareUnavailableToast: "উত্তরটি ক্লিপবোর্ডে সংরক্ষণ করা হয়েছে।"
    }
  };
})();
