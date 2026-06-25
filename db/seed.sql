USE rurallearn;

-- Clear tables (to ensure clean seeding)
SET FOREIGN_KEY_CHECKS = 0;
TRUNCATE TABLE learning_risk_alerts;
TRUNCATE TABLE study_plans;
TRUNCATE TABLE announcements;
TRUNCATE TABLE doubts;
TRUNCATE TABLE progress;
TRUNCATE TABLE quiz_attempts;
TRUNCATE TABLE questions;
TRUNCATE TABLE quizzes;
TRUNCATE TABLE materials;
TRUNCATE TABLE subjects;
TRUNCATE TABLE user_badges;
TRUNCATE TABLE users;
SET FOREIGN_KEY_CHECKS = 1;

-- 1. Insert Users (Password: password123)
-- bcrypt hash for "password123" is: $2a$10$CESQ2g93G0pPGtt3ZyHjA.j3tX5VAUaT5SczP.ea4UHfoPNxjNaXO
INSERT INTO users (id, name, email, password, role, language, streak_count, last_active_date) VALUES
(1, 'Amit Sharma (Teacher)', 'teacher@rurallearn.com', '$2a$10$CESQ2g93G0pPGtt3ZyHjA.j3tX5VAUaT5SczP.ea4UHfoPNxjNaXO', 'teacher', 'en', 0, NULL),
(2, 'Rajesh Kumar', 'student@rurallearn.com', '$2a$10$CESQ2g93G0pPGtt3ZyHjA.j3tX5VAUaT5SczP.ea4UHfoPNxjNaXO', 'student', 'hi', 3, CURDATE()),
(3, 'Pooja Patel', 'pooja@rurallearn.com', '$2a$10$CESQ2g93G0pPGtt3ZyHjA.j3tX5VAUaT5SczP.ea4UHfoPNxjNaXO', 'student', 'hi', 1, CURDATE()),
(4, 'Sunil Singh', 'sunil@rurallearn.com', '$2a$10$CESQ2g93G0pPGtt3ZyHjA.j3tX5VAUaT5SczP.ea4UHfoPNxjNaXO', 'student', 'en', 0, DATE_SUB(CURDATE(), INTERVAL 6 DAY)); -- Inactive student for test

-- 2. Insert Badges
INSERT INTO user_badges (student_id, badge_name, badge_icon) VALUES
(2, 'Lesson Starter', 'bi bi-rocket-takeoff'),
(2, 'Streak Explorer', 'bi bi-fire'),
(3, 'Lesson Starter', 'bi bi-rocket-takeoff');

-- 3. Insert Subjects (Now 6 subjects!)
INSERT INTO subjects (id, name, description, teacher_id) VALUES
(1, 'Basic Science (विज्ञान / ವಿಜ್ಞಾನ)', 'Learn about plants, animals, water cycles, and basic hygiene.', 1),
(2, 'Elementary Mathematics (गणित / ಗಣಿತ)', 'Learn about addition, subtraction, division, fractions, and measurements.', 1),
(3, 'Social Sciences (सामाजिक विज्ञान / ಸಮಾಜ ವಿಜ್ಞಾನ)', 'Learn about fundamental rights, democracy, history, and local government.', 1),
(4, 'English Grammar (अंग्रेजी व्याकरण / ಇಂಗ್ಲಿಷ್ ವ್ಯಾಕರಣ)', 'Learn about parts of speech, tenses, sentence structures, and vocabulary.', 1),
(5, 'Environmental Studies (पर्यावरण अध्ययन / ಪರಿಸರ ಅಧ್ಯಯನ)', 'Learn about ecosystems, conservation, pollution, and climate change.', 1),
(6, 'Basic Computer Science (बुनियादी कंप्यूटर विज्ञान / ಮೂಲಭೂತ ಗಣಕವಿಜ್ಞಾನ)', 'Learn about hardware, software, internet, and basic office applications.', 1);

-- 4. Insert Materials (Bilingual/Trilingual Content)
INSERT INTO materials (id, subject_id, title, description, content_type, content_body, media_url, language, downloadable) VALUES
-- Science English
(1, 1, 'Photosynthesis Process', 'An introduction to how plants make food using sunlight.', 'text', 'Photosynthesis is a process used by plants and other organisms to convert light energy into chemical energy. Carbon dioxide, water, and light energy are converted into oxygen and glucose. Equation: 6CO2 + 6H2O + Light -> C6H12O6 + 6O2.', 'https://images.unsplash.com/photo-1502082553048-f009c37129b9?w=500', 'en', 1),
(2, 1, 'Water Cycle and Clouds', 'Learn how water changes states and forms rain.', 'text', 'The water cycle consists of evaporation, condensation, precipitation, and collection. Evaporation: Heat from the sun causes water to rise. Condensation: Water vapor cools and forms clouds. Precipitation: Water falls as rain or snow. Collection: Water gathers in rivers and oceans.', 'https://images.unsplash.com/photo-1534274988757-a28bf1a57c17?w=500', 'en', 1),
-- Science Hindi
(3, 1, 'प्रकाश संश्लेषण प्रक्रिया (Photosynthesis)', 'पौधों को भोजन बनाने के लिए सूरज की रोशनी क्यों चाहिए।', 'text', 'प्रकाश संश्लेषण वह प्रक्रिया है जिसके द्वारा हरे पौधे सूर्य के प्रकाश की उपस्थिति में पानी और कार्बन डाइऑक्साइड को ग्लूकोज और ऑक्सीजन में परिवर्तित करते हैं। समीकरण: कार्बन डाइऑक्साइड + पानी + प्रकाश -> ग्लूकोज + ऑक्सीजन। पौधे इसके लिए क्लोरोफिल का उपयोग करते हैं।', 'https://images.unsplash.com/photo-1502082553048-f009c37129b9?w=500', 'hi', 1),
(4, 1, 'जल चक्र और वर्षा (Water Cycle)', 'सीखें कि कैसे पानी अपना रूप बदलता है और बारिश होती है।', 'text', 'जल चक्र में वाष्पीकरण (Evaporation), संघनन (Condensation), वर्षण (Precipitation) और संग्रह (Collection) शामिल हैं। सूर्य की गर्मी से पानी वाष्प बनकर ऊपर उठता है, जो ठंडा होकर बादल बनता है और फिर वर्षा के रूप में नीचे गिरता है।', 'https://images.unsplash.com/photo-1534274988757-a28bf1a57c17?w=500', 'hi', 1),
-- Science Kannada
(5, 1, 'ದ್ಯುತಿಸಂಶ್ಲೇಷಣೆ ಕ್ರಿಯೆ (Photosynthesis)', 'ಸಸ್ಯಗಳು ತಮ್ಮ ಆಹಾರವನ್ನು ಹೇಗೆ ತಯಾರಿಸುತ್ತವೆ ಎಂಬ ಪರಿಚಯ.', 'text', 'ದ್ಯುತಿಸಂಶ್ಲೇಷಣೆಯು ಸಸ್ಯಗಳು ಸೂರ್ಯನ ಬೆಳಕಿನ ಶಕ್ತಿಯನ್ನು ರಾಸಾಯನಿಕ ಶಕ್ತಿಯನ್ನಾಗಿ ಪರಿವರ್ತಿಸಲು ಬಳಸುವ ಪ್ರಕ್ರಿಯೆಯಾಗಿದೆ. ಇಂಗಾಲದ ಡೈಆಕ್ಸೈಡ್, ನೀರು ಮತ್ತು ಬೆಳಕು ಸೇರಿ ಆಮ್ಲಜನಕ ಮತ್ತು ಗ್ಲುಕೋಸ್ ಆಗಿ ಪರಿವರ್ತನೆ ಹೊಂದುತ್ತವೆ. ಸೂತ್ರ: 6CO2 + 6H2O + ಬೆಳಕು -> C6H12O6 + 6O2.', 'https://images.unsplash.com/photo-1502082553048-f009c37129b9?w=500', 'kn', 1),

-- Maths English
(6, 2, 'Understanding Fractions', 'Learn about half, quarter, and three-fourths.', 'text', 'A fraction represents a part of a whole. A fraction has a numerator (top number) and a denominator (bottom number). 1/2 represents one-half, 1/4 represents one-quarter, and 3/4 represents three-fourths. Addition of fractions requires a common denominator.', NULL, 'en', 1),
-- Maths Hindi
(7, 2, 'भिन्न को समझना (Fractions)', 'आधा (1/2), एक-चौथाई (1/4), और तीन-चौथाई (3/4) के बारे में जानें।', 'text', 'भिन्न (Fraction) किसी पूर्ण वस्तु के एक भाग को दर्शाता है। इसमें एक अंश (ऊपर की संख्या) और एक हर (नीचे की संख्या) होती है। जैसे 1/2 का मतलब आधा भाग और 1/4 का मतलब एक चौथाई भाग होता है।', NULL, 'hi', 1),
-- Maths Kannada
(8, 2, 'ಭಿನ್ನರಾಶಿಗಳು (Fractions)', 'ಅರ್ಧ (1/2), ಕಾಲು (1/4) ಮತ್ತು ಮುಕ್ಕಾಲು (3/4) ಬಗ್ಗೆ ತಿಳಿಯಿರಿ.', 'text', 'ಭಿನ್ನರಾಶಿಯು ಪೂರ್ಣ ಭಾಗದ ಒಂದು ತುಂಡನ್ನು ಪ್ರತಿನಿಧಿಸುತ್ತದೆ. ಇದು ಅಂಶ (ಮೇಲಿನ ಸಂಖ್ಯೆ) ಮತ್ತು ಛೇದ (ಕೆಳಗಿನ ಸಂಖ್ಯೆ) ಹೊಂದಿರುತ್ತದೆ. 1/2 ಎಂದರೆ ಅರ್ಧ, 1/4 ಎಂದರೆ ಕಾಲು ಭಾಗ.', NULL, 'kn', 1),

-- Social Sciences English
(9, 3, 'Our Fundamental Rights', 'Introduction to the core rights protected by the constitution.', 'text', 'Fundamental Rights are basic human rights guaranteed to all citizens. In India, there are six fundamental rights: Right to Equality, Right to Freedom, Right against Exploitation, Right to Freedom of Religion, Cultural and Educational Rights, and Right to Constitutional Remedies.', 'https://images.unsplash.com/photo-1541872703-74c5e44368f9?w=500', 'en', 1),
-- Social Sciences Hindi
(10, 3, 'हमारे मौलिक अधिकार (Fundamental Rights)', 'संविधान द्वारा संरक्षित मुख्य अधिकारों का परिचय।', 'text', 'मौलिक अधिकार सभी नागरिकों के लिए सुरक्षित बुनियादी मानवाधिकार हैं। भारत में छह मौलिक अधिकार हैं: समानता का अधिकार, स्वतंत्रता का अधिकार, शोषण के विरुद्ध अधिकार, धार्मिक स्वतंत्रता का अधिकार, संस्कृति और शिक्षा का अधिकार, और संवैधानिक उपचारों का अधिकार।', 'https://images.unsplash.com/photo-1541872703-74c5e44368f9?w=500', 'hi', 1),
-- Social Sciences Kannada
(11, 3, 'ನಮ್ಮ ಮೂಲಭೂತ ಹಕ್ಕುಗಳು (Fundamental Rights)', 'ಸಂವಿಧಾನದಿಂದ ರಕ್ಷಿಸಲ್ಪಟ್ಟ ಹಕ್ಕುಗಳ ಪರಿಚಯ.', 'text', 'ಮೂಲಭೂತ ಹಕ್ಕುಗಳು ಎಲ್ಲಾ ನಾಗರಿಕರಿಗೆ ಖಾತರಿಪಡಿಸಲಾದ ಮೂಲಭೂತ ಹಕ್ಕುಗಳಾಗಿವೆ. ಭಾರತದಲ್ಲಿ ಆರು ಮೂಲಭೂತ ಹಕ್ಕುಗಳಿವೆ: ಸಮಾನತೆಯ ಹಕ್ಕು, ಸ್ವಾತಂತ್ರ್ಯದ ಹಕ್ಕು, ಶೋಷಣೆಯ ವಿರುದ್ಧದ ಹಕ್ಕು, ಧಾರ್ಮಿಕ ಸ್ವಾತಂತ್ರ್ಯದ ಹಕ್ಕು, ಸಾಂಸ್ಕೃತಿಕ ಮತ್ತು ಶೈಕ್ಷಣಿಕ ಹಕ್ಕುಗಳು, ಮತ್ತು ಸಾಂವಿಧಾನಿಕ ಪರಿಹಾರಗಳ ಹಕ್ಕು.', 'https://images.unsplash.com/photo-1541872703-74c5e44368f9?w=500', 'kn', 1),

-- English Grammar English
(12, 4, 'Introduction to Parts of Speech', 'Understanding nouns, verbs, adjectives and adverbs.', 'text', 'Every word in a sentence belongs to a category called Parts of Speech. There are eight main parts of speech: Noun (naming word), Pronoun (replaces noun), Verb (action word), Adjective (describes noun), Adverb (describes verb), Preposition, Conjunction, and Interjection.', NULL, 'en', 1),
-- English Grammar Hindi
(13, 4, 'शब्द-भेद का परिचय (Parts of Speech)', 'संज्ञा, क्रिया, विशेषण और क्रिया-विशेषण को समझें।', 'text', 'वाक्य में प्रत्येक शब्द का एक वर्गीकरण होता है जिसे शब्द-भेद (Parts of Speech) कहते हैं। ये मुख्य आठ प्रकार के होते हैं: संज्ञा (Noun), सर्वनाम (Pronoun), क्रिया (Verb), विशेषण (Adjective), क्रिया-विशेषण (Adverb), संबंधबोधक (Preposition), समुच्चयबोधक (Conjunction), और विस्मयादिबोधक (Interjection).', NULL, 'hi', 1),
-- English Grammar Kannada
(14, 4, 'ಪಾರ್ಟ್ಸ್ ಆಫ್ ಸ್ಪೀಚ್ ಪರಿಚಯ (Parts of Speech)', 'ನಾಮಪದ, ಕ್ರಿಯಾಪದ, ವಿಶೇಷಣಗಳನ್ನು ತಿಳಿಯಿರಿ.', 'text', 'ವಾಕ್ಯದಲ್ಲಿನ ಪ್ರತಿ ಪದಕ್ಕೂ ಒಂದು ವರ್ಗೀಕರಣವಿರುತ್ತದೆ. ಅದನ್ನು ಪಾರ್ಟ್ಸ್ ಆಫ್ ಸ್ಪೀಚ್ ಎಂದು ಕರೆಯುತ್ತೇವೆ. ಇವು ಎಂಟು ವಿಧಗಳು: ನಾಮಪದ (Noun), ಸರ್ವನಾಮ (Pronoun), ಕ್ರಿಯಾಪದ (Verb), ವಿಶೇಷಣ (Adjective), ಕ್ರಿಯಾವಿಶೇಷಣ (Adverb), ಉಪಸರ್ಗ (Preposition), ಸಂಯೋಜಕ (Conjunction), ಮತ್ತು ಉದ್ಗಾರವಾಚಕ (Interjection).', NULL, 'kn', 1),
-- Environmental Studies English
(15, 5, 'Our Ecosystem', 'An introduction to biotic and abiotic components.', 'text', 'An ecosystem is a geographic area where plants, animals, and other organisms, as well as weather and landscape, work together to form a bubble of life. Ecosystems contain biotic or living parts, as well as abiotic factors, or nonliving parts.', 'https://images.unsplash.com/photo-1441974231531-c6227db76b6e?w=500', 'en', 1),
-- Environmental Studies Hindi
(16, 5, 'हमारा पारिस्थितिकी तंत्र (Ecosystem)', 'जैविक और अजैविक घटकों के बारे में जानें।', 'text', 'एक पारिस्थितिकी तंत्र एक भौगोलिक क्षेत्र है जहाँ पौधे, जानवर और अन्य जीव, साथ ही मौसम और परिदृश्य, जीवन का एक चक्र बनाने के लिए मिलकर काम करते हैं। इसमें जैविक (जीवित) और अजैविक (निर्जीव) तत्व होते हैं।', 'https://images.unsplash.com/photo-1441974231531-c6227db76b6e?w=500', 'hi', 1),
-- Environmental Studies Kannada
(17, 5, 'ನಮ್ಮ ಪರಿಸರ ವ್ಯವಸ್ಥೆ (Ecosystem)', 'ಜೈವಿಕ ಮತ್ತು ಅಜೈವಿಕ ಘಟಕಗಳ ಬಗ್ಗೆ ತಿಳಿಯಿರಿ.', 'text', 'ಪರಿಸರ ವ್ಯವಸ್ಥೆಯು ಸಸ್ಯಗಳು, ಪ್ರಾಣಿಗಳು ಮತ್ತು ಇತರ ಜೀವಿಗಳು ಜಂಟಿಯಾಗಿ ಬದುಕುವ ಒಂದು ಭೌಗೋಳಿಕ ಪ್ರದೇಶವಾಗಿದೆ. ಪರಿಸರ ವ್ಯವಸ್ಥೆಯು ಜೈವಿಕ (ಜೀವಂತ) ಮತ್ತು ಅಜೈವಿಕ (ನಿರ್ಜೀವ) ಘಟಕಗಳನ್ನು ಹೊಂದಿರುತ್ತದೆ.', 'https://images.unsplash.com/photo-1441974231531-c6227db76b6e?w=500', 'kn', 1),
-- Computer Science English
(18, 6, 'What is a Computer?', 'An introduction to hardware, software, and input/output devices.', 'text', 'A computer is an electronic device that manipulates information, or data. It has the ability to store, retrieve, and process data. Keyboard and mouse are input devices. Monitor and printer are output devices. CPU is the brain of the computer.', 'https://images.unsplash.com/photo-1547082299-de196ea013d6?w=500', 'en', 1),
-- Computer Science Hindi
(19, 6, 'कंप्यूटर क्या है? (What is a Computer)', 'हार्डवेयर, सॉफ्टवेयर और इनपुट/आउटपुट डिवाइस का परिचय।', 'text', 'कंप्यूटर एक इलेक्ट्रॉनिक उपकरण है जो जानकारी या डेटा को संसाधित करता है। इसमें डेटा को स्टोर करने, पुनः प्राप्त करने और प्रोसेस करने की क्षमता होती है। कीबोर्ड और माउस इनपुट डिवाइस हैं। मॉनिटर और प्रिंटर आउटपुट डिवाइस हैं। सीपीयू कंप्यूटर का मस्तिष्क है।', 'https://images.unsplash.com/photo-1547082299-de196ea013d6?w=500', 'hi', 1),
-- Computer Science Kannada
(20, 6, 'ಗಣಕಯಂತ್ರ ಎಂದರೇನು? (What is a Computer)', 'ಹಾರ್ಡ್‌ವೇರ್, ಸಾಫ್ಟ್‌ವೇರ್ ಮತ್ತು ಇನ್‌ಪುಟ್/ಔಟ್‌ಪುಟ್ ಸಾಧನಗಳ ಪರಿಚಯ.', 'text', 'ಗಣಕಯಂತ್ರವು (ಕಂಪ್ಯೂಟರ್) ಮಾಹಿತಿಯನ್ನು ಸಂಸ್ಕರಿಸುವ ವಿದ್ಯುನ್ಮಾನ ಸಾಧನವಾಗಿದೆ. ಇದು ಡೇಟಾವನ್ನು ಸಂಗ್ರಹಿಸಲು, ಹಿಂಪಡೆಯಲು ಮತ್ತು ಸಂಸ್ಕರಿಸಲು ಶಕ್ತವಾಗಿದೆ. ಕೀಬೋರ್ಡ್ ಮತ್ತು ಮೌಸ್ ಇನ್‌ಪುಟ್ ಸಾಧನಗಳಾಗಿವೆ. ಮಾನಿಟರ್ ಮತ್ತು ಪ್ರಿಂಟರ್ ಔಟ್‌ಪುಟ್ ಸಾಧನಗಳಾಗಿವೆ.', 'https://images.unsplash.com/photo-1547082299-de196ea013d6?w=500', 'kn', 1);

-- 5. Insert Quizzes (6 Quizzes!)
INSERT INTO quizzes (id, subject_id, title, description) VALUES
(1, 1, 'Science Basics Quiz (विज्ञान प्रश्नोत्तरी)', 'Test your knowledge on photosynthesis and the water cycle.'),
(2, 2, 'Fractions Mini-Quiz (भिन्न प्रश्नोत्तरी)', 'Simple problems to test your understanding of fractions.'),
(3, 3, 'Rights and Constitution Quiz', 'Verify your knowledge on the six fundamental rights.'),
(4, 4, 'Parts of Speech Quiz', 'Identify nouns, verbs, and adjectives in simple sentences.'),
(5, 5, 'Ecosystem Quiz (पर्यावरण प्रश्नोत्तरी)', 'Test your knowledge on ecosystems and components.'),
(6, 6, 'Computer Basics Quiz (कंप्यूटर बुनियादी प्रश्नोत्तरी)', 'Test your knowledge on computers, input/output, and hardware.');

-- 6. Insert Questions for Quiz 1 (Science)
INSERT INTO questions (quiz_id, question_text, option_a, option_b, option_c, option_d, correct_option, explanation) VALUES
(1, 'What gas do plants release during photosynthesis?', 'Carbon dioxide', 'Oxygen', 'Nitrogen', 'Hydrogen', 'B', 'Plants take in carbon dioxide and release oxygen during photosynthesis.'),
(1, 'Which step of the water cycle involves water vapor turning into water droplets to form clouds?', 'Evaporation', 'Precipitation', 'Condensation', 'Collection', 'C', 'Condensation occurs when water vapor cools down and turns back into liquid droplets, forming clouds.'),
(1, 'पौधों को भोजन बनाने के लिए सूरज की रोशनी क्यों चाहिए?', 'ऊर्जा के लिए', 'ऑक्सीजन के लिए', 'पानी के लिए', 'मिट्टी के लिए', 'A', 'सूरज की रोशनी प्रकाश संश्लेषण के लिए ऊर्जा प्रदान करती है।');

-- 7. Insert Questions for Quiz 2 (Maths)
INSERT INTO questions (quiz_id, question_text, option_a, option_b, option_c, option_d, correct_option, explanation) VALUES
(2, 'What fraction represents a quarter of a whole?', '1/2', '1/3', '1/4', '3/4', 'C', '1/4 represents one-quarter of a whole.'),
(2, 'यदि आपके पास एक सेब है और आप उसे दो बराबर भागों में काटते हैं, तो प्रत्येक भाग को क्या कहेंगे?', '1/4', '1/2', '3/4', '1/3', 'B', 'बराबर दो भागों में बांटने पर प्रत्येक भाग को आधा (1/2) कहा जाता है।');

-- 8. Insert Questions for Quiz 3 (Social Science)
INSERT INTO questions (quiz_id, question_text, option_a, option_b, option_c, option_d, correct_option, explanation) VALUES
(3, 'How many Fundamental Rights are guaranteed by the Constitution of India?', 'Five', 'Six', 'Seven', 'Eight', 'B', 'There are six fundamental rights guaranteed under the Indian Constitution.'),
(3, 'Which fundamental right guarantees that all citizens are treated equally before the law?', 'Right to Freedom', 'Right to Equality', 'Right against Exploitation', 'Right to Constitutional Remedies', 'B', 'The Right to Equality guarantees equal treatment and protection before the law.');

-- 9. Insert Questions for Quiz 4 (English Grammar)
INSERT INTO questions (quiz_id, question_text, option_a, option_b, option_c, option_d, correct_option, explanation) VALUES
(4, 'Identify the NOUN in the sentence: "The teacher walked into the classroom."', 'walked', 'classroom', 'into', 'The', 'B', 'Classroom is a naming word for a place, which makes it a noun.'),
(4, 'Identify the VERB in the sentence: "Pooja ran quickly to catch the bus."', 'quickly', 'ran', 'bus', 'catch', 'B', 'Ran is the action word in the sentence, which makes it a verb.');

-- 9a. Insert Questions for Quiz 5 (Environmental Studies)
INSERT INTO questions (quiz_id, question_text, option_a, option_b, option_c, option_d, correct_option, explanation) VALUES
(5, 'Which of the following is an abiotic (non-living) component of an ecosystem?', 'Plants', 'Animals', 'Water', 'Fungi', 'C', 'Water is non-living, hence it is an abiotic component of the ecosystem.'),
(5, 'निम्नलिखित में से कौन सा पारिस्थितिकी तंत्र का एक अजैविक (निर्जीव) घटक है?', 'पौधे', 'जानवर', 'पानी', 'कवक', 'C', 'पानी निर्जीव (अजैविक) घटक है।');

-- 9b. Insert Questions for Quiz 6 (Basic Computer Science)
INSERT INTO questions (quiz_id, question_text, option_a, option_b, option_c, option_d, correct_option, explanation) VALUES
(6, 'Which of the following is considered the brain of the computer?', 'Keyboard', 'Monitor', 'CPU', 'Mouse', 'C', 'The CPU (Central Processing Unit) is considered the brain of the computer.'),
(6, 'कंप्यूटर का मस्तिष्क किसे माना जाता है?', 'कीबोर्ड', 'मॉनिटर', 'सीपीयू', 'माउस', 'C', 'सीपीयू (CPU) को कंप्यूटर का मस्तिष्क माना जाता है।');

-- 10. Insert Doubts
INSERT INTO doubts (student_id, teacher_id, subject_id, question, answer, status) VALUES
(2, 1, 1, 'Why are leaves green?', 'Leaves are green because they contain a pigment called chlorophyll, which absorbs blue and red light from sunlight but reflects green light.', 'resolved'),
(3, 1, 1, 'पौधों को भोजन बनाने के लिए सूरज की रोशनी क्यों चाहिए?', NULL, 'pending'),
(2, 1, 2, 'How do we add 1/2 and 1/4?', NULL, 'pending');

-- 11. Insert Announcements
INSERT INTO announcements (subject_id, title, content) VALUES
(1, 'Science Quiz Tomorrow', 'Please complete the reading material on Photosynthesis and the Water Cycle. There will be an online/offline quiz tomorrow.'),
(2, 'Homework on Fractions', 'Please solve the worksheets uploaded on fractions. Submit by Saturday.'),
(3, 'Read Chapter on Rights', 'Please read the fundamental rights list before our discussion session next Monday.');

-- 12. Insert initial Study Plan for Rajesh
INSERT INTO study_plans (student_id, daily_tasks, revision_schedule, practice_quizzes) VALUES
(2, 
 '[{"title": "Read Photosynthesis Process", "type": "material", "targetId": 1, "completed": true}, {"title": "Watch Water Cycle Diagram", "type": "material", "targetId": 2, "completed": false}]', 
 '[{"title": "Revise Fractions", "subjectId": 2}]', 
 '[{"title": "Science Basics Practice", "quizId": 1}]'
);

-- 13. Insert an active risk alert for Sunil (Inactive for 6 days)
INSERT INTO learning_risk_alerts (student_id, teacher_id, reason, risk_level, status) VALUES
(4, 1, 'Student Sunil Singh has been inactive for more than 5 days.', 'medium', 'active');
