import type { Language } from '../types';

export interface HomeEditCategoryCopy {
  title: string;
  question: string;
  suggestion: string;
  refineQuestion: string;
  placeholder: string;
  options: Record<string, string>;
}

export interface HomeEditCopy {
  title: string;
  skip: string;
  select: string;
  undo: string;
  swipeHint: string;
  allSetHeading: string;
  allSetBody: string;
  selectionsHeading: string;
  selectionsSubtitle: string;
  scheduleNow: string;
  viewDemoPlan: string;
  remindMeLater: string;
  editReminder: string;
  removeLabel: string;
  demoScheduled: string;
  reminderSet: string;
  emptySelectionsTitle: string;
  emptySelectionsBody: string;
  reviewCategories: string;
  scheduleSheetSubtitle: string;
  scheduleSheetOtherLabel: string;
  scheduleSheetContinue: string;
  scheduleSheetChecking: string;
  scheduleSheetQueueTitle: string;
  scheduleSheetQueueSubtitle: string;
  scheduleSheetEditSelection: string;
  scheduleSheetScheduleOne: string;
  scheduleSheetNotScheduled: string;
  scheduleSheetEditServices: string;
  scheduleSheetScheduledOf: string;
  scheduleSheetUnsupported: string;
  scheduleSheetNoService: string;
  scheduleSheetClarifyPrefix: string;
  scheduleSheetHazardousTitle: string;
  scheduleSheetHazardousBody: string;
  privacyAiNote: string;
  orDescribeDirectly: string;
  categories: Record<string, HomeEditCategoryCopy>;
}

export interface LanguagePack {
  label: string;
  speechLang: string;
  headerTitle: string;
  headline: string;
  subtitle: string;
  placeholder: string;
  promptsTitle: string;
  prompts: string[];
  ctaFind: string;
  listeningHint: string;
  stopLabel: string;
  micDeniedTitle: string;
  micDeniedBody: string;
  micUnsupportedTitle: string;
  micUnsupportedBody: string;
  micNoSpeechBody: string;
  tryAgain: string;
  loadingTitle: string;
  loadingSubtitle: string;
  yourNote: string;
  quickCheck: string;
  continueBtn: string;
  customAnswerPlaceholder: string;
  suggestHeader: string;
  singleMatchHeadline: string;
  twoMatchesHeadline: string;
  matchedAutomatically: string;
  basedOnNote: string;
  exploreService: string;
  saveForLater: string;
  savedLabel: string;
  notForMe: string;
  noServiceHeadline: string;
  wantReminder: string;
  wantReminderDesc: string;
  addToCalendar: string;
  backToUc: string;
  describeSomethingElse: string;
  describeHomeNeed: string;
  browseUc: string;
  aiUnavailableHeadline: string;
  safetyHeader: string;
  safetyStepsTitle: string;
  homeEdit: HomeEditCopy;
}

export const I18N: Record<Language, LanguagePack> = {
  en: {
    label: 'English',
    speechLang: 'en-IN',
    headerTitle: 'For your home',
    headline: 'What can we help you with?',
    subtitle: "Tell us in your own words — we'll match the right Urban Company service or help you plan ahead.",
    placeholder: 'Type anything — e.g. my kitchen tap is leaking, or we have guests arriving this weekend...',
    promptsTitle: 'Common things customers ask about',
    prompts: [
      'My kitchen tap is leaking.',
      'My sofa needs cleaning.',
      "My AC isn't cooling properly.",
      "I'm expecting guests soon.",
    ],
    ctaFind: 'Find matching care',
    listeningHint: 'Listening... tap text to edit',
    stopLabel: 'Stop',
    micDeniedTitle: 'Microphone access is off',
    micDeniedBody: 'Allow microphone access in your browser or device settings to use voice input, or type your need above.',
    micUnsupportedTitle: 'Voice input unavailable in this browser',
    micUnsupportedBody: 'Live speech dictation is not supported by this browser. You can type your need directly above.',
    micNoSpeechBody: 'No speech was detected. Try speaking clearly or type your need above.',
    tryAgain: 'Try again',
    loadingTitle: 'Matching your need',
    loadingSubtitle: 'Looking for the right service based on your note.',
    yourNote: 'Your note',
    quickCheck: 'Quick check',
    continueBtn: 'Continue',
    customAnswerPlaceholder: 'Or add a short detail...',
    suggestHeader: 'Care match & prep',
    singleMatchHeadline: "Here's what we suggest",
    twoMatchesHeadline: 'Two services match your note',
    matchedAutomatically: 'Matched automatically',
    basedOnNote: 'Based on your note',
    exploreService: 'Explore service',
    saveForLater: 'Save for later',
    savedLabel: 'Saved',
    notForMe: 'Not for me',
    noServiceHeadline: "You're all set for now.",
    wantReminder: 'Want a reminder later?',
    wantReminderDesc: 'Add a reminder to your calendar.',
    addToCalendar: 'Add to calendar',
    backToUc: 'Back to Urban Company',
    describeSomethingElse: 'Describe something else',
    describeHomeNeed: 'Describe a home need',
    browseUc: 'Browse Urban Company',
    aiUnavailableHeadline: "Couldn't load a suggestion right now",
    safetyHeader: 'Safety guidance',
    safetyStepsTitle: 'Immediate safety steps',
    homeEdit: {
      title: 'The Home Edit',
      skip: 'Skip',
      select: 'Select',
      undo: 'Undo',
      swipeHint: 'Swipe left to skip · right to select',
      allSetHeading: "You're all set!",
      allSetBody: "Nothing needs attention right now. We're here whenever you need us.",
      selectionsHeading: 'Your selections',
      selectionsSubtitle: "Take care of what matters, whenever you're ready.",
      scheduleNow: 'Schedule now',
      viewDemoPlan: 'View demo plan',
      remindMeLater: 'Remind me later',
      editReminder: 'Edit reminder',
      removeLabel: 'Remove',
      demoScheduled: 'Demo scheduled',
      reminderSet: 'Reminder set',
      emptySelectionsTitle: 'No categories selected',
      emptySelectionsBody: 'Nothing picked yet. Explore more services below.',
      reviewCategories: 'Review categories',
      scheduleSheetSubtitle: 'Select all that apply.',
      scheduleSheetOtherLabel: 'Describe briefly what you need',
      scheduleSheetContinue: 'Continue',
      scheduleSheetChecking: 'Checking your note...',
      scheduleSheetQueueTitle: 'Schedule each service',
      scheduleSheetQueueSubtitle:
        'These services need separate bookings. Schedule them one by one — your selections stay saved.',
      scheduleSheetEditSelection: 'Edit selection',
      scheduleSheetScheduleOne: 'Schedule',
      scheduleSheetNotScheduled: 'Ready to schedule',
      scheduleSheetEditServices: 'Edit services',
      scheduleSheetScheduledOf: 'scheduled',
      scheduleSheetUnsupported:
        "We couldn't match that to a supported Urban Company service. Choose from the options above or try different wording.",
      scheduleSheetNoService: 'A professional visit may not be needed right now.',
      scheduleSheetClarifyPrefix: 'A quick detail would help:',
      scheduleSheetHazardousTitle: 'Please prioritise safety first',
      scheduleSheetHazardousBody:
        'This sounds like a potential safety hazard and should not be handled through a standard home service booking.',
      privacyAiNote:
        "Notes you type may be checked by AI to match a service. Please don't share names, phone numbers, or addresses.",
      orDescribeDirectly: 'Or describe a need directly',
      categories: {
        'home-cleaning': {
          title: 'Home cleaning',
          question: 'Could your home use a little refresh?',
          suggestion: 'Could cover bathroom, kitchen, sofa, or full-home cleaning.',
          refineQuestion: 'What would you like cleaned?',
          placeholder: 'e.g. Balcony tiles, mattress, or carpet stains',
          options: {
            'clean-bathroom': 'Bathroom cleaning',
            'clean-kitchen': 'Kitchen cleaning',
            'clean-sofa': 'Sofa cleaning',
            'clean-full-home': 'Full-home cleaning',
            'clean-other': 'Other',
          },
        },
        'ac-care': {
          title: 'AC care',
          question: 'Is your AC keeping you comfortable?',
          suggestion: 'Options include routine servicing, cooling checks, or leak inspection.',
          refineQuestion: 'What does your AC need?',
          placeholder: 'e.g. Bedroom split AC, unusual noise, or dusty smell',
          options: {
            'ac-regular': 'Regular servicing',
            'ac-cooling': 'Cooling issue',
            'ac-leakage': 'Water leakage',
            'ac-other': 'Other issue',
          },
        },
        plumbing: {
          title: 'Plumbing',
          question: 'Are your taps and drains working well?',
          suggestion: 'Covers leaking taps, blocked drains, or fixture checks.',
          refineQuestion: 'What needs attention?',
          placeholder: 'e.g. Low water pressure or flush tank issue',
          options: {
            'plumb-leak': 'Leaking tap',
            'plumb-drain': 'Blocked drain',
            'plumb-fittings': 'Fittings',
            'plumb-other': 'Other issue',
          },
        },
        electrical: {
          title: 'Electrical',
          question: 'Are your lights, fans and switches working properly?',
          suggestion: 'Covers fans, lights, switches, or wall socket checks.',
          refineQuestion: 'What needs attention?',
          placeholder: 'e.g. Fan regulator or balcony light',
          options: {
            'elec-fan': 'Fan',
            'elec-lights': 'Lights',
            'elec-switches': 'Switches or sockets',
            'elec-other': 'Other issue',
          },
        },
        'appliance-care': {
          title: 'Appliance care',
          question: 'Is everything running smoothly?',
          suggestion: 'Includes washing machine, fridge, microwave, or geyser checks.',
          refineQuestion: 'Which appliance needs attention?',
          placeholder: 'e.g. Chimney, dishwasher, or specific symptom',
          options: {
            'app-washer': 'Washing machine',
            'app-fridge': 'Refrigerator',
            'app-microwave': 'Microwave',
            'app-geyser': 'Geyser',
            'app-other': 'Other issue',
          },
        },
        carpentry: {
          title: 'Carpentry',
          question: 'Anything around your home that needs fixing?',
          suggestion: 'Covers doors, locks, hinges, or furniture fittings.',
          refineQuestion: 'What needs attention?',
          placeholder: 'e.g. Wardrobe drawer or curtain rod',
          options: {
            'carp-door': 'Door or lock',
            'carp-furniture': 'Furniture',
            'carp-hinges': 'Hinges or fittings',
            'carp-other': 'Other issue',
          },
        },
        'beauty-grooming': {
          title: 'Beauty and salon',
          question: 'Time for a little self-care?',
          suggestion: "At-home women's salon or men's grooming care.",
          refineQuestion: 'What kind of care would you like to schedule?',
          placeholder: 'e.g. Haircut, facial, or relaxing massage',
          options: {
            'beauty-women': "Women's salon",
            'beauty-men': "Men's grooming",
            'beauty-other': 'Other',
          },
        },
        'pest-control': {
          title: 'Pest control',
          question: 'Noticed any unwanted visitors at home?',
          suggestion: 'Targeted checks for cockroaches, ants, or general home pests.',
          refineQuestion: 'What have you noticed?',
          placeholder: 'e.g. Near kitchen sink, pantry, or balcony',
          options: {
            'pest-cockroaches': 'Cockroaches',
            'pest-ants': 'Ants',
            'pest-other': 'Other pests',
          },
        },
      },
    },
  },
  hi: {
    label: 'हिंदी',
    speechLang: 'hi-IN',
    headerTitle: 'आपके घर के लिए',
    headline: 'हम आपकी क्या मदद कर सकते हैं?',
    subtitle: 'अपने शब्दों में बताएं — हम सही अर्बन कंपनी सेवा या आगे की योजना सुझाएंगे।',
    placeholder: 'कुछ भी लिखें या बोलें — जैसे किचन का नल टपक रहा है, या इस हफ्ते मेहमान आ रहे हैं...',
    promptsTitle: 'ग्राहक अक्सर क्या पूछते हैं',
    prompts: [
      'मेरी किचन का नल टपक रहा है।',
      'मेरे सोफे की सफाई करवानी है।',
      'मेरा एसी ठीक से ठंडा नहीं कर रहा है।',
      'जल्द ही घर पर मेहमान आने वाले हैं।',
    ],
    ctaFind: 'सही सेवा खोजें',
    listeningHint: 'सुन रहे हैं... बदलने के लिए टेक्स्ट पर टैप करें',
    stopLabel: 'रोकें',
    micDeniedTitle: 'माइक्रोफ़ोन अनुमति बंद है',
    micDeniedBody: 'बोलकर लिखने के लिए ब्राउज़र सेटिंग्स में माइक्रोफ़ोन की अनुमति दें, या ऊपर अपनी जरूरत टाइप करें।',
    micUnsupportedTitle: 'इस ब्राउज़र में वॉइस इनपुट उपलब्ध नहीं है',
    micUnsupportedBody: 'लाइव वॉइस टाइपिंग इस ब्राउज़र में समर्थित नहीं है। आप ऊपर सीधे लिख सकते हैं।',
    micNoSpeechBody: 'कोई आवाज़ सुनाई नहीं दी। दोबारा कोशिश करें या ऊपर टाइप करें।',
    tryAgain: 'फिर से कोशिश करें',
    loadingTitle: 'आपकी जरूरत का मिलान हो रहा है',
    loadingSubtitle: 'आपके नोट के आधार पर सही सेवा खोजी जा रही है।',
    yourNote: 'आपका नोट',
    quickCheck: 'एक छोटा सवाल',
    continueBtn: 'आगे बढ़ें',
    customAnswerPlaceholder: 'या संक्षिप्त विवरण लिखें...',
    suggestHeader: 'सुझाई गई सेवा',
    singleMatchHeadline: 'हमारा सुझाव',
    twoMatchesHeadline: 'आपके नोट के लिए दो सेवाएं मिलीं',
    matchedAutomatically: 'स्वचालित मिलान',
    basedOnNote: 'आपके नोट के आधार पर',
    exploreService: 'सेवा देखें',
    saveForLater: 'बाद के लिए सेव करें',
    savedLabel: 'सेव किया गया',
    notForMe: 'मेरे लिए नहीं',
    noServiceHeadline: 'अभी सब ठीक है।',
    wantReminder: 'क्या बाद में रिमाइंडर चाहिए?',
    wantReminderDesc: 'अपने कैलेंडर में रिमाइंडर जोड़ें।',
    addToCalendar: 'कैलेंडर में जोड़ें',
    backToUc: 'अर्बन कंपनी पर वापस जाएं',
    describeSomethingElse: 'कुछ और बताएं',
    describeHomeNeed: 'घर की कोई जरूरत बताएं',
    browseUc: 'अर्बन कंपनी सेवाएं देखें',
    aiUnavailableHeadline: 'अभी सुझाव लोड नहीं हो सका',
    safetyHeader: 'सुरक्षा मार्गदर्शन',
    safetyStepsTitle: 'तुरंत सुरक्षा कदम',
    homeEdit: {
      title: 'द होम एडिट',
      skip: 'छोड़ें',
      select: 'चुनें',
      undo: 'पीछे जाएं',
      swipeHint: 'बाएं स्वाइप: छोड़ें · दाएं: चुनें',
      allSetHeading: 'सब कुछ तैयार है!',
      allSetBody: 'अभी किसी चीज़ पर ध्यान देने की जरूरत नहीं है। जब भी जरूरत हो, हम यहाँ हैं।',
      selectionsHeading: 'आपकी पसंद',
      selectionsSubtitle: 'जब भी आप तैयार हों, जरूरी कामों का ध्यान रखें।',
      scheduleNow: 'अभी शेड्यूल करें',
      viewDemoPlan: 'डेमो प्लान देखें',
      remindMeLater: 'बाद में याद दिलाएं',
      editReminder: 'रिमाइंडर बदलें',
      removeLabel: 'हटाएं',
      demoScheduled: 'डेमो शेड्यूल किया गया',
      reminderSet: 'रिमाइंडर सेट है',
      emptySelectionsTitle: 'कोई श्रेणी नहीं चुनी गई',
      emptySelectionsBody: 'अभी कुछ नहीं चुना गया है। नीचे और सेवाएं देखें।',
      reviewCategories: 'श्रेणियां फिर से देखें',
      scheduleSheetSubtitle: 'जो भी लागू हो चुनें।',
      scheduleSheetOtherLabel: 'संक्षेप में बताएं कि आपको क्या चाहिए',
      scheduleSheetContinue: 'आगे बढ़ें',
      scheduleSheetChecking: 'आपके नोट की जांच हो रही है...',
      scheduleSheetQueueTitle: 'हर सेवा अलग शेड्यूल करें',
      scheduleSheetQueueSubtitle:
        'इन सेवाओं के लिए अलग बुकिंग चाहिए। एक-एक करके शेड्यूल करें — आपकी पसंद सेव रहेंगी।',
      scheduleSheetEditSelection: 'चयन बदलें',
      scheduleSheetScheduleOne: 'शेड्यूल करें',
      scheduleSheetNotScheduled: 'शेड्यूल के लिए तैयार',
      scheduleSheetEditServices: 'सेवाएं बदलें',
      scheduleSheetScheduledOf: 'शेड्यूल की गईं',
      scheduleSheetUnsupported:
        'हम इसे किसी उपलब्ध अर्बन कंपनी सेवा से नहीं जोड़ सके। ऊपर दिए विकल्प चुनें या अलग शब्दों में लिखें।',
      scheduleSheetNoService: 'अभी किसी पेशेवर विज़िट की जरूरत शायद नहीं है।',
      scheduleSheetClarifyPrefix: 'थोड़ी और जानकारी मदद करेगी:',
      scheduleSheetHazardousTitle: 'कृपया पहले सुरक्षा को प्राथमिकता दें',
      scheduleSheetHazardousBody:
        'यह संभावित सुरक्षा खतरा लगता है और इसे सामान्य होम सर्विस बुकिंग से नहीं संभाला जाना चाहिए।',
      privacyAiNote:
        'आपके लिखे नोट का मिलान AI द्वारा किया जा सकता है। कृपया नाम, फ़ोन नंबर या पता न लिखें।',
      orDescribeDirectly: 'या अपनी जरूरत सीधे लिखें',
      categories: {
        'home-cleaning': {
          title: 'होम क्लीनिंग',
          question: 'क्या आपके घर को थोड़ी ताज़गी और सफाई चाहिए?',
          suggestion: 'बाथरूम, किचन, सोफा या पूरे घर की सफाई शामिल हो सकती है।',
          refineQuestion: 'आप क्या साफ करवाना चाहेंगे?',
          placeholder: 'जैसे बालकनी टाइल्स, गद्दा या कालीन के दाग',
          options: {
            'clean-bathroom': 'बाथरूम क्लीनिंग',
            'clean-kitchen': 'किचन क्लीनिंग',
            'clean-sofa': 'सोफा क्लीनिंग',
            'clean-full-home': 'पूरे घर की सफाई',
            'clean-other': 'अन्य',
          },
        },
        'ac-care': {
          title: 'एसी केयर',
          question: 'क्या आपका एसी ठीक से ठंडक दे रहा है?',
          suggestion: 'नियमित सर्विसिंग, कूलिंग जांच या पानी टपकने की जांच।',
          refineQuestion: 'आपके एसी को क्या चाहिए?',
          placeholder: 'जैसे बेडरूम स्प्लिट एसी या हल्की गंध',
          options: {
            'ac-regular': 'नियमित सर्विसिंग',
            'ac-cooling': 'कूलिंग की समस्या',
            'ac-leakage': 'पानी टपकना',
            'ac-other': 'अन्य समस्या',
          },
        },
        plumbing: {
          title: 'प्लंबिंग',
          question: 'क्या आपके नल और नालियां ठीक से काम कर रही हैं?',
          suggestion: 'टपकते नल, बंद नाली या फिटिंग्स की जांच।',
          refineQuestion: 'किस चीज़ पर ध्यान देना है?',
          placeholder: 'जैसे पानी का कम प्रेशर या फ्लश टैंक की समस्या',
          options: {
            'plumb-leak': 'टपकता नल',
            'plumb-drain': 'बंद नाली',
            'plumb-fittings': 'फिटिंग्स',
            'plumb-other': 'अन्य समस्या',
          },
        },
        electrical: {
          title: 'इलेक्ट्रिकल',
          question: 'क्या आपकी लाइट्स, पंखे और स्विच सही काम कर रहे हैं?',
          suggestion: 'पंखे, लाइट्स, स्विच या सॉकेट की जांच।',
          refineQuestion: 'किस चीज़ पर ध्यान देना है?',
          placeholder: 'जैसे पंखे का रेगुलेटर या बालकनी की लाइट',
          options: {
            'elec-fan': 'पंखा',
            'elec-lights': 'लाइट्स',
            'elec-switches': 'स्विच या सॉकेट',
            'elec-other': 'अन्य समस्या',
          },
        },
        'appliance-care': {
          title: 'उपकरण देखभाल',
          question: 'क्या घर के उपकरण सुचारू रूप से चल रहे हैं?',
          suggestion: 'वॉशिंग मशीन, फ्रिज, माइक्रोवेव या गीज़र की जांच।',
          refineQuestion: 'किस उपकरण पर ध्यान देना है?',
          placeholder: 'जैसे चिमनी, डिशवॉशर या कोई खास लक्षण',
          options: {
            'app-washer': 'वॉशिंग मशीन',
            'app-fridge': 'रेफ्रिजरेटर',
            'app-microwave': 'माइक्रोवेव',
            'app-geyser': 'गीज़र',
            'app-other': 'अन्य समस्या',
          },
        },
        carpentry: {
          title: 'कारपेंटरी',
          question: 'घर में कुछ मरम्मत या ठीक करवाने लायक है?',
          suggestion: 'दरवाज़े, ताले, कब्ज़े या फर्नीचर फिटिंग्स।',
          refineQuestion: 'किस चीज़ पर ध्यान देना है?',
          placeholder: 'जैसे अलमारी की दराज़ या पर्दे की रॉड',
          options: {
            'carp-door': 'दरवाज़ा या ताला',
            'carp-furniture': 'फर्नीचर',
            'carp-hinges': 'कब्ज़े या फिटिंग्स',
            'carp-other': 'अन्य समस्या',
          },
        },
        'beauty-grooming': {
          title: 'ब्यूटी और सैलून',
          question: 'क्या थोड़ी सेल्फ-केयर का समय है?',
          suggestion: 'घर पर महिला सैलून या पुरुष ग्रूमिंग सेवाएं।',
          refineQuestion: 'आप किस तरह की सेवा शेड्यूल करना चाहते हैं?',
          placeholder: 'जैसे हेयरकट, फेशियल या रिलैक्सिंग मसाज',
          options: {
            'beauty-women': 'महिला सैलून',
            'beauty-men': 'पुरुष ग्रूमिंग',
            'beauty-other': 'अन्य',
          },
        },
        'pest-control': {
          title: 'पेस्ट कंट्रोल',
          question: 'क्या घर में कोई अनचाहे कीड़े-मकौड़े दिखे हैं?',
          suggestion: 'कॉकरोच, चींटियों या सामान्य घरेलू कीटों के लिए जांच।',
          refineQuestion: 'आपने क्या देखा है?',
          placeholder: 'जैसे किचन सिंक, पेंट्री या बालकनी के पास',
          options: {
            'pest-cockroaches': 'कॉकरोच',
            'pest-ants': 'चींटियां',
            'pest-other': 'अन्य कीट',
          },
        },
      },
    },
  },
  hinglish: {
    label: 'Hinglish',
    speechLang: 'en-IN',
    headerTitle: 'Aapke ghar ke liye',
    headline: 'Hum aapki kya madad kar sakte hain?',
    subtitle: 'Apne shabdon mein batayein — hum sahi Urban Company service ya aage ka plan suggest karenge.',
    placeholder: 'Kuch bhi likhein ya bolein — jaise kitchen ka tap leak ho raha hai, ya weekend par guests aa rahe hain...',
    promptsTitle: 'Customers aksar kya poochte hain',
    prompts: [
      'Mere kitchen ka tap leak ho raha hai.',
      'Mere sofa ki cleaning karwani hai.',
      'Mera AC theek se cool nahi kar raha hai.',
      'Ghar par jaldi guests aane wale hain.',
    ],
    ctaFind: 'Sahi service dhoondhein',
    listeningHint: 'Sun rahe hain... edit karne ke liye text par tap karein',
    stopLabel: 'Stop',
    micDeniedTitle: 'Microphone access band hai',
    micDeniedBody: 'Voice input ke liye browser settings mein microphone allow karein, ya upar apni zaroorat type karein.',
    micUnsupportedTitle: 'Is browser mein voice input available nahi hai',
    micUnsupportedBody: 'Live dictation is browser mein supported nahi hai. Aap upar directly type kar sakte hain.',
    micNoSpeechBody: 'Koi awaaz detect nahi hui. Dobara try karein ya upar type karein.',
    tryAgain: 'Try again',
    loadingTitle: 'Aapki zaroorat match kar rahe hain',
    loadingSubtitle: 'Aapke note ke hisaab se sahi service dhoondh rahe hain.',
    yourNote: 'Aapka note',
    quickCheck: 'Ek quick check',
    continueBtn: 'Continue',
    customAnswerPlaceholder: 'Ya koi short detail likhein...',
    suggestHeader: 'Suggested care',
    singleMatchHeadline: 'Yeh humara suggestion hai',
    twoMatchesHeadline: 'Aapke note ke liye do services match hui hain',
    matchedAutomatically: 'Matched automatically',
    basedOnNote: 'Aapke note ke hisaab se',
    exploreService: 'Explore service',
    saveForLater: 'Save for later',
    savedLabel: 'Saved',
    notForMe: 'Mere liye nahi',
    noServiceHeadline: 'Abhi sab theek hai.',
    wantReminder: 'Baad ke liye reminder chahiye?',
    wantReminderDesc: 'Apne calendar mein reminder add karein.',
    addToCalendar: 'Add to calendar',
    backToUc: 'Back to Urban Company',
    describeSomethingElse: 'Kuch aur batayein',
    describeHomeNeed: 'Ghar ki zaroorat batayein',
    browseUc: 'Browse Urban Company',
    aiUnavailableHeadline: 'Abhi suggestion load nahi ho paya',
    safetyHeader: 'Safety guidance',
    safetyStepsTitle: 'Immediate safety steps',
    homeEdit: {
      title: 'The Home Edit',
      skip: 'Skip',
      select: 'Select',
      undo: 'Undo',
      swipeHint: 'Left swipe: Skip · Right: Select',
      allSetHeading: 'Sab set hai!',
      allSetBody: 'Abhi kisi cheez par dhyaan dene ki zaroorat nahi hai. Jab zaroorat ho, hum yahin hain.',
      selectionsHeading: 'Your selections',
      selectionsSubtitle: 'Jab bhi ready hon, zaroori kaamon ka dhyaan rakhein.',
      scheduleNow: 'Schedule now',
      viewDemoPlan: 'Demo plan dekhein',
      remindMeLater: 'Remind me later',
      editReminder: 'Reminder edit karein',
      removeLabel: 'Remove',
      demoScheduled: 'Demo scheduled',
      reminderSet: 'Reminder set',
      emptySelectionsTitle: 'Koi category selected nahi hai',
      emptySelectionsBody: 'Abhi kuch select nahi kiya hai. Neeche aur services explore karein.',
      reviewCategories: 'Categories dekhein',
      scheduleSheetSubtitle: 'Select all that apply.',
      scheduleSheetOtherLabel: 'Short mein batayein aapko kya chahiye',
      scheduleSheetContinue: 'Continue',
      scheduleSheetChecking: 'Aapka note check kar rahe hain...',
      scheduleSheetQueueTitle: 'Har service alag schedule karein',
      scheduleSheetQueueSubtitle:
        'In services ke liye alag bookings chahiye. Ek-ek karke schedule karein — aapki selections saved rahengi.',
      scheduleSheetEditSelection: 'Selection edit karein',
      scheduleSheetScheduleOne: 'Schedule',
      scheduleSheetNotScheduled: 'Schedule ke liye ready',
      scheduleSheetEditServices: 'Services edit karein',
      scheduleSheetScheduledOf: 'scheduled',
      scheduleSheetUnsupported:
        'Yeh note kisi supported Urban Company service se match nahi hua. Upar ka option chunein ya alag wording try karein.',
      scheduleSheetNoService: 'Abhi professional visit ki zaroorat shayad nahi hai.',
      scheduleSheetClarifyPrefix: 'Thodi aur detail madad karegi:',
      scheduleSheetHazardousTitle: 'Pehle safety par dhyaan dein',
      scheduleSheetHazardousBody:
        'Yeh safety hazard lag raha hai aur ise standard home service booking se handle nahi karna chahiye.',
      privacyAiNote:
        'Jo notes aap likhte hain unhe services match karne ke liye AI process kar sakta hai. Kripya naam, phone number ya address na likhein.',
      orDescribeDirectly: 'Ya apni zaroorat directly likhein',
      categories: {
        'home-cleaning': {
          title: 'Home cleaning',
          question: 'Kya aapke ghar ko thoda refresh chahiye?',
          suggestion: 'Bathroom, kitchen, sofa ya full-home cleaning cover kar sakta hai.',
          refineQuestion: 'Aap kya clean karwana chahenge?',
          placeholder: 'jaise balcony tiles, mattress, ya carpet stains',
          options: {
            'clean-bathroom': 'Bathroom cleaning',
            'clean-kitchen': 'Kitchen cleaning',
            'clean-sofa': 'Sofa cleaning',
            'clean-full-home': 'Full-home cleaning',
            'clean-other': 'Other',
          },
        },
        'ac-care': {
          title: 'AC care',
          question: 'Kya aapka AC aapko comfortable rakh raha hai?',
          suggestion: 'Regular servicing, cooling check ya water leakage inspection.',
          refineQuestion: 'Aapke AC ko kya chahiye?',
          placeholder: 'jaise bedroom split AC ya halki smell',
          options: {
            'ac-regular': 'Regular servicing',
            'ac-cooling': 'Cooling issue',
            'ac-leakage': 'Water leakage',
            'ac-other': 'Other issue',
          },
        },
        plumbing: {
          title: 'Plumbing',
          question: 'Kya aapke taps aur drains theek kaam kar rahe hain?',
          suggestion: 'Leaking taps, blocked drains ya fittings check.',
          refineQuestion: 'Kis cheez par dhyaan dena hai?',
          placeholder: 'jaise kam water pressure ya flush tank issue',
          options: {
            'plumb-leak': 'Leaking tap',
            'plumb-drain': 'Blocked drain',
            'plumb-fittings': 'Fittings',
            'plumb-other': 'Other issue',
          },
        },
        electrical: {
          title: 'Electrical',
          question: 'Kya aapki lights, fans aur switches theek chal rahe hain?',
          suggestion: 'Fans, lights, switches ya sockets check.',
          refineQuestion: 'Kis cheez par dhyaan dena hai?',
          placeholder: 'jaise fan regulator ya balcony light',
          options: {
            'elec-fan': 'Fan',
            'elec-lights': 'Lights',
            'elec-switches': 'Switches or sockets',
            'elec-other': 'Other issue',
          },
        },
        'appliance-care': {
          title: 'Appliance care',
          question: 'Kya ghar ke appliances smoothly chal rahe hain?',
          suggestion: 'Washing machine, fridge, microwave ya geyser check.',
          refineQuestion: 'Kaunse appliance par dhyaan dena hai?',
          placeholder: 'jaise chimney, dishwasher, ya koi error',
          options: {
            'app-washer': 'Washing machine',
            'app-fridge': 'Refrigerator',
            'app-microwave': 'Microwave',
            'app-geyser': 'Geyser',
            'app-other': 'Other issue',
          },
        },
        carpentry: {
          title: 'Carpentry',
          question: 'Ghar mein kuch fix karwane jaisa hai?',
          suggestion: 'Doors, locks, hinges ya furniture fittings.',
          refineQuestion: 'Kis cheez par dhyaan dena hai?',
          placeholder: 'jaise wardrobe drawer ya curtain rod',
          options: {
            'carp-door': 'Door or lock',
            'carp-furniture': 'Furniture',
            'carp-hinges': 'Hinges or fittings',
            'carp-other': 'Other issue',
          },
        },
        'beauty-grooming': {
          title: 'Beauty and salon',
          question: 'Thodi self-care ka time hai?',
          suggestion: "At-home women's salon ya men's grooming care.",
          refineQuestion: 'Kis tarah ki care schedule karni hai?',
          placeholder: 'jaise haircut, facial, ya relaxing massage',
          options: {
            'beauty-women': "Women's salon",
            'beauty-men': "Men's grooming",
            'beauty-other': 'Other',
          },
        },
        'pest-control': {
          title: 'Pest control',
          question: 'Ghar mein koi unwanted pests dikhe hain?',
          suggestion: 'Cockroaches, ants ya general home pests ke liye check.',
          refineQuestion: 'Aapne kya notice kiya hai?',
          placeholder: 'jaise kitchen sink, pantry, ya balcony ke paas',
          options: {
            'pest-cockroaches': 'Cockroaches',
            'pest-ants': 'Ants',
            'pest-other': 'Other pests',
          },
        },
      },
    },
  },
};
