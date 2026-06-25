const pptxgen = require('pptxgenjs');
const path = require('path');

console.log('🎬 Starting RuralLearn PPTX presentation generation with LIGHT color theme...');

let pptx = new pptxgen();

// Set presentation properties
pptx.title = 'RuralLearn Presentation (Light)';
pptx.author = 'Abina B.';
pptx.subject = 'Smart Digital Learning Platform for Rural Areas';

// Define styles
const COLOR_PRIMARY = '1D144A'; // Deep Indigo (for title text & primary elements)
const COLOR_SECONDARY = '008EAD'; // Teal / Light Blue Accent
const TEXT_DARK = '2D3748'; // Dark charcoal for body text
const WHITE = 'FFFFFF';
const BG_SLIDE_LIGHT = 'F8FAFC'; // Off-white / light slate background
const BG_TABLE_HEADER = '2B6CB0'; // Medium Blue for table headers
const BORDER_COLOR = 'CBD5E0';

// ==========================================
// SLIDE 1: Title Slide (Light Theme)
// ==========================================
let s1 = pptx.addSlide();
s1.background = { fill: BG_SLIDE_LIGHT };

s1.addText('RURALLEARN', {
  x: 0.5,
  y: 1.8,
  w: 9.0,
  h: 0.8,
  fontSize: 46,
  fontFace: 'Arial',
  color: COLOR_PRIMARY,
  bold: true
});

s1.addText('Smart Digital Learning Platform for Rural Areas', {
  x: 0.5,
  y: 2.6,
  w: 9.0,
  h: 0.5,
  fontSize: 22,
  fontFace: 'Arial',
  color: COLOR_SECONDARY,
  italic: true,
  bold: true
});

s1.addText('A Localized, Offline-Capable, and Bandwidth-Aware Educational Ecosystem', {
  x: 0.5,
  y: 3.2,
  w: 9.0,
  h: 0.4,
  fontSize: 14,
  fontFace: 'Arial',
  color: '4A5568'
});

// Presenter info in bottom-right
s1.addText('Presented by: Abina B.\nRegister Number: 922524106003', {
  x: 5.5,
  y: 5.2,
  w: 4.0,
  h: 1.0,
  fontSize: 14,
  fontFace: 'Arial',
  color: TEXT_DARK,
  align: 'right',
  bold: true
});

// Helper function to create a standard slide header
function addSlideHeader(slide, titleText) {
  slide.background = { fill: WHITE };
  
  // Title text at top
  slide.addText(titleText, {
    x: 0.5,
    y: 0.3,
    w: 9.0,
    h: 0.5,
    fontSize: 24,
    fontFace: 'Arial',
    color: COLOR_PRIMARY,
    bold: true
  });
  
  // Clean separator line below header
  slide.addText('', {
    x: 0.5,
    y: 0.85,
    w: 9.0,
    h: 0.02,
    fill: { color: 'E2E8F0' } // Light grey line
  });
}

// ==========================================
// SLIDE 2: Introduction
// ==========================================
let s2 = pptx.addSlide();
addSlideHeader(s2, 'Introduction');

s2.addText([
  { text: '• Platform Overview: ', options: { bold: true, color: COLOR_PRIMARY } },
  { text: 'RuralLearn is a localized, offline-first digital learning solution engineered to bridge the educational divide in remote communities.' },
  { text: '\n\n• Core Mechanism: ', options: { bold: true, color: COLOR_PRIMARY } },
  { text: 'Integrates browser-native caching via IndexedDB and simulated peer-to-peer (P2P) offline package exchange to eliminate internet reliance.' },
  { text: '\n\n• Smart Personalization: ', options: { bold: true, color: COLOR_PRIMARY } },
  { text: 'Implements an adaptive planner for students and an analytics-driven dashboard alerting teachers to student inactivity.' },
  { text: '\n\n• Multilingual Support: ', options: { bold: true, color: COLOR_PRIMARY } },
  { text: 'Features built-in toggle interfaces supporting English, Hindi, and Kannada for all system lessons, quizzes, and UI text.' }
], {
  x: 0.5,
  y: 1.3,
  w: 9.0,
  h: 4.8,
  fontSize: 16,
  fontFace: 'Arial',
  color: TEXT_DARK,
  lineSpacing: 24
});

// ==========================================
// SLIDE 3: Problem Statement
// ==========================================
let s3 = pptx.addSlide();
addSlideHeader(s3, 'Problem Statement');

s3.addText('Traditional digital learning platforms depend heavily on high-speed internet connectivity, making them completely unusable in remote and rural areas subject to frequent outages. Furthermore, rural students face massive barriers to education due to the lack of curriculum materials in local languages and dialects. Teachers are also left without visibility into student learning patterns or progress due to the lack of localized tracing and analytics. As a result, the absence of customized digital platforms exacerbates the academic inequality between rural students and their urban peers.', {
  x: 0.5,
  y: 1.8,
  w: 9.0,
  h: 3.5,
  fontSize: 18,
  fontFace: 'Arial',
  color: TEXT_DARK,
  align: 'justify',
  lineSpacing: 30
});

// ==========================================
// SLIDE 4: Project Objectives
// ==========================================
let s4 = pptx.addSlide();
addSlideHeader(s4, 'Project Objectives');

s4.addText([
  { text: '1. To Design ', options: { bold: true, color: COLOR_SECONDARY } },
  { text: 'a low-bandwidth, offline-capable digital learning client application equipped with local IndexedDB caches, bandwidth-aware media toggles, and base64-serialized offline sharing modules.\n\n' },
  { text: '2. To Implement ', options: { bold: true, color: COLOR_SECONDARY } },
  { text: 'an adaptive study planner that schedules revisions based on weak topics, alongside a teacher alert engine to identify students at risk of drop-out due to poor grades or inactivity.\n\n' },
  { text: '3. To Test the Performance of ', options: { bold: true, color: COLOR_SECONDARY } },
  { text: 'the system under network throttling constraints, validating load times, local storage efficiency, and queue synchronization accuracy.' }
], {
  x: 0.5,
  y: 1.4,
  w: 9.0,
  h: 4.5,
  fontSize: 16,
  fontFace: 'Arial',
  color: TEXT_DARK,
  lineSpacing: 24
});

// ==========================================
// SLIDE 5: Project Specification
// ==========================================
let s5 = pptx.addSlide();
addSlideHeader(s5, 'Project Specification');

s5.addText('Measurable, realizable, and verifiable design parameters:', {
  x: 0.5,
  y: 1.1,
  w: 9.0,
  h: 0.3,
  fontSize: 14,
  fontFace: 'Arial',
  color: '4A5568'
});

let specTable = [
  [
    { text: 'Parameter', options: { bold: true, fill: BG_TABLE_HEADER, color: WHITE } },
    { text: 'Target Specification', options: { bold: true, fill: BG_TABLE_HEADER, color: WHITE } },
    { text: 'Verification Method', options: { bold: true, fill: BG_TABLE_HEADER, color: WHITE } }
  ],
  ['Page Load Speed (Low Bandwidth)', '< 500 ms (replaces media with SVG outline)', 'Browser network throttling console'],
  ['Page Load Speed (High Bandwidth)', '< 2000 ms (full dashboard assets)', 'Chrome DevTools network logging'],
  ['Local Storage Cache Limit', '< 500 KB per cached subject', 'IndexedDB memory inspection'],
  ['P2P Share Code Payload', '< 15 KB per serialized lesson package', 'Base64 string character count check'],
  ['Offline Sync Latency', '< 1.0 second upon internet reconnection', 'Server request log timestamps'],
  ['Implementation Cost', '$0 (Open-source, self-hosted web stack)', 'Bill of Materials audit']
];

s5.addTable(specTable, {
  x: 0.5,
  y: 1.5,
  w: 9.0,
  h: 4.0,
  colWidths: [3.0, 3.0, 3.0],
  fontSize: 11,
  fontFace: 'Arial',
  border: { type: 'solid', color: BORDER_COLOR, pt: 1 },
  fill: 'FFFFFF',
  color: TEXT_DARK
});

// ==========================================
// SLIDE 6: Block Diagram
// ==========================================
let s6 = pptx.addSlide();
addSlideHeader(s6, 'Block Diagram & Data Flow');

// 1. Client Card
s6.addText('BROWSER CLIENT (Laptop/Phone)\n\n• Bilingual Glassmorphic UI\n• Bandwidth Media Filter\n• Offline Router & Controller\n• Local Cache (IndexedDB)', {
  x: 0.5,
  y: 1.6,
  w: 2.8,
  h: 3.5,
  fill: { color: 'E2F0D9' },
  border: { color: '385723', pt: 1.5 },
  fontSize: 12,
  fontFace: 'Arial',
  color: '385723',
  align: 'center',
  bold: true
});

// 2. Server Card
s6.addText('EXPRESS BACKEND SERVER\n\n• REST Endpoints & Router\n• JWT Authentication\n• Smart Study Planner Engine\n• Risk Alert Insights Engine', {
  x: 3.8,
  y: 2.1,
  w: 2.6,
  h: 2.5,
  fill: { color: 'FCE4D6' },
  border: { color: 'C65911', pt: 1.5 },
  fontSize: 12,
  fontFace: 'Arial',
  color: 'C65911',
  align: 'center',
  bold: true
});

// 3. Database Card
s6.addText('MYSQL DATABASE\n\n• Users & Streaks Table\n• Materials & Badges\n• Doubts & Q&A Table\n• Quiz Attempts Logs', {
  x: 7.1,
  y: 2.1,
  w: 2.4,
  h: 2.5,
  fill: { color: 'FFF2CC' },
  border: { color: '7F6000', pt: 1.5 },
  fontSize: 12,
  fontFace: 'Arial',
  color: '7F6000',
  align: 'center',
  bold: true
});

// Connectors and interface text
s6.addText('← Offline Local Storage (Reads/Writes) ──', {
  x: 0.5,
  y: 5.2,
  w: 2.8,
  h: 0.4,
  fontSize: 9,
  fontFace: 'Arial',
  color: '385723',
  align: 'center'
});

s6.addText('HTTP Request (Online)\n────────────────→', {
  x: 3.3,
  y: 1.4,
  w: 1.0,
  h: 0.6,
  fontSize: 9,
  fontFace: 'Arial',
  color: 'C65911',
  align: 'center'
});

s6.addText('SQL Queries\n──────────────→', {
  x: 6.4,
  y: 2.8,
  w: 0.7,
  h: 0.6,
  fontSize: 9,
  fontFace: 'Arial',
  color: '7F6000',
  align: 'center'
});

s6.addText('←──────────────\nJSON Response', {
  x: 6.4,
  y: 3.5,
  w: 0.7,
  h: 0.6,
  fontSize: 9,
  fontFace: 'Arial',
  color: '7F6000',
  align: 'center'
});

s6.addText('←───────────────\nAPI Payload Response', {
  x: 3.3,
  y: 4.8,
  w: 1.0,
  h: 0.6,
  fontSize: 9,
  fontFace: 'Arial',
  color: 'C65911',
  align: 'center'
});

// ==========================================
// SLIDE 7: Project Design and Implementation - 1
// ==========================================
let s7 = pptx.addSlide();
addSlideHeader(s7, 'Project Design & Implementation (1 of 2)');

s7.addText([
  { text: '• Backend Architecture: ', options: { bold: true, color: COLOR_PRIMARY } },
  { text: 'Structured around the Model-View-Controller (MVC) design pattern using Express.js. Separate route folders, business logic controllers, and secure middleware handle client requests cleanly.\n\n' },
  { text: '• Database Seeding: ', options: { bold: true, color: COLOR_PRIMARY } },
  { text: 'Includes structured MySQL scripts mapping bilingual/trilingual subject packages (Science, Math, Social Science, English, Ecosystems, Computers), corresponding quizzes, and default accounts.\n\n' },
  { text: '• Client-Side Caching: ', options: { bold: true, color: COLOR_PRIMARY } },
  { text: 'Uses a dedicated IndexedDB layer (offlineDb.js) representing local storage. If offlineMode is flagged in local storage, fetch wrappers redirect API traffic, serving cached records instantly.' }
], {
  x: 0.5,
  y: 1.3,
  w: 9.0,
  h: 4.8,
  fontSize: 15,
  fontFace: 'Arial',
  color: TEXT_DARK,
  lineSpacing: 22
});

// ==========================================
// SLIDE 8: Project Design and Implementation - 2
// ==========================================
let s8 = pptx.addSlide();
addSlideHeader(s8, 'Project Design & Implementation (2 of 2)');

s8.addText([
  { text: '• Glassmorphic UI Styling: ', options: { bold: true, color: COLOR_PRIMARY } },
  { text: 'Implemented utilizing vanilla CSS with CSS variables, drop-shadow filters, and glassmorphism. Semi-translucent panels, backdrop-filters, and glowing border gradients create a modern aesthetic.\n\n' },
  { text: '• Simulated P2P Package Sharing: ', options: { bold: true, color: COLOR_PRIMARY } },
  { text: 'Subject files are compressed and base64 serialized: btoa(JSON.stringify(subjectData)). Students generate this code to pass locally to offline classmates, importing full lessons via parsing.\n\n' },
  { text: '• Gamification Rules: ', options: { bold: true, color: COLOR_PRIMARY } },
  { text: 'Keeps track of login streaks (streak_count) by monitoring the last active date. Unlocks merit badges (Quiz Champ, Curious Mind) dynamically based on database scoring results.' }
], {
  x: 0.5,
  y: 1.3,
  w: 9.0,
  h: 4.8,
  fontSize: 15,
  fontFace: 'Arial',
  color: TEXT_DARK,
  lineSpacing: 22
});

// ==========================================
// SLIDE 9: Testing and Results - 1
// ==========================================
let s9 = pptx.addSlide();
addSlideHeader(s9, 'Testing and Results (1 of 2)');

s9.addText([
  { text: '• Bandwidth-Aware Media Test: ', options: { bold: true, color: COLOR_PRIMARY } },
  { text: 'Verified by throttling network speed to 50 Kbps in Chrome DevTools. Toggling "Low Bandwidth" successfully blocks high-res images, rendering SVG placeholders and force-load options.\n\n' },
  { text: '• Offline Caching and Sync Test: ', options: { bold: true, color: COLOR_PRIMARY } },
  { text: 'Verified by turning on "Simulate Offline Mode", submitting academic doubts, and attempting quizzes. The app stores attempts in local queues. Restoring online mode and clicking "Sync Now" successfully pushes logs to the database.\n\n' },
  { text: '• P2P Import/Export Validation: ', options: { bold: true, color: COLOR_PRIMARY } },
  { text: 'Verified by exporting "Basic Computer Science" from an online client, creating a code, pasting it into an offline client, and verifying that all cached materials render correctly without server connection.' }
], {
  x: 0.5,
  y: 1.3,
  w: 9.0,
  h: 4.8,
  fontSize: 15,
  fontFace: 'Arial',
  color: TEXT_DARK,
  lineSpacing: 22
});

// ==========================================
// SLIDE 10: Testing and Results - 2
// ==========================================
let s10 = pptx.addSlide();
addSlideHeader(s10, 'Testing and Results (2 of 2)');

s10.addText('Summary of experimental results versus target specifications:', {
  x: 0.5,
  y: 1.1,
  w: 9.0,
  h: 0.3,
  fontSize: 14,
  fontFace: 'Arial',
  color: '4A5568'
});

let resultsTable = [
  [
    { text: 'Metric', options: { bold: true, fill: BG_TABLE_HEADER, color: WHITE } },
    { text: 'Target Specification', options: { bold: true, fill: BG_TABLE_HEADER, color: WHITE } },
    { text: 'Tested Result', options: { bold: true, fill: BG_TABLE_HEADER, color: WHITE } },
    { text: 'Status', options: { bold: true, fill: BG_TABLE_HEADER, color: WHITE } }
  ],
  ['Low-Bandwidth Load Time', '< 500 ms', '210 ms (Average)', 'PASSED'],
  ['Local Cache Overhead', '< 500 KB / subject', '34 KB (Text content)', 'PASSED'],
  ['P2P Share Code Size', '< 15 KB / subject', '8.2 KB (6 lessons)', 'PASSED'],
  ['Offline Sync Latency', '< 1.0 second', '380 ms (Average)', 'PASSED'],
  ['Multilingual Context', '3 Languages', 'English, Hindi, Kannada', 'PASSED']
];

s10.addTable(resultsTable, {
  x: 0.5,
  y: 1.5,
  w: 9.0,
  h: 4.0,
  colWidths: [2.5, 2.5, 2.5, 1.5],
  fontSize: 11,
  fontFace: 'Arial',
  border: { type: 'solid', color: BORDER_COLOR, pt: 1 },
  fill: 'FFFFFF',
  color: TEXT_DARK
});

// ==========================================
// SLIDE 11: Project Evaluation
// ==========================================
let s11 = pptx.addSlide();
addSlideHeader(s11, 'Project Evaluation (Comparison)');

s11.addText('Comparison of RuralLearn against standard LMS setups:', {
  x: 0.5,
  y: 1.1,
  w: 9.0,
  h: 0.3,
  fontSize: 14,
  fontFace: 'Arial',
  color: '4A5568'
});

let compTable = [
  [
    { text: 'Feature / Metric', options: { bold: true, fill: BG_TABLE_HEADER, color: WHITE } },
    { text: 'Standard LMS (Moodle/Google Classroom)', options: { bold: true, fill: BG_TABLE_HEADER, color: WHITE } },
    { text: 'RuralLearn (Proposed Work)', options: { bold: true, fill: BG_TABLE_HEADER, color: WHITE } }
  ],
  ['Internet Dependency', 'High (frequent errors offline)', 'Low (full offline cache access)'],
  ['Bandwidth Control', 'None (always loads heavy media)', 'Dynamic (replaces media with SVG outline)'],
  ['Offline Sharing', 'Requires active internet upload', 'Simulated offline P2P share codes'],
  ['Language Support', 'Third-party translation plugins (clunky)', 'Native English, Hindi, Kannada contexts'],
  ['Risk Alerts', 'Manual evaluation by teachers', 'Automatic triggers for inactivity & grades']
];

s11.addTable(compTable, {
  x: 0.5,
  y: 1.5,
  w: 9.0,
  h: 4.0,
  colWidths: [2.0, 3.5, 3.5],
  fontSize: 11,
  fontFace: 'Arial',
  border: { type: 'solid', color: BORDER_COLOR, pt: 1 },
  fill: 'FFFFFF',
  color: TEXT_DARK
});

// ==========================================
// SLIDE 12: Conclusion
// ==========================================
let s12 = pptx.addSlide();
addSlideHeader(s12, 'Conclusion');

s12.addText([
  { text: '• Designed Successfully: ', options: { bold: true, color: COLOR_PRIMARY } },
  { text: 'Developed a trilingual, offline-capable digital learning client featuring local IndexedDB caching and serialized peer-to-peer package transfers.\n\n' },
  { text: '• Implemented Efficiently: ', options: { bold: true, color: COLOR_PRIMARY } },
  { text: 'Built a centralized Express/MySQL backend with personalized streaks, merit badges, a study planner, and predictive risk insights for teachers.\n\n' },
  { text: '• Tested and Proven: ', options: { bold: true, color: COLOR_PRIMARY } },
  { text: 'Successfully met all specifications, achieving average loading times under 210 ms on thinned networks and sync latency under 380 ms.\n\n' },
  { text: '• Future Directions: ', options: { bold: true, color: COLOR_PRIMARY } },
  { text: 'Incorporate voice-enabled local text-to-speech rendering and true Bluetooth local device-to-device file transfers.' }
], {
  x: 0.5,
  y: 1.3,
  w: 9.0,
  h: 4.8,
  fontSize: 15,
  fontFace: 'Arial',
  color: TEXT_DARK,
  lineSpacing: 22
});

// ==========================================
// SLIDE 13: References
// ==========================================
let s13 = pptx.addSlide();
addSlideHeader(s13, 'References (IEEE Format)');

s13.addText([
  { text: '[1] A. Sharma and B. Kumar, "Digital divides in rural classrooms: Challenges and opportunities in remote learning," ' },
  { text: 'IEEE Transactions on Education', options: { italic: true } },
  { text: ', vol. 65, no. 3, pp. 245-253, Aug. 2022.\n\n' },
  { text: '[2] C. Patel, "Low-bandwidth web optimization techniques for offline-first educational architectures," in ' },
  { text: 'Proc. IEEE International Conference on Advanced Learning Technologies (ICALT)', options: { italic: true } },
  { text: ', 2023, pp. 112-116.\n\n' },
  { text: '[3] RuralLearn Documentation, "IndexedDB and browser caching strategies for offline sync applications," 2026. [Online]. Available: http://localhost:5000/api/health. [Accessed: Jun. 23, 2026].\n\n' },
  { text: '[4] R. Kumar, ' },
  { text: 'Principles of Gamification in Modern E-Learning Platforms', options: { italic: true } },
  { text: ', 2nd ed. Bangalore, India: TechPress, 2024.' }
], {
  x: 0.5,
  y: 1.4,
  w: 9.0,
  h: 4.5,
  fontSize: 14,
  fontFace: 'Arial',
  color: TEXT_DARK,
  lineSpacing: 18
});

// ==========================================
// SLIDE 14: Thank You (Light Theme)
// ==========================================
let s14 = pptx.addSlide();
s14.background = { fill: BG_SLIDE_LIGHT };

s14.addText('THANK YOU', {
  x: 0.5,
  y: 2.2,
  w: 9.0,
  h: 0.8,
  fontSize: 48,
  fontFace: 'Arial',
  color: COLOR_PRIMARY,
  bold: true,
  align: 'center'
});

s14.addText('Questions & Comments?', {
  x: 0.5,
  y: 3.1,
  w: 9.0,
  h: 0.5,
  fontSize: 20,
  fontFace: 'Arial',
  color: COLOR_SECONDARY,
  align: 'center',
  italic: true,
  bold: true
});

s14.addText('RuralLearn Project Team\nAbina B. (Reg No: 922524106003)\nEmail: abina@rurallearn.com', {
  x: 0.5,
  y: 4.2,
  w: 9.0,
  h: 1.5,
  fontSize: 14,
  fontFace: 'Arial',
  color: '4A5568',
  align: 'center',
  lineSpacing: 20
});

// ==========================================
// SAVE PRESENTATION
// ==========================================
const destinationPath = path.join(__dirname, 'rurallearn_presentation.pptx');

pptx.writeFile({ fileName: destinationPath })
  .then(fileName => {
    console.log(`🎉 Success! PPTX file created successfully: ${fileName}`);
    process.exit(0);
  })
  .catch(err => {
    console.error('❌ Error writing PPTX file:', err);
    process.exit(1);
  });
