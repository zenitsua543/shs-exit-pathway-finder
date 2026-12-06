import type { StrandId } from '../types/directory';

export type AppLanguage = 'en' | 'fil';

export interface TranslationBundle {
  nav: {
    home: string;
    tracks: string;
    tracksShort: string;
    schools: string;
    tesda: string;
    work: string;
    workShort: string;
    about: string;
    explore: string;
    commute: string;
    menu: string;
    searchPlaceholder: string;
    searchShortPlaceholder: string;
    openMenu: string;
    closeMenu: string;
    langToggleAria: string;
  };
  home: {
    kicker: string;
    heroTitle: string;
    heroSubtitle: string;
    heroProofLine: string;
    infographic: {
      ariaLabel: string;
      badge: string;
      tracksLabel: string;
      hubTitle: string;
      hubSub: string;
      collegeTitle: string;
      collegeSub: string;
      tesdaTitle: string;
      tesdaSub: string;
      careerTitle: string;
      careerSub: string;
    };
    curriculumHeading: string;
    btnExplore: string;
    strengthenedSummary: string;
    previousSummary: string;
    btnTutorial: string;
    btnCommute: string;
    scrollHint: string;
    showcaseIntroLabel: string;
    showcaseIntroTitle: string;
    showcaseIntroSub: string;
    showcaseItems: ReadonlyArray<{
      eyebrow: string;
      title: string;
      subtitle: string;
      statLabel: string;
      statValue: string;
    }>;
    closingTitle: string;
    closingSub: string;
    closingCta: string;
  };
  strands: {
    breadcrumbCurrent: string;
    backHome: string;
    cohort: string;
    browse: string;
    title: string;
    subtitle: string;
    matcherBtn: string;
    searchBtn: string;
    tutorialBtn: string;
    explorePrefix: string;
    coursesSingular: string;
    coursesPlural: string;
    trackCopy: Record<
      StrandId,
      {
        name: string;
        trackLabel: string;
        summary: string;
        tagline: string;
      }
    >;
  };
  programDetail: {
    backToTrack: string;
    backToAllTracks: string;
    saveCourse: string;
    savedCourse: string;
    applyAndLetter: string;
    fullDirectory: string;
    statTrack: string;
    statFreeTuition: string;
    statBataan: string;
    statPampanga: string;
    courseGuideTitle: string;
    courseNameLabel: string;
    aboutCourseLabel: string;
    topicsLabel: string;
    availabilityLabel: string;
    licenseCardTitle: string;
    boardStatusLabel: string;
    sampleCareersLabel: string;
    budgetTipLabel: string;
    checklistTitle: string;
    checklistCta: string;
    schoolsHeading: string;
    provinceAll: string;
    sectorAll: string;
    sectorPublic: string;
    sectorPrivate: string;
    relatedTitle: string;
  };
  commute: {
    title: string;
    subtitle: string;
    originTitle: string;
    gpsBtn: string;
    gpsLocating: string;
    originPlaceholder: string;
    presetLabel: string;
    destinationTitle: string;
    fareLabel: string;
    roundTripPrefix: string;
    monthlyPrefix: string;
    regularOneWayPrefix: string;
    timeLabel: string;
    oneWayEstimateSub: string;
    dormEstimatePrefix: string;
    commuteTypeLabel: string;
    routeTitle: string;
    openMapsBtn: string;
  };
  footer: {
    desc: string;
    disclaimer: string;
    aboutLink: string;
  };
}

export const TRANSLATIONS: Record<AppLanguage, TranslationBundle> = {
  en: {
    nav: {
      home: 'Home',
      tracks: 'Tracks & Clusters',
      tracksShort: 'Tracks',
      schools: 'Schools',
      tesda: 'TESDA',
      work: 'Work & Biz',
      workShort: 'Work',
      about: 'About',
      explore: 'Explore Pathways',
      commute: 'Commute',
      menu: 'Menu',
      searchPlaceholder: 'Search courses, TESDA, work, schools...',
      searchShortPlaceholder: 'Search courses, work...',
      openMenu: 'Open navigation menu',
      closeMenu: 'Close navigation menu',
      langToggleAria: 'Switch language to Filipino',
    },
    home: {
      kicker: 'MMDBCSI · Grade 12 Guide',
      heroTitle: 'What comes after SHS?',
      heroSubtitle:
        'Explore college course profiles, schools in Bataan and Pampanga, TESDA skills, employment/business hubs, and commute planning in one guide.',
      heroProofLine:
        '106 Courses · Bataan & Pampanga Schools · TESDA · Work & Business',
      infographic: {
        ariaLabel:
          'Roadmap: the Academic and Technical-Professional tracks in the strengthened SHS curriculum lead to college, TESDA, employment, or entrepreneurship pathways.',
        badge: 'SHS Exit Roadmap',
        tracksLabel: 'Strengthened SHS tracks',
        hubTitle: 'SHS Graduate',
        hubSub: 'Grade 12 · 4 Exits',
        collegeTitle: 'College',
        collegeSub: '106 course profiles',
        tesdaTitle: 'TESDA Skills',
        tesdaSub: 'Qualifications directory',
        careerTitle: 'Work & Biz',
        careerSub: 'Jobs & startups',
      },
      curriculumHeading: 'Pick your curriculum',
      btnExplore: 'Strengthened SHS',
      strengthenedSummary: 'Academic & TechPro tracks',
      previousSummary: 'Previous SHS strands',
      btnTutorial: 'Tutorial',
      btnCommute: 'Commute & Fares',
      scrollHint: 'Scroll for more',
      showcaseIntroLabel: 'All 4 DepEd SHS Exits for MMDBCSI Seniors',
      showcaseIntroTitle: 'Everything after Grade 12. In one calm guide.',
      showcaseIntroSub:
        'Covers Higher Education, TESDA Skills, Employment, and Entrepreneurship with real Bataan & Pampanga programs and family budget tools.',
      showcaseItems: [
        {
          eyebrow: '01 · Exit 1: Higher Education & Tracks',
          title: 'Two strengthened tracks. 106 course profiles.',
          subtitle:
            'Explore college course profiles, board-exam guides, and ladderized diploma-to-degree options. Previous-curriculum strand labels remain accessible too.',
          statLabel: 'Course Listings',
          statValue: '106 Course Profiles',
        },
        {
          eyebrow: '02 · Bataan & Pampanga Institutions',
          title: 'Compare local public and private institutions.',
          subtitle:
            'Review CHED-listed SUCs, local colleges, and private universities with campus-level commute and RA 10931 free tuition eligibility notes.',
          statLabel: 'Local Institutions',
          statValue: 'Bataan + Pampanga',
        },
        {
          eyebrow: '03 · Exit 2: TESDA & Fare Estimates',
          title: 'TESDA NC II/III, ladderized routes, and commute fares.',
          subtitle:
            'Check TESDA diplomas and scholarships, see which qualifications bridge to college degrees, and compute 20%-off student fares with GPS.',
          statLabel: 'Skills & Commute Planner',
          statValue: 'Bataan ↔ Pampanga',
        },
        {
          eyebrow: '04 · Exits 3 & 4: Work, Business & Family Plan',
          title: 'Jobs, youth startup grants, compare & family budget.',
          subtitle:
            'Browse AFAB Mariveles, Clark Freeport, DOLE JobStart, PESO, DICT Digital Jobs, DTI Negosyo Centers, DA YFC, and DOST grants—and compare monthly costs side by side.',
          statLabel: 'All 4 SHS Exits Ready',
          statValue: 'Compare + Printout',
        },
      ],
      closingTitle: 'Ready to choose your path?',
      closingSub:
        'Explore college degrees, TESDA skills, employment hubs, and youth business grants above.',
      closingCta: 'Explore Pathways',
    },
    strands: {
      breadcrumbCurrent: 'Previous Curriculum Pathways',
      backHome: 'Back to Home',
      cohort: 'For Grade 12 learners on the previous curriculum (SY 2026–2027)',
      browse: 'Browse all ten pathways',
      title: 'Browse Previous Curriculum Pathways',
      subtitle:
        'All ten previous-curriculum strands and tracks are included here for Grade 12 learners or alumni—covering Academic (ABM, HUMSS, STEM, GAS), TVL (HE, ICT, AFA, IA), Sports, and Arts & Design.',
      matcherBtn: 'Previous Pathway Matcher',
      searchBtn: 'Search Courses & Schools',
      tutorialBtn: 'How It Works',
      explorePrefix: 'View',
      coursesSingular: 'course',
      coursesPlural: 'courses',
      trackCopy: {
        abm: {
          name: 'Accountancy, Business & Management',
          trackLabel: 'Previous curriculum · ABM pathway',
          summary:
            'For future CPAs, entrepreneurs, financial analysts, marketing leads, and hospitality managers.',
          tagline: 'Finance · Commerce · Management',
        },
        humss: {
          name: 'Humanities & Social Sciences',
          trackLabel: 'Previous curriculum · HUMSS pathway',
          summary:
            'For future educators, lawyers, psychologists, criminologists, journalists, and public leaders.',
          tagline: 'Education · Law · Psychology',
        },
        stem: {
          name: 'Science, Technology, Engineering & Math',
          trackLabel: 'Previous curriculum · STEM pathway',
          summary:
            'For future nurses, doctors, civil/IT engineers, architects, pharmacists, and scientists.',
          tagline: 'Healthcare · Engineering · Science',
        },
        gas: {
          name: 'General Academic Strand (GAS)',
          trackLabel: 'Previous curriculum · GAS pathway',
          summary:
            'Flexible all-around Academic strand connecting into education, management, social science, and applied college programs.',
          tagline: 'Education · Management · Humanities',
        },
        he: {
          name: 'Home Economics',
          trackLabel: 'Previous curriculum · TVL-HE specialization',
          summary:
            'For future chefs, hotel & cruise managers, nutritionists, tourism officers, and entrepreneurs.',
          tagline: 'Culinary · Tourism · Hospitality',
        },
        ict: {
          name: 'Information & Communications Technology',
          trackLabel: 'Previous curriculum · TVL-ICT specialization',
          summary:
            'For future software developers, data analysts, cybersecurity specialists, and multimedia artists.',
          tagline: 'Software · Networks · Creative Tech',
        },
        afa: {
          name: 'Agri-Fishery Arts (TVL-AFA)',
          trackLabel: 'Previous curriculum · TVL-AFA specialization',
          summary:
            'For future agriculturists, animal scientists, veterinarians, fishery specialists, foresters, and agribusiness owners.',
          tagline: 'Agriculture · Fisheries · Agribusiness',
        },
        ia: {
          name: 'Industrial Arts (TVL-IA)',
          trackLabel: 'Previous curriculum · TVL-IA specialization',
          summary:
            'For future industrial engineers, master electricians, mechanical/civil technologists, and skilled TESDA tradespeople.',
          tagline: 'Electrical · Mechanical · Industrial Tech',
        },
        sports: {
          name: 'Sports Track',
          trackLabel: 'Previous curriculum · Sports Track',
          summary:
            'For future PE educators, coaches, physical therapists, sports scientists, and wellness directors.',
          tagline: 'Athletics · Coaching · Movement',
        },
        'arts-design': {
          name: 'Arts & Design Track',
          trackLabel: 'Previous curriculum · Arts & Design Track',
          summary:
            'For future architects, multimedia & game artists, animators, creative writers, and communication designers.',
          tagline: 'Visual Arts · Architecture · Media',
        },
      },
    },
    programDetail: {
      backToTrack: 'Courses',
      backToAllTracks: 'Browse Previous Pathways',
      saveCourse: 'Save Course',
      savedCourse: 'Saved to Shortlist',
      applyAndLetter: 'How to Apply & Letter of Intent',
      fullDirectory: 'Full School Directory',
      statTrack: 'Previous SHS Pathway',
      statFreeTuition: 'Check RA 10931 Eligibility',
      statBataan: 'In Bataan',
      statPampanga: 'In Pampanga',
      courseGuideTitle: 'Course Guide',
      courseNameLabel: 'Course Name',
      aboutCourseLabel: 'What This Course Is About',
      topicsLabel: "Skills & Topics You'll Study",
      availabilityLabel: 'Where You Can Study',
      licenseCardTitle: 'Licensure, Careers & Costs',
      boardStatusLabel: 'Board Exam & PRC License',
      sampleCareersLabel: 'Common Careers After Graduation',
      budgetTipLabel: 'Typical Costs & Supplies',
      checklistTitle: 'Before You Apply (Grade 12 Checklist)',
      checklistCta: 'How to Apply & Sample Letter of Intent',
      schoolsHeading: 'Colleges & Universities Offering This Course',
      provinceAll: 'All Provinces',
      sectorAll: 'All Sectors',
      sectorPublic: 'Public (Check RA 10931 Eligibility)',
      sectorPrivate: 'Private Schools',
      relatedTitle: 'Related Courses in This Previous Pathway',
    },
    commute: {
      title: 'Commute Route & Fare Planner',
      subtitle:
        'Enter your current location to get estimated one-way, round-trip, and monthly fares plus Google Maps transit directions.',
      originTitle: '1. Your Current Location (Barangay, Street, or Landmark)',
      gpsBtn: 'Use My GPS Location',
      gpsLocating: 'Detecting GPS...',
      originPlaceholder: 'e.g., Brgy. Gabon, Abucay, Bataan or SM City Bataan',
      presetLabel:
        'Or pick your nearest town or hub (used when the location above is blank)',
      destinationTitle: '2. Destination School or TESDA Training Center',
      fareLabel: 'Estimated Fare (20% Off)',
      roundTripPrefix: 'Back & forth:',
      monthlyPrefix: 'Monthly (20 days):',
      regularOneWayPrefix: 'Regular one-way:',
      timeLabel: 'Estimated Travel Time',
      oneWayEstimateSub: 'One-way PUV / bus estimate',
      dormEstimatePrefix: 'Nearby dorm option:',
      commuteTypeLabel: 'Commute Type',
      routeTitle: 'Suggested Transit Route',
      openMapsBtn: 'Open Commute Route in Google Maps',
    },
    footer: {
      desc: 'College Pathways, TESDA & Bataan/Pampanga University Directory for Grade 12 Students of MMDBCSI.',
      disclaimer:
        'Confirm active campus offerings, entrance schedules, and CHED/TESDA recognition directly with each institution.',
      aboutLink: 'About Project',
    },
  },
  fil: {
    nav: {
      home: 'Home',
      tracks: 'Mga Track at Cluster',
      tracksShort: 'Mga Track',
      schools: 'Mga Paaralan',
      tesda: 'TESDA',
      work: 'Trabaho at Negosyo',
      workShort: 'Trabaho',
      about: 'Tungkol',
      explore: 'Tuklasin ang mga Landas',
      commute: 'Biyahe',
      menu: 'Menu',
      searchPlaceholder: 'Maghanap ng kurso, TESDA, trabaho, o paaralan...',
      searchShortPlaceholder: 'Hanapin ang kurso o trabaho...',
      openMenu: 'Buksan ang menu',
      closeMenu: 'Isara ang menu',
      langToggleAria: 'Ilipat ang wika sa English',
    },
    home: {
      kicker: 'MMDBCSI · Gabay para sa Grade 12',
      heroTitle: 'Ano ang susunod pagkatapos ng SHS?',
      heroSubtitle:
        'Tingnan ang mga kurso sa kolehiyo, mga paaralan sa Bataan at Pampanga, TESDA, trabaho at negosyo, at gabay sa pamasahe.',
      heroProofLine:
        '106 Kurso · Paaralan sa Bataan at Pampanga · TESDA · Trabaho at Negosyo',
      infographic: {
        ariaLabel:
          'Mapa ng landas: lahat ng 4 na DepEd SHS exits—kolehiyo, TESDA, trabaho, at negosyo sa Bataan at Pampanga.',
        badge: 'Mapa ng SHS Exit',
        tracksLabel: 'Mga SHS track ng MMDBCSI',
        hubTitle: 'SHS Graduate',
        hubSub: 'Grade 12 · 4 Exits',
        collegeTitle: 'Kolehiyo',
        collegeSub: '106 profile ng kurso · Bataan at Pampanga',
        tesdaTitle: 'TESDA Skills',
        tesdaSub: 'Direktoryo ng kwalipikasyon',
        careerTitle: 'Trabaho at Negosyo',
        careerSub: 'Trabaho at startup grants',
      },
      curriculumHeading: 'Piliin ang curriculum',
      btnExplore: 'Strengthened SHS',
      strengthenedSummary: 'Academic at TechPro track',
      previousSummary: 'Dating SHS strand',
      btnTutorial: 'Tutorial',
      btnCommute: 'Biyahe at Pamasahe',
      scrollHint: 'Mag-scroll pa',
      showcaseIntroLabel: 'Lahat ng 4 na DepEd SHS Exits para sa MMDBCSI Seniors',
      showcaseIntroTitle: 'Lahat ng kailangan pagkatapos ng Grade 12. Sa isang malinaw na gabay.',
      showcaseIntroSub:
        'Saklaw nito ang Kolehiyo, TESDA, Trabaho, at Negosyo gamit ang totoong programa sa Bataan at Pampanga at buwanang budget planner.',
      showcaseItems: [
        {
          eyebrow: '01 · Exit 1: Kolehiyo at mga Track',
          title: 'Dalawang track sa strengthened SHS. 106 profile ng kurso.',
          subtitle:
            'Tingnan ang mga kurso, gabay sa board exam, at mga ladderized diploma-to-degree na opsyon. Nananatili rin ang mga dating strand label.',
          statLabel: 'Nakahandang Kurso',
          statValue: '106 Course Profile',
        },
        {
          eyebrow: '02 · Paaralan sa Bataan at Pampanga',
          title: 'Ihambing ang mga lokal na pampubliko at pribadong paaralan.',
          subtitle:
            'Alamin kung aling state university, city college, at pribadong kolehiyo ang may gusto mong kurso—pati libreng matrikula (RA 10931) at iskedyul.',
          statLabel: 'Mga Lokal na Paaralan',
          statValue: 'Bataan + Pampanga',
        },
        {
          eyebrow: '03 · Exit 2: TESDA at Biyahe',
          title: 'TESDA NC II/III, ladderized credits, at gabay sa pamasahe.',
          subtitle:
            'Suriin ang mga TESDA qualification, iskolarsyip, credit transfer sa kolehiyo, at 20% student fare mula sa iyong barangay.',
          statLabel: 'Skills at Pamasahe',
          statValue: 'Bataan ↔ Pampanga',
        },
        {
          eyebrow: '04 · Exits 3 & 4: Trabaho, Negosyo at Plano sa Pamilya',
          title: 'Trabaho, puhunan sa negosyo, side-by-side compare at budget.',
          subtitle:
            'Tuklasin ang AFAB Mariveles, Clark Freeport, DOLE JobStart, PESO, DICT Digital Jobs, DTI Negosyo Centers, DA YFC, at DOST grants para sa pamilya.',
          statLabel: 'Handa sa 4 SHS Exits',
          statValue: 'Compare + Printout',
        },
      ],
      closingTitle: 'Handa ka na bang pumili ng landas?',
      closingSub:
        'Tingnan ang kolehiyo, TESDA, trabaho, at suporta sa pagnenegosyo sa itaas.',
      closingCta: 'Tuklasin ang mga Landas',
    },
    strands: {
      breadcrumbCurrent: 'Mga Dating SHS Pathway',
      backHome: 'Balik sa Home',
      cohort: 'Para sa Grade 12 na nasa dating curriculum (SY 2026–2027)',
      browse: 'Tingnan ang sampung dating pathway',
      title: 'Tingnan ang mga Dating SHS Pathway',
      subtitle:
        'Kasama rito ang lahat ng sampung dating SHS strand at track para sa Grade 12: Academic (ABM, HUMSS, STEM, GAS), TVL (HE, ICT, AFA, IA), Sports, at Arts & Design.',
      matcherBtn: 'Dating Pathway Matcher',
      searchBtn: 'Maghanap ng Kurso',
      tutorialBtn: 'Paano Gamitin',
      explorePrefix: 'Tingnan ang',
      coursesSingular: 'kurso',
      coursesPlural: 'kurso',
      trackCopy: {
        abm: {
          name: 'Accountancy, Business & Management',
          trackLabel: 'Dating curriculum · ABM pathway',
          summary:
            'Para sa mga magiging CPA, negosyante, financial analyst, marketing leader, at hotel manager.',
          tagline: 'Pananalapi · Komersyo · Pamamahala',
        },
        humss: {
          name: 'Humanities & Social Sciences',
          trackLabel: 'Dating curriculum · HUMSS pathway',
          summary:
            'Para sa mga magiging guro, abogado, psychologist, criminologist, mamamahayag, at lingkod-bayan.',
          tagline: 'Edukasyon · Batas · Sikolohiya',
        },
        stem: {
          name: 'Science, Technology, Engineering & Math',
          trackLabel: 'Dating curriculum · STEM pathway',
          summary:
            'Para sa mga magiging nars, doktor, civil/IT engineer, arkitekto, pharmacist, at siyentipiko.',
          tagline: 'Kalusugan · Inhinyeriya · Agham',
        },
        gas: {
          name: 'General Academic Strand (GAS)',
          trackLabel: 'Dating curriculum · GAS pathway',
          summary:
            'Flexible na Academic strand para sa mga kursong edukasyon, pamamahala, komunikasyon, at agham panlipunan.',
          tagline: 'Edukasyon · Pamamahala · Humanidades',
        },
        he: {
          name: 'Home Economics',
          trackLabel: 'Dating curriculum · TVL-HE specialization',
          summary:
            'Para sa mga magiging chef, hotel at cruise manager, nutritionist, tourism officer, at food entrepreneur.',
          tagline: 'Pagluluto · Turismo · Ospitalidad',
        },
        ict: {
          name: 'Information & Communications Technology',
          trackLabel: 'Dating curriculum · TVL-ICT specialization',
          summary:
            'Para sa mga magiging software developer, data analyst, cybersecurity specialist, at multimedia artist.',
          tagline: 'Software · Network · Digital Design',
        },
        afa: {
          name: 'Agri-Fishery Arts (TVL-AFA)',
          trackLabel: 'Dating curriculum · TVL-AFA specialization',
          summary:
            'Para sa mga magiging agriculturist, beterinaryo, fisheries specialist, forester, at agri-entrepreneur.',
          tagline: 'Agrikultura · Pangisdaan · Agribisnes',
        },
        ia: {
          name: 'Industrial Arts (TVL-IA)',
          trackLabel: 'Dating curriculum · TVL-IA specialization',
          summary:
            'Para sa mga magiging engineer technologist, electrician, mekaniko, welder, at industrial builder.',
          tagline: 'Elektrikal · Mekanikal · Konstruksiyon',
        },
        sports: {
          name: 'Sports Track',
          trackLabel: 'Dating curriculum · Sports Track',
          summary:
            'Para sa mga magiging PE teacher, coach, physical therapist, sports scientist, at wellness coordinator.',
          tagline: 'Palakasan · Coaching · Kalusugan',
        },
        'arts-design': {
          name: 'Arts & Design Track',
          trackLabel: 'Dating curriculum · Arts & Design Track',
          summary:
            'Para sa mga magiging arkitekto, multimedia artist, animator, creative writer, at visual designer.',
          tagline: 'Sining Biswal · Arkitektura · Media',
        },
      },
    },
    programDetail: {
      backToTrack: 'Mga Kurso',
      backToAllTracks: 'Tingnan ang Dating Pathways',
      saveCourse: 'I-save ang Kurso',
      savedCourse: 'Naka-save sa Listahan',
      applyAndLetter: 'Paano Mag-apply at Letter of Intent',
      fullDirectory: 'Lahat ng Paaralan',
      statTrack: 'Dating SHS Pathway',
      statFreeTuition: 'Suriin ang RA 10931 Eligibility',
      statBataan: 'Sa Bataan',
      statPampanga: 'Sa Pampanga',
      courseGuideTitle: 'Gabay sa Kurso',
      courseNameLabel: 'Pangalan ng Kurso',
      aboutCourseLabel: 'Tungkol sa Kursong Ito',
      topicsLabel: 'Mga Pag-aaralan at Kasanayan',
      availabilityLabel: 'Kung Saan Maaaring Mag-aral',
      licenseCardTitle: 'Gabay sa Board Exam, Trabaho at Gastos',
      boardStatusLabel: 'PRC Board Exam at Lisensya',
      sampleCareersLabel: 'Mga Karaniwang Trabaho Pagkatapos',
      budgetTipLabel: 'Paalala sa Gastos at Kagamitan',
      checklistTitle: 'Mga Dapat Ihanda Bago Mag-apply',
      checklistCta: 'Paano Mag-apply at Gumawa ng Letter of Intent',
      schoolsHeading: 'Mga Kolehiyo at Unibersidad na May Ganitong Kurso',
      provinceAll: 'Lahat ng Probinsya',
      sectorAll: 'Lahat ng Uri',
      sectorPublic: 'Pampubliko (Suriin ang RA 10931)',
      sectorPrivate: 'Pribadong Paaralan',
      relatedTitle: 'Mga Kaugnay na Kurso sa Dating Pathway na Ito',
    },
    commute: {
      title: 'Gabay sa Biyahe at Pamasahe',
      subtitle:
        'Ilagay ang iyong kasalukuyang lokasyon upang makita ang tinatayang pamasahe (isang biyahe, balikan, at buwanan) at ruta sa Google Maps.',
      originTitle: '1. Iyong Kasalukuyang Lokasyon (Barangay, Kalye, o Landmark)',
      gpsBtn: 'Gamitin ang Aking GPS',
      gpsLocating: 'Hinahanap ang GPS...',
      originPlaceholder: 'hal., Brgy. Gabon, Abucay, Bataan o SM City Bataan',
      presetLabel: 'O Pumili ng Pinakamalapit na Bayan (kapag walang nakatype)',
      destinationTitle: '2. Papuntang Paaralan o TESDA Training Center',
      fareLabel: 'Tinatayang Pamasahe (20% Off)',
      roundTripPrefix: 'Balikan:',
      monthlyPrefix: 'Buwanan (20 araw):',
      regularOneWayPrefix: 'Regular na isang biyahe:',
      timeLabel: 'Tinatayang Oras ng Biyahe',
      oneWayEstimateSub: 'Isang biyaheng PUV / bus',
      dormEstimatePrefix: 'Tinatayang dorm malapit dito:',
      commuteTypeLabel: 'Uri ng Biyahe',
      routeTitle: 'Mungkahing Sakay at Ruta',
      openMapsBtn: 'Buksan ang Ruta sa Google Maps',
    },
    footer: {
      desc: 'Gabay sa Kolehiyo, TESDA at mga Paaralan sa Bataan at Pampanga para sa Grade 12 ng MMDBCSI.',
      disclaimer:
        'Kumpirmahin ang aktwal na kurso, iskedyul ng entrance exam, at pagkilala ng CHED/TESDA direkta sa bawat paaralan.',
      aboutLink: 'Tungkol sa Proyekto',
    },
  },
};
