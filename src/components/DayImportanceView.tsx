import React, { useState, useMemo } from 'react';
import { FormattedText } from './FormattedText';
import {
  Calendar,
  Sparkles,
  Trophy,
  Award,
  Globe,
  BookOpen,
  Search,
  ChevronLeft,
  ChevronRight,
  Sun,
  Flame,
  Star,
  Clock,
  Heart,
  Share2,
  Bookmark,
  Check,
  Plus,
  Zap,
  Info,
  Image as ImageIcon,
  Compass,
  Lightbulb,
  CheckCircle2,
  ChevronDown
} from 'lucide-react';
import Markdown from 'react-markdown';
import { UserProfile } from '../types';
import { VoiceInputButton } from './VoiceInputButton';

interface DayImportanceViewProps {
  user: UserProfile;
  selectedGrade: string;
}

export interface DayEvent {
  id: string;
  dateStr: string; // e.g. "August 29"
  month: number;   // 0-11
  day: number;     // 1-31
  title: string;
  category: 'sports' | 'science' | 'cultural' | 'environment' | 'national' | 'technology' | 'health' | 'peace' | 'literature';
  imageUrl: string;
  imageCaption: string;
  significance: string;
  keyFacts: string[];
  quote: string;
  studentTakeaway: string;
}

const MONTH_NAMES = [
  'January', 'February', 'March', 'April', 'May', 'June',
  'July', 'August', 'September', 'October', 'November', 'December'
];

const WEEKDAY_NAMES = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

// Category styling metadata
const CATEGORY_STYLES: Record<string, { label: string; bg: string; text: string; border: string; icon: string }> = {
  sports: { label: '🏆 Sports & Athletics', bg: 'bg-amber-900/60', text: 'text-amber-300', border: 'border-amber-500/40', icon: '🏆' },
  science: { label: '🔬 Science & Math', bg: 'bg-blue-900/60', text: 'text-blue-300', border: 'border-blue-500/40', icon: '🔬' },
  cultural: { label: '💐 Cultural & Teachers', bg: 'bg-purple-900/60', text: 'text-purple-300', border: 'border-purple-500/40', icon: '💐' },
  environment: { label: '🌿 Environment & Earth', bg: 'bg-emerald-900/60', text: 'text-emerald-300', border: 'border-emerald-500/40', icon: '🌿' },
  national: { label: '🇮🇳 National Glory & Heroes', bg: 'bg-orange-900/60', text: 'text-orange-300', border: 'border-orange-500/40', icon: '🇮🇳' },
  technology: { label: '💻 Technology & Space', bg: 'bg-cyan-900/60', text: 'text-cyan-300', border: 'border-cyan-500/40', icon: '💻' },
  health: { label: '🩺 Health & Wellbeing', bg: 'bg-pink-900/60', text: 'text-pink-300', border: 'border-pink-500/40', icon: '🩺' },
  peace: { label: '🕊️ Peace & Harmony', bg: 'bg-indigo-900/60', text: 'text-indigo-300', border: 'border-indigo-500/40', icon: '🕊️' },
  literature: { label: '📚 Literature & Books', bg: 'bg-teal-900/60', text: 'text-teal-300', border: 'border-teal-500/40', icon: '📚' },
};

// High resolution stock photos for different topics
const TOPIC_IMAGES = {
  sports: 'https://images.unsplash.com/photo-1461896836934-ffe607ba8211?auto=format&fit=crop&w=1200&q=80',
  science: 'https://images.unsplash.com/photo-1532094349884-543bc11b234d?auto=format&fit=crop&w=1200&q=80',
  astronomy: 'https://images.unsplash.com/photo-1451187580459-43490279c0fa?auto=format&fit=crop&w=1200&q=80',
  teachers: 'https://images.unsplash.com/photo-1524178232363-1fb2b075b655?auto=format&fit=crop&w=1200&q=80',
  environment: 'https://images.unsplash.com/photo-1542601906990-b4d3fb778b09?auto=format&fit=crop&w=1200&q=80',
  national: 'https://images.unsplash.com/photo-1532375810709-75b1da00537c?auto=format&fit=crop&w=1200&q=80',
  technology: 'https://images.unsplash.com/photo-1485827404703-89b55fcc595e?auto=format&fit=crop&w=1200&q=80',
  yoga: 'https://images.unsplash.com/photo-1545205597-3d9d02c29597?auto=format&fit=crop&w=1200&q=80',
  books: 'https://images.unsplash.com/photo-1497633762265-9d179a990aa6?auto=format&fit=crop&w=1200&q=80',
  youth: 'https://images.unsplash.com/photo-1529156069898-49953e39b3ac?auto=format&fit=crop&w=1200&q=80',
  water: 'https://images.unsplash.com/photo-1519692933481-e162a57d6721?auto=format&fit=crop&w=1200&q=80',
  earth: 'https://images.unsplash.com/photo-1618042164219-62c820f10723?auto=format&fit=crop&w=1200&q=80',
  gandhi: 'https://images.unsplash.com/photo-1582510003544-4d00b7f74220?auto=format&fit=crop&w=1200&q=80',
  children: 'https://images.unsplash.com/photo-1485546246426-74dc88dec4d9?auto=format&fit=crop&w=1200&q=80',
  constitution: 'https://images.unsplash.com/photo-1589829545856-d10d557cf95f?auto=format&fit=crop&w=1200&q=80',
  health: 'https://images.unsplash.com/photo-1505751172876-fa1923c5c528?auto=format&fit=crop&w=1200&q=80',
  peace: 'https://images.unsplash.com/photo-1518837695005-2083093ee35b?auto=format&fit=crop&w=1200&q=80',
  students: 'https://images.unsplash.com/photo-1523240795612-9a054b0db644?auto=format&fit=crop&w=1200&q=80',
  math: 'https://images.unsplash.com/photo-1509228468518-180dd4864904?auto=format&fit=crop&w=1200&q=80',
};

// Comprehensive list of prominent featured dates
const FEATURED_DAYS_LIST: DayEvent[] = [
  {
    id: '0-1',
    dateStr: 'January 1',
    month: 0,
    day: 1,
    title: 'Global Family Day & World Peace Day 🕊️',
    category: 'peace',
    imageUrl: TOPIC_IMAGES.peace,
    imageCaption: 'A peaceful sunrise symbolizing global harmony and fresh beginnings for humanity.',
    significance: 'Promotes peace, unity, and global brotherhood. Celebrates the idea that all inhabitants of Earth are one large family working together for progress.',
    keyFacts: [
      'Originally established by the United Nations to usher in a century of peace.',
      'Encourages student resolutions focused on kindness, empathy, and environmental stewardship.',
      'Observed worldwide with candle lighting and community peace pledges.'
    ],
    quote: 'Peace cannot be kept by force; it can only be achieved by understanding.',
    studentTakeaway: 'Start your new year with a positive habit—help a classmate and smile at everyone you meet today!'
  },
  {
    id: '0-12',
    dateStr: 'January 12',
    month: 0,
    day: 12,
    title: 'National Youth Day ⚡',
    category: 'national',
    imageUrl: TOPIC_IMAGES.youth,
    imageCaption: 'Youth taking leaps of courage and leadership for national building.',
    significance: 'Commemorates Swami Vivekananda\'s birthday, inspiring youth with energy, character building, self-confidence, and patriotism.',
    keyFacts: [
      'Swami Vivekananda delivered his historic Chicago address at the Parliament of Religions in 1893.',
      'National Youth Festival is held annually across Indian schools and universities.',
      'Focuses on moral strength and physical fitness for youth.'
    ],
    quote: 'Arise, awake, and stop not till the goal is reached.',
    studentTakeaway: 'Set an ambitious goal for your term exams today and work toward it with unwavering focus!'
  },
  {
    id: '0-24',
    dateStr: 'January 24',
    month: 0,
    day: 24,
    title: 'International Day of Education 📚',
    category: 'cultural',
    imageUrl: TOPIC_IMAGES.books,
    imageCaption: 'Education opening doors to infinite knowledge and career dreams.',
    significance: 'Proclaimed by the United Nations General Assembly to celebrate the role of education for peace, human empowerment, and economic development.',
    keyFacts: [
      'Education is a fundamental human right recognized worldwide.',
      'Over 250 million children globally gain access to schooling through international literacy programs.',
      'Focuses on modern digital literacy and inclusive learning for all.'
    ],
    quote: 'Education is the passport to the future, for tomorrow belongs to those who prepare for it today.',
    studentTakeaway: 'Teach a friend or younger sibling a fun concept you learned in school today!'
  },
  {
    id: '0-26',
    dateStr: 'January 26',
    month: 0,
    day: 26,
    title: 'Republic Day 🇮🇳',
    category: 'national',
    imageUrl: TOPIC_IMAGES.national,
    imageCaption: 'The Tricolor Flag symbolizing sovereignty, justice, and liberty.',
    significance: 'Honors the date on which the Constitution of India came into effect in 1950, turning India into an independent sovereign republic.',
    keyFacts: [
      'Dr. B.R. Ambedkar was the Chairman of the Drafting Committee of the Indian Constitution.',
      'The grand parade is held at Kartavya Path in New Delhi featuring military strength and state tableaux.',
      'National Bravery Awards are presented to young children for heroic acts.'
    ],
    quote: 'Constitution is not a mere lawyers\' document, it is a vehicle of Life.',
    studentTakeaway: 'Read the Preamble of the Indian Constitution and learn about your fundamental duties as a proud citizen!'
  },
  {
    id: '1-11',
    dateStr: 'February 11',
    month: 1,
    day: 11,
    title: 'International Day of Women & Girls in Science 🔬',
    category: 'science',
    imageUrl: TOPIC_IMAGES.science,
    imageCaption: 'Young women scientists conducting groundbreaking laboratory research.',
    significance: 'Recognizes the critical role women play in science, technology, engineering, and mathematics (STEM) and promotes gender equality in research.',
    keyFacts: [
      'Honors pioneering scientists like Marie Curie, Rosalind Franklin, and Kalpana Chawla.',
      'Celebrates Indian women scientists who spearheaded ISRO\'s Mars Orbiter Mission (Mangalyaan).',
      'Encourages schoolgirls to pursue careers in coding, robotics, and astronomy.'
    ],
    quote: 'Nothing in life is to be feared, it is only to be understood. Now is the time to understand more.',
    studentTakeaway: 'Read the inspiring story of astronaut Kalpana Chawla or Dr. Tessy Thomas (Missile Woman of India) today!'
  },
  {
    id: '1-28',
    dateStr: 'February 28',
    month: 1,
    day: 28,
    title: 'National Science Day 🔬',
    category: 'science',
    imageUrl: TOPIC_IMAGES.science,
    imageCaption: 'Sir C.V. Raman observing light scattering phenomenon (Raman Effect).',
    significance: 'Commemorates Sir C.V. Raman\'s discovery of the \'Raman Effect\' on Feb 28, 1928, for which he won the Nobel Prize in Physics.',
    keyFacts: [
      'Sir C.V. Raman was the first Asian to win a Nobel Prize in any branch of science.',
      'The Raman Effect explains why the sea looks blue and how light scatters through molecules.',
      'Encourages scientific curiosity, innovation, and STEM experiments in schools.'
    ],
    quote: 'The true wealth of a nation is not in its gold, but in its scientific mind.',
    studentTakeaway: 'Perform a safe simple science experiment or ask a curious "Why?" question to your science teacher!'
  },
  {
    id: '2-8',
    dateStr: 'March 8',
    month: 2,
    day: 8,
    title: 'International Women\'s Day 🌸',
    category: 'cultural',
    imageUrl: TOPIC_IMAGES.teachers,
    imageCaption: 'Empowered women shaping education, governance, and science.',
    significance: 'Global day celebrating the social, economic, cultural, and political achievements of women worldwide.',
    keyFacts: [
      'First celebrated in 1911; recognized officially by the United Nations in 1977.',
      'Honors female trailblazers in literature, space, governance, and sports.',
      'Promotes equal opportunities and respect for mothers, teachers, and girl students.'
    ],
    quote: 'There is no limit to what we, as women, can accomplish.',
    studentTakeaway: 'Write a warm thank-you note to your mother, grandmother, or female teacher today!'
  },
  {
    id: '2-14',
    dateStr: 'March 14',
    month: 2,
    day: 14,
    title: 'International Pi Day (3.14) & Math Magic 📐',
    category: 'science',
    imageUrl: TOPIC_IMAGES.math,
    imageCaption: 'The mathematical constant Pi (π = 3.14159...) governing circles and space orbits.',
    significance: 'Celebrates the mathematical constant Pi (3.14), co-inciding with Albert Einstein\'s birthday (born March 14, 1879).',
    keyFacts: [
      'Pi represents the ratio of a circle\'s circumference to its diameter.',
      'Srinivasa Ramanujan devised rapidly convergent infinite series formulas to compute Pi.',
      'NASAs planetary navigators use Pi to calculate interplanetary spacecraft trajectories.'
    ],
    quote: 'Pure mathematics is, in its way, the poetry of logical ideas.',
    studentTakeaway: 'Calculate the circumference of a circular plate or bottle cap at home using π × diameter!'
  },
  {
    id: '2-22',
    dateStr: 'March 22',
    month: 2,
    day: 22,
    title: 'World Water Day 💧',
    category: 'environment',
    imageUrl: TOPIC_IMAGES.water,
    imageCaption: 'Pristine fresh water drops vital for all life on Earth.',
    significance: 'Highlights the vital importance of freshwater and advocates for sustainable management of freshwater resources.',
    keyFacts: [
      '1 in 4 people worldwide lack safe drinking water.',
      'Rainwater harvesting and drip irrigation are essential modern conservation practices.',
      'UN Sustainable Development Goal 6 targets clean water and sanitation for all by 2030.'
    ],
    quote: 'Water is life, and clean water is health.',
    studentTakeaway: 'Check your home tap for leaks and save water while brushing your teeth today!'
  },
  {
    id: '3-7',
    dateStr: 'April 7',
    month: 3,
    day: 7,
    title: 'World Health Day 🍏',
    category: 'health',
    imageUrl: TOPIC_IMAGES.health,
    imageCaption: 'Healthy nutrition, exercise, and mental vitality.',
    significance: 'Marks the founding of the World Health Organization (WHO) in 1948, focusing on global health, nutrition, and mental wellness.',
    keyFacts: [
      'Highlights preventative healthcare, vaccines, and balanced diets.',
      'Emphasizes physical exercise, adequate sleep, and reduced screen time for students.',
      'Theme focuses on "Health for All" and clean air in cities.'
    ],
    quote: 'He who has health has hope, and he who has hope has everything.',
    studentTakeaway: 'Eat a fresh fruit, drink plenty of water, and do 15 minutes of stretching exercise today!'
  },
  {
    id: '3-22',
    dateStr: 'April 22',
    month: 3,
    day: 22,
    title: 'World Earth Day 🌍',
    category: 'environment',
    imageUrl: TOPIC_IMAGES.earth,
    imageCaption: 'The fragile blue marble Earth shining brightly in dark space.',
    significance: 'Global environmental movement encouraging tree planting, renewable energy adoption, and marine ecosystem protection.',
    keyFacts: [
      'First celebrated in 1970; now mobilized over 1 billion people across 193 countries.',
      'Led to key international climate agreements like the Paris Accord.',
      'Schools conduct campus cleanup drives and recycling rallies.'
    ],
    quote: 'Invest in Our Planet.',
    studentTakeaway: 'Turn off unnecessary room lights and fans to conserve electricity today!'
  },
  {
    id: '4-11',
    dateStr: 'May 11',
    month: 4,
    day: 11,
    title: 'National Technology Day 💻',
    category: 'technology',
    imageUrl: TOPIC_IMAGES.technology,
    imageCaption: 'Advanced artificial intelligence, robotics, and aerospace innovation.',
    significance: 'Commemorates Pokhran nuclear tests (Operation Shakti) conducted under Dr. A.P.J. Abdul Kalam in 1998, celebrating Indian technological prowess.',
    keyFacts: [
      'India successfully tested nuclear devices in Pokhran, Rajasthan in 1998.',
      'Hansa-3, India\'s first indigenous light aircraft, was flown on the same day.',
      'Recognizes young innovators, coders, and scientists.'
    ],
    quote: 'Technology is best when it brings people together.',
    studentTakeaway: 'Learn a new coding block or explore how AI models process language today!'
  },
  {
    id: '5-5',
    dateStr: 'June 5',
    month: 5,
    day: 5,
    title: 'World Environment Day 🌿',
    category: 'environment',
    imageUrl: TOPIC_IMAGES.environment,
    imageCaption: 'Lush green forests and planting saplings for a greener future.',
    significance: 'Global flagship day led by UN Environment Programme (UNEP) to protect Mother Earth, plant trees, reduce plastic waste, and combat climate change.',
    keyFacts: [
      'Established by the United Nations in 1972 at the Stockholm Conference.',
      'Over 140 countries participate every year with tree planting drives.',
      'Focuses on biodiversity, clean oceans, and green energy.'
    ],
    quote: 'The Earth does not belong to us; we belong to the Earth.',
    studentTakeaway: 'Plant a sapling in your home garden or school campus, and pledge to reduce single-use plastic bottles!'
  },
  {
    id: '5-19',
    dateStr: 'June 19',
    month: 5,
    day: 19,
    title: 'National Reading Day 📚',
    category: 'literature',
    imageUrl: TOPIC_IMAGES.books,
    imageCaption: 'Immersing in books to expand imagination and vocabulary.',
    significance: 'Honors P.N. Panicker, the father of the library and literacy movement in Kerala, promoting the joy of reading books among young students.',
    keyFacts: [
      'Initiated in 1996 to encourage reading habits in schools.',
      'Slogan: "Read and Grow" (Vayichu Valaruka).',
      'Celebrates school libraries and storytellers.'
    ],
    quote: 'A room without books is like a body without a soul.',
    studentTakeaway: 'Spend 20 minutes reading a non-textbook storybook or biography today!'
  },
  {
    id: '5-21',
    dateStr: 'June 21',
    month: 5,
    day: 21,
    title: 'International Day of Yoga 🧘',
    category: 'health',
    imageUrl: TOPIC_IMAGES.yoga,
    imageCaption: 'Yoga asanas and pranayama breathwork under a serene sky.',
    significance: 'Promotes ancient Indian practice of Yoga for physical flexibility, mental tranquility, posture health, and stress relief for students worldwide.',
    keyFacts: [
      'June 21 is the Summer Solstice, the longest day of the year in the Northern Hemisphere.',
      '175 UN member states co-sponsored India\'s resolution in 2014.',
      'Pranayama breathing techniques boost memory and exam concentration.'
    ],
    quote: 'Yoga is the journey of the self, through the self, to the self.',
    studentTakeaway: 'Do 5 rounds of Surya Namaskar or deep box breathing before starting your study session!'
  },
  {
    id: '6-1',
    dateStr: 'July 1',
    month: 6,
    day: 1,
    title: 'National Doctors\' Day 🩺',
    category: 'health',
    imageUrl: TOPIC_IMAGES.health,
    imageCaption: 'Healthcare heroes dedicated to saving lives and healing communities.',
    significance: 'Honors legendary physician and 2nd Chief Minister of West Bengal, Dr. Bidhan Chandra Roy, acknowledging the selfless service of medical professionals.',
    keyFacts: [
      'Dr. B.C. Roy was awarded Bharat Ratna for his contributions to Indian healthcare.',
      'Celebrates doctors, nurses, and medical researchers.',
      'Highlights health awareness and medical science breakthroughs.'
    ],
    quote: 'The art of healing comes from nature, not from the physician. Therefore the physician must start from nature.',
    studentTakeaway: 'Learn about basic first-aid hygiene and thank healthcare workers in your community!'
  },
  {
    id: '6-20',
    dateStr: 'July 20',
    month: 6,
    day: 20,
    title: 'International Moon Day & Space Exploration Day 🚀',
    category: 'technology',
    imageUrl: TOPIC_IMAGES.astronomy,
    imageCaption: 'Neil Armstrong and Buzz Aldrin landing on the Moon in Apollo 11 (1969).',
    significance: 'Commemorates humanity\'s first moon landing on July 20, 1969, and celebrates ISRO\'s historic Chandrayaan moon landing successes.',
    keyFacts: [
      'Apollo 11 astronaut Neil Armstrong stepped onto the moon saying "That\'s one small step for man, one giant leap for mankind."',
      'India\'s Chandrayaan-3 successfully landed near the Lunar South Pole in August 2023.',
      'Inspires space science, astronomy, and astrophysics among school students.'
    ],
    quote: 'Mystery creates wonder and wonder is the basis of man\'s desire to understand.',
    studentTakeaway: 'Look at the night sky or watch a documentary on Chandrayaan-3 today!'
  },
  {
    id: '6-30',
    dateStr: 'July 30',
    month: 6,
    day: 30,
    title: 'International Day of Friendship 🤝',
    category: 'cultural',
    imageUrl: TOPIC_IMAGES.students,
    imageCaption: 'Classmates supporting each other with trust and joyful camaraderie.',
    significance: 'Proclaimed by the UN to foster friendship between peoples, cultures, and young students to inspire peace and build bridges between communities.',
    keyFacts: [
      'Friendship and peer support improve mental wellbeing and academic motivation.',
      'Encourages teamwork in school group projects and sports.',
      'Celebrates empathy, active listening, and standing up against bullying.'
    ],
    quote: 'A real friend is one who walks in when the rest of the world walks out.',
    studentTakeaway: 'Reach out to a friend, share your notes, and compliment them on their strengths today!'
  },
  {
    id: '7-15',
    dateStr: 'August 15',
    month: 7,
    day: 15,
    title: 'Independence Day 🇮🇳',
    category: 'national',
    imageUrl: TOPIC_IMAGES.national,
    imageCaption: 'Patriotic flag hoisting celebrating freedom and national unity.',
    significance: 'Marks India\'s independence from British colonial rule in 1947 following freedom struggle sacrifices led by Mahatma Gandhi and freedom fighters.',
    keyFacts: [
      'Prime Minister hoists the Tricolor Flag at the historic Red Fort in Delhi.',
      'Jawaharlal Nehru delivered his famous "Tryst with Destiny" speech on the eve of independence.',
      'Celebrated with flag hoisting ceremonies and patriotic songs in all schools.'
    ],
    quote: 'At the stroke of the midnight hour, when the world sleeps, India will awake to life and freedom.',
    studentTakeaway: 'Participate in your school flag hoisting ceremony and pledge to serve your country through hard work!'
  },
  {
    id: '7-29',
    dateStr: 'August 29',
    month: 7,
    day: 29,
    title: 'National Sports Day 🏆',
    category: 'sports',
    imageUrl: TOPIC_IMAGES.sports,
    imageCaption: 'Hockey legend Major Dhyan Chand dribbling to Olympic victory.',
    significance: 'Celebrated in honor of Hockey Wizard Major Dhyan Chand\'s birthday. It highlights physical fitness, teamwork, sportsmanship, and healthy living among school students.',
    keyFacts: [
      'Major Dhyan Chand scored over 400 international goals in his hockey career.',
      'India won three Olympic gold medals in hockey under his magical play (1928, 1932, 1936).',
      'National Sports Awards (Khel Ratna & Arjuna Awards) are presented by the President on this day.'
    ],
    quote: 'Target the goal with determination, discipline, and unity.',
    studentTakeaway: 'Participate in school sports today! Play for 30 minutes to keep your mind sharp and body energetic.'
  },
  {
    id: '8-5',
    dateStr: 'September 5',
    month: 8,
    day: 5,
    title: 'Teachers\' Day 💐',
    category: 'cultural',
    imageUrl: TOPIC_IMAGES.teachers,
    imageCaption: 'Students expressing gratitude to visionary teachers and mentors.',
    significance: 'Honors Dr. Sarvepalli Radhakrishnan, a legendary philosopher, scholar, and 2nd President of India who believed teachers shape the future of a nation.',
    keyFacts: [
      'When students wanted to celebrate his birthday, Dr. Radhakrishnan requested it be observed as Teachers\' Day.',
      'Senior school students dress up as teachers and conduct classes for junior students as a fun tradition.',
      'Celebrates the sacred Guru-Shishya parampara.'
    ],
    quote: 'Teachers should be the best minds in the country.',
    studentTakeaway: 'Express gratitude to your teachers with a handmade card, a smile, or a warm thank-you message today!'
  },
  {
    id: '8-15',
    dateStr: 'September 15',
    month: 8,
    day: 15,
    title: 'National Engineers\' Day ⚙️',
    category: 'technology',
    imageUrl: TOPIC_IMAGES.technology,
    imageCaption: 'Engineers designing monumental dams, bridges, and smart cities.',
    significance: 'Tribute to Sir M. Visvesvaraya, a visionary civil engineer who built the Krishna Raja Sagara dam and revolutionized Indian infrastructure.',
    keyFacts: [
      'Sir M. Visvesvaraya was awarded the Bharat Ratna in 1955.',
      'Invented automatic floodgates for reservoirs and flood protection systems.',
      'Celebrates innovation in civil, computer, electrical, and mechanical engineering.'
    ],
    quote: 'Remember, your work may be only to sweep a railway crossing, but it is your duty to keep it so clean that no train can be derailed.',
    studentTakeaway: 'Build a small paper bridge or cardboard structure at home and test its weight-bearing design!'
  },
  {
    id: '8-16',
    dateStr: 'September 16',
    month: 8,
    day: 16,
    title: 'World Ozone Layer Preservation Day ☀️',
    category: 'environment',
    imageUrl: TOPIC_IMAGES.earth,
    imageCaption: 'Earth\'s protective stratospheric ozone layer shielding life from UV radiation.',
    significance: 'Commemorates the signing of the Montreal Protocol in 1987, successfully banning CFC chemicals to heal Earth\'s protective ozone shield.',
    keyFacts: [
      'The Montreal Protocol is considered the single most successful global environmental treaty.',
      'The ozone layer absorbs 97-99% of harmful ultraviolet solar radiation.',
      'Scientific reports confirm the ozone layer is actively healing and recovering.'
    ],
    quote: 'Ozone: All that stands between you and UV rays.',
    studentTakeaway: 'Choose eco-friendly appliances and raise awareness about protecting atmospheric health!'
  },
  {
    id: '9-2',
    dateStr: 'October 2',
    month: 9,
    day: 2,
    title: 'Gandhi Jayanti & International Non-Violence Day 🕊️',
    category: 'national',
    imageUrl: TOPIC_IMAGES.gandhi,
    imageCaption: 'Mahatma Gandhi leading the peaceful Salt March (Dandi March).',
    significance: 'Honors Mahatma Gandhi, Father of the Nation, pioneer of Satyagraha (truth) and Ahimsa (non-violence).',
    keyFacts: [
      'Declared International Day of Non-Violence by the United Nations in 2007.',
      'Swachh Bharat Abhiyan (Clean India Mission) was launched on this day in 2014.',
      'Schools organize campus cleanliness drives (Shramdaan).'
    ],
    quote: 'Be the change that you wish to see in the world.',
    studentTakeaway: 'Clean up your desk, room, and classroom space today in honor of Swachh Bharat!'
  },
  {
    id: '9-15',
    dateStr: 'October 15',
    month: 9,
    day: 15,
    title: 'World Students\' Day (Dr. A.P.J. Abdul Kalam) 🚀',
    category: 'national',
    imageUrl: TOPIC_IMAGES.students,
    imageCaption: 'Dr. Kalam inspiring young school students to dream big and launch rockets.',
    significance: 'Honors the birthday of Dr. A.P.J. Abdul Kalam, the beloved \'Missile Man of India\' and 11th President, who loved teaching and inspiring young minds.',
    keyFacts: [
      'Dr. Kalam always referred to himself as a teacher first and scientist second.',
      'He authored inspiring books like Wings of Fire and Ignited Minds.',
      'Declared World Students\' Day by the UN in 2010 to celebrate student dreams.'
    ],
    quote: 'Dream, dream, dream. Dreams transform into thoughts and thoughts result in action.',
    studentTakeaway: 'Never stop asking questions. Read 15 pages of a good book today and dream big!'
  },
  {
    id: '10-11',
    dateStr: 'November 11',
    month: 10,
    day: 11,
    title: 'National Education Day 🏫',
    category: 'cultural',
    imageUrl: TOPIC_IMAGES.books,
    imageCaption: 'Shaping young minds through universal education and character.',
    significance: 'Honors Maulana Abul Kalam Azad, independent India\'s first Minister of Education who established IITs, UGC, and Sahitya Akademi.',
    keyFacts: [
      'Maulana Azad strongly advocated for free primary education for all children.',
      'Established the Indian Institutes of Technology (IIT Kharagpur in 1951).',
      'Highlights the power of schools in nation building.'
    ],
    quote: 'Education imparted by heart can bring revolution in the society.',
    studentTakeaway: 'Value your schooling and dedicate 1 extra hour to your weakest subject today!'
  },
  {
    id: '10-14',
    dateStr: 'November 14',
    month: 10,
    day: 14,
    title: 'Children\'s Day (Bal Diwas) 🎈',
    category: 'cultural',
    imageUrl: TOPIC_IMAGES.children,
    imageCaption: 'Joyful celebrations, games, and cultural performances for children.',
    significance: 'Celebrates Pandit Jawaharlal Nehru\'s birthday ("Chacha Nehru"), who advocated for children\'s education, rights, and happiness.',
    keyFacts: [
      'Chacha Nehru loved children and called them the true wealth of the nation.',
      'Teachers perform cultural dances, skits, and songs for students on this day.',
      'Sweets, games, and sports events are organized in schools across India.'
    ],
    quote: 'The children of today will make the India of tomorrow.',
    studentTakeaway: 'Enjoy the fun activities arranged by your teachers and share sweets with your classmates!'
  },
  {
    id: '10-26',
    dateStr: 'November 26',
    month: 10,
    day: 26,
    title: 'Constitution Day (Samvidhan Divas) 📜',
    category: 'national',
    imageUrl: TOPIC_IMAGES.constitution,
    imageCaption: 'The sacred handwritten Constitution of India.',
    significance: 'Marks the adoption of the Constitution of India by the Constituent Assembly on November 26, 1949.',
    keyFacts: [
      'It took 2 years, 11 months, and 18 days to draft the Indian Constitution.',
      'The original handwritten Constitution was beautifully illustrated by Nandalal Bose.',
      'Reaffirms citizen values: Justice, Liberty, Equality, and Fraternity.'
    ],
    quote: 'Cultivation of mind should be the ultimate aim of human existence.',
    studentTakeaway: 'Memorize the 11 Fundamental Duties of Indian citizens today!'
  },
  {
    id: '11-10',
    dateStr: 'December 10',
    month: 11,
    day: 10,
    title: 'Human Rights Day ⚖️',
    category: 'peace',
    imageUrl: TOPIC_IMAGES.peace,
    imageCaption: 'Equality, dignity, and justice for every human being.',
    significance: 'Commemorates the adoption of the Universal Declaration of Human Rights (UDHR) by the UN General Assembly in 1948.',
    keyFacts: [
      'The UDHR is translated into over 500 languages—the most translated document in the world.',
      'Guarantees freedom of speech, belief, education, and equal opportunity.',
      'Encourages students to stand against discrimination and injustice.'
    ],
    quote: 'Where, after all, do universal human rights begin? In small places, close to home.',
    studentTakeaway: 'Treat every classmate with dignity, respect individual differences, and speak out against bullying!'
  },
  {
    id: '11-22',
    dateStr: 'December 22',
    month: 11,
    day: 22,
    title: 'National Mathematics Day (Srinivasa Ramanujan) 📐',
    category: 'science',
    imageUrl: TOPIC_IMAGES.math,
    imageCaption: 'Mathematical genius Srinivasa Ramanujan\'s formulas and number theory.',
    significance: 'Marks the birthday of legendary mathematical genius Srinivasa Ramanujan, who made pioneering contributions to number theory, infinite series, and continued fractions.',
    keyFacts: [
      'Ramanujan discovered thousands of mathematical formulas with almost no formal training.',
      'The Hardy-Ramanujan number is 1729—the smallest number expressible as the sum of two cubes in two different ways.',
      'Celebrated across Indian schools with math magic shows and trick competitions.'
    ],
    quote: 'An equation for me has no meaning unless it expresses a thought of God.',
    studentTakeaway: 'Solve a fun math puzzle or Sudoku board today and see math as art!'
  }
];

// Helper to look up or dynamically generate a rich event for ANY date (365 days covered)
function getEventForDate(month: number, day: number, year: number): DayEvent {
  const monthName = MONTH_NAMES[month];
  const key = `${month}-${day}`;
  const found = FEATURED_DAYS_LIST.find((ev) => ev.month === month && ev.day === day);
  if (found) return found;

  // Dynamic Day Generation based on date formulas & themes
  const daySum = (month + 1) * 31 + day;
  const categories: DayEvent['category'][] = ['science', 'sports', 'cultural', 'environment', 'national', 'technology', 'health', 'peace', 'literature'];
  const category = categories[daySum % categories.length];

  const images = [
    TOPIC_IMAGES.astronomy,
    TOPIC_IMAGES.books,
    TOPIC_IMAGES.earth,
    TOPIC_IMAGES.science,
    TOPIC_IMAGES.students,
    TOPIC_IMAGES.technology,
    TOPIC_IMAGES.youth,
    TOPIC_IMAGES.peace,
    TOPIC_IMAGES.health
  ];
  const imageUrl = images[daySum % images.length];

  return {
    id: `dyn_${month}_${day}`,
    dateStr: `${monthName} ${day}`,
    month,
    day,
    title: `Day of Curiosity, Discovery & Learning (${monthName} ${day}) ✨`,
    category,
    imageUrl,
    imageCaption: `Celebrating global knowledge, student excellence, and history on ${monthName} ${day}.`,
    significance: `Every calendar date carries rich historical milestones, scientific discoveries, and cultural heritage. On ${monthName} ${day}, students worldwide celebrate curiosity, academic excellence, and character building.`,
    keyFacts: [
      `Historical records highlight key scientific, literary, and national accomplishments on ${monthName} ${day}.`,
      `In schools worldwide, ${monthName} ${day} is dedicated to interactive learning and student speeches.`,
      `A great date to start a new personal study goal, practice mindfulness, or review exam topics.`
    ],
    quote: `Small daily improvements over time lead to stunning long-term academic results. Make ${monthName} ${day} count!`,
    studentTakeaway: `Write down 3 new facts you learned today, review your timetable, and spend 15 minutes reading an inspiring biography!`
  };
}

export const DayImportanceView: React.FC<DayImportanceViewProps> = ({ user, selectedGrade }) => {
  const today = useMemo(() => new Date(), []);

  // Calendar State
  const [currentYear, setCurrentYear] = useState<number>(today.getFullYear());
  const [currentMonth, setCurrentMonth] = useState<number>(today.getMonth());
  const [selectedDayNumber, setSelectedDayNumber] = useState<number>(today.getDate());
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [categoryFilter, setCategoryFilter] = useState<string>('all');

  // AI Query State
  const [aiQuery, setAiQuery] = useState('');
  const [aiResult, setAiResult] = useState<string | null>(null);
  const [isAiLoading, setIsAiLoading] = useState(false);

  // Custom User Events State
  const [userEvents, setUserEvents] = useState<{ id: string; dateStr: string; title: string }[]>([]);
  const [customTitle, setCustomTitle] = useState('');
  const [customDate, setCustomDate] = useState('');

  // Active Selected Event for the Spotlight Banner
  const activeEvent = useMemo(() => {
    return getEventForDate(currentMonth, selectedDayNumber, currentYear);
  }, [currentMonth, selectedDayNumber, currentYear]);

  // Calendar Grid Cells Computation (Standard Normal Calendar Grid)
  const calendarGrid = useMemo(() => {
    const firstDayOfWeek = new Date(currentYear, currentMonth, 1).getDay(); // 0 = Sun
    const totalDaysInMonth = new Date(currentYear, currentMonth + 1, 0).getDate(); // 28-31
    const totalDaysInPrevMonth = new Date(currentYear, currentMonth, 0).getDate();

    const cells: { day: number; month: number; year: number; isCurrentMonth: boolean; hasSpecialEvent: boolean }[] = [];

    // Prev Month Trailing Days
    for (let i = firstDayOfWeek - 1; i >= 0; i--) {
      const d = totalDaysInPrevMonth - i;
      const m = currentMonth === 0 ? 11 : currentMonth - 1;
      const hasSpecial = FEATURED_DAYS_LIST.some((ev) => ev.month === m && ev.day === d);
      cells.push({ day: d, month: m, year: currentMonth === 0 ? currentYear - 1 : currentYear, isCurrentMonth: false, hasSpecialEvent: hasSpecial });
    }

    // Current Month Days
    for (let d = 1; d <= totalDaysInMonth; d++) {
      const hasSpecial = FEATURED_DAYS_LIST.some((ev) => ev.month === currentMonth && ev.day === d);
      cells.push({ day: d, month: currentMonth, year: currentYear, isCurrentMonth: true, hasSpecialEvent: hasSpecial });
    }

    // Next Month Leading Days to complete 35 or 42 grid cells
    const totalGridCells = cells.length > 35 ? 42 : 35;
    const remaining = totalGridCells - cells.length;
    for (let t = 1; t <= remaining; t++) {
      const m = currentMonth === 11 ? 0 : currentMonth + 1;
      const hasSpecial = FEATURED_DAYS_LIST.some((ev) => ev.month === m && ev.day === t);
      cells.push({ day: t, month: m, year: currentMonth === 11 ? currentYear + 1 : currentYear, isCurrentMonth: false, hasSpecialEvent: hasSpecial });
    }

    return cells;
  }, [currentYear, currentMonth]);

  // Search Results Filter
  const searchResults = useMemo(() => {
    if (!searchQuery.trim()) return [];
    const q = searchQuery.toLowerCase();
    return FEATURED_DAYS_LIST.filter(
      (ev) =>
        ev.title.toLowerCase().includes(q) ||
        ev.significance.toLowerCase().includes(q) ||
        ev.dateStr.toLowerCase().includes(q) ||
        ev.category.toLowerCase().includes(q)
    );
  }, [searchQuery]);

  // Calendar Navigation Handlers
  const handlePrevMonth = () => {
    if (currentMonth === 0) {
      setCurrentMonth(11);
      setCurrentYear((prev) => prev - 1);
    } else {
      setCurrentMonth((prev) => prev - 1);
    }
    setSelectedDayNumber(1);
  };

  const handleNextMonth = () => {
    if (currentMonth === 11) {
      setCurrentMonth(0);
      setCurrentYear((prev) => prev + 1);
    } else {
      setCurrentMonth((prev) => prev + 1);
    }
    setSelectedDayNumber(1);
  };

  const handleJumpToToday = () => {
    setCurrentYear(today.getFullYear());
    setCurrentMonth(today.getMonth());
    setSelectedDayNumber(today.getDate());
  };

  // AI Query Handler
  const handleAskAiAboutDay = async (queryOverride?: string) => {
    const q = (queryOverride || aiQuery || activeEvent.title).trim();
    if (!q) return;

    setIsAiLoading(true);
    setAiResult(null);

    try {
      const response = await fetch('/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          message: `Provide a detailed, inspiring breakdown of the Importance of this Day/Event for school students in ${selectedGrade}: "${q}" (Date: ${activeEvent.dateStr}). 
Include:
1. 🌟 **Historical Origin & Deep Significance**
2. 🏆 **Key Historic Achievements & Fun Facts**
3. 💬 **Inspirational Quote & Wisdom**
4. 🎒 **Student Action Plan / Assembly Speech Idea**`,
          studentClass: selectedGrade,
          subject: 'Day Importance AI',
        }),
      });

      if (!response.ok) {
        throw new Error(`AI service responded with HTTP ${response.status}`);
      }

      const data = await response.json();
      if (data.error) {
        throw new Error(data.error);
      }
      setAiResult(data.reply || data.text || 'Day importance overview generated successfully!');
    } catch (err: any) {
      console.error('Day Importance AI Error:', err);
      setAiResult('⚠️ AI service temporarily unavailable for this event. Please check your connection or try again in a few moments.');
    } finally {
      setIsAiLoading(false);
    }
  };

  const handleAddUserEvent = () => {
    if (!customTitle.trim() || !customDate.trim()) return;
    setUserEvents((prev) => [
      { id: `ue_${Date.now()}`, dateStr: customDate.trim(), title: customTitle.trim() },
      ...prev,
    ]);
    setCustomTitle('');
    setCustomDate('');
  };

  const styleMeta = CATEGORY_STYLES[activeEvent.category] || CATEGORY_STYLES.cultural;

  return (
    <div className="max-w-6xl mx-auto px-4 py-4 space-y-6">
      {/* TOP HEADER BANNER */}
      <div className="p-6 rounded-3xl bg-gradient-to-r from-amber-950/90 via-purple-950/90 to-indigo-950/90 border border-amber-500/40 shadow-2xl text-white relative overflow-hidden">
        <div className="absolute top-0 right-0 w-96 h-96 bg-amber-500/10 rounded-full blur-3xl pointer-events-none" />
        <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4 relative z-10">
          <div className="flex items-center space-x-4">
            <div className="w-14 h-14 rounded-2xl bg-gradient-to-tr from-amber-500 via-pink-500 to-purple-600 flex items-center justify-center shadow-lg text-white shrink-0">
              <Calendar size={30} className="animate-bounce" />
            </div>
            <div>
              <div className="flex items-center space-x-2">
                <span className="text-[11px] font-extrabold uppercase tracking-wider text-amber-300 bg-amber-900/70 px-2.5 py-0.5 rounded-full border border-amber-500/40">
                  Interactive Calendar & Date Importance
                </span>
                <span className="text-[11px] font-extrabold uppercase tracking-wider text-purple-300 bg-purple-900/70 px-2.5 py-0.5 rounded-full border border-purple-500/40">
                  {selectedGrade}
                </span>
              </div>
              <h2 className="text-2xl sm:text-3xl font-black text-white mt-1">
                Calendar & Daily Importance Hub
              </h2>
              <p className="text-xs sm:text-sm text-amber-200/90 mt-0.5 max-w-2xl">
                Explore every date on the calendar, discover historical significance, view photo stories, and learn student takeaways!
              </p>
            </div>
          </div>

          <button
            onClick={handleJumpToToday}
            className="bg-gradient-to-r from-amber-500 to-purple-600 hover:from-amber-400 hover:to-purple-500 text-white font-black text-xs px-4 py-2.5 rounded-xl shadow-lg border border-amber-300/40 transition flex items-center space-x-2 shrink-0"
          >
            <Clock size={16} />
            <span>Jump to Today ({MONTH_NAMES[today.getMonth()].slice(0, 3)} {today.getDate()})</span>
          </button>
        </div>
      </div>

      {/* FEATURED DAY SPOTLIGHT & SUPPORTING PHOTO CARD */}
      <div className="bg-[#0f1731] border border-amber-500/40 rounded-3xl p-6 shadow-2xl space-y-6 relative overflow-hidden">
        <div className="flex items-center justify-between border-b border-purple-900/60 pb-3 flex-wrap gap-2">
          <div className="flex items-center space-x-2">
            <Flame size={20} className="text-amber-400 animate-pulse" />
            <h3 className="text-sm font-extrabold uppercase tracking-wider text-amber-300">
              SPECIALITY OF {activeEvent.dateStr.toUpperCase()}
            </h3>
          </div>
          <span className={`text-xs font-extrabold uppercase tracking-wider px-3 py-1 rounded-full border ${styleMeta.bg} ${styleMeta.text} ${styleMeta.border}`}>
            {styleMeta.label}
          </span>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* Supporting Photo Section */}
          <div className="lg:col-span-5 relative group space-y-2">
            <div className="relative overflow-hidden rounded-2xl border-2 border-amber-500/50 shadow-2xl bg-black/40">
              <img
                src={activeEvent.imageUrl}
                alt={activeEvent.title}
                className="w-full h-64 sm:h-80 object-cover group-hover:scale-105 transition duration-500"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/30 to-transparent pointer-events-none" />
              <div className="absolute bottom-3 left-3 right-3 text-white space-y-1">
                <div className="flex items-center justify-between">
                  <span className="text-[10px] font-black uppercase text-amber-300 bg-amber-950/90 px-2.5 py-0.5 rounded-md border border-amber-500/40">
                    {activeEvent.dateStr}
                  </span>
                  <span className="text-[10px] font-bold text-purple-200 bg-purple-950/90 px-2 py-0.5 rounded border border-purple-500/30 flex items-center space-x-1">
                    <ImageIcon size={12} />
                    <span>Photo Story</span>
                  </span>
                </div>
                <h4 className="text-sm font-black line-clamp-1">{activeEvent.title}</h4>
                <p className="text-[11px] text-amber-200/90 line-clamp-2 italic">"{activeEvent.imageCaption}"</p>
              </div>
            </div>
          </div>

          {/* Detailed Significance, Facts & Takeaway */}
          <div className="lg:col-span-7 space-y-4">
            <div>
              <h3 className="text-2xl font-black text-white">{activeEvent.title}</h3>
              <p className="text-xs sm:text-sm text-purple-100/90 leading-relaxed mt-2 bg-[#091025] p-4 rounded-2xl border border-purple-800/50 shadow-inner">
                {activeEvent.significance}
              </p>
            </div>

            {/* Key Facts */}
            <div className="space-y-2">
              <span className="text-xs font-extrabold text-amber-300 flex items-center space-x-1">
                <Trophy size={14} className="text-amber-400" />
                <span>Key Historic Facts & Achievements:</span>
              </span>
              <ul className="space-y-1.5 text-xs text-purple-200">
                {activeEvent.keyFacts.map((fact, idx) => (
                  <li key={idx} className="flex items-start space-x-2 bg-purple-950/50 p-2.5 rounded-xl border border-purple-900/40">
                    <span className="text-amber-400 font-bold shrink-0">•</span>
                    <span>{fact}</span>
                  </li>
                ))}
              </ul>
            </div>

            {/* Quote & Student Takeaway */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
              <div className="p-3.5 bg-gradient-to-br from-purple-950/90 to-indigo-950/90 rounded-2xl border border-purple-700/50 space-y-1">
                <span className="text-[10px] font-bold uppercase text-pink-300 block">💬 Inspirational Quote</span>
                <p className="text-xs text-white italic">"{activeEvent.quote}"</p>
              </div>

              <div className="p-3.5 bg-gradient-to-br from-emerald-950/90 to-teal-950/90 rounded-2xl border border-emerald-700/50 space-y-1">
                <span className="text-[10px] font-bold uppercase text-emerald-300 block">🎒 Student Daily Action</span>
                <p className="text-xs text-emerald-100">{activeEvent.studentTakeaway}</p>
              </div>
            </div>

            {/* Trigger AI Speech Idea */}
            <button
              onClick={() => handleAskAiAboutDay(activeEvent.title)}
              disabled={isAiLoading}
              className="w-full bg-gradient-to-r from-amber-500 via-pink-600 to-purple-600 hover:from-amber-400 hover:to-purple-500 text-white font-bold text-xs py-2.5 px-4 rounded-xl shadow-lg transition flex items-center justify-center space-x-2"
            >
              <Zap size={15} />
              <span>Generate School Assembly Speech Idea for {activeEvent.dateStr}</span>
            </button>
          </div>
        </div>
      </div>

      {/* NORMAL CALENDAR APP INTERFACE */}
      <div className="bg-[#0f1731] border border-purple-500/40 rounded-3xl p-6 shadow-2xl space-y-6">
        {/* Calendar Header Control Bar */}
        <div className="flex flex-col sm:flex-row items-center justify-between gap-4 border-b border-purple-900/60 pb-4">
          <div className="flex items-center space-x-3">
            <div className="w-10 h-10 rounded-xl bg-amber-500/20 border border-amber-400/40 flex items-center justify-center text-amber-300">
              <Calendar size={22} />
            </div>
            <div>
              <h3 className="text-lg font-black text-white">
                {MONTH_NAMES[currentMonth]} {currentYear}
              </h3>
              <p className="text-xs text-purple-300">
                Click any date cell to view its photo story & historical importance!
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2 flex-wrap">
            {/* Search Input */}
            <div className="relative">
              <Search size={14} className="absolute left-3 top-2.5 text-purple-400" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search date or topic..."
                className="bg-[#091025] border border-purple-700/50 rounded-xl pl-8 pr-3 py-1.5 text-xs text-white placeholder-purple-400/60 focus:outline-none focus:border-amber-400 w-40 sm:w-48"
              />
            </div>

            {/* Month Selector Dropdown */}
            <select
              value={currentMonth}
              onChange={(e) => {
                setCurrentMonth(Number(e.target.value));
                setSelectedDayNumber(1);
              }}
              className="bg-[#091025] border border-purple-700/50 rounded-xl px-3 py-1.5 text-xs text-purple-200 focus:outline-none focus:border-amber-400"
            >
              {MONTH_NAMES.map((m, idx) => (
                <option key={idx} value={idx}>
                  {m}
                </option>
              ))}
            </select>

            {/* Year Selector Dropdown */}
            <select
              value={currentYear}
              onChange={(e) => setCurrentYear(Number(e.target.value))}
              className="bg-[#091025] border border-purple-700/50 rounded-xl px-3 py-1.5 text-xs text-purple-200 focus:outline-none focus:border-amber-400"
            >
              {[2025, 2026, 2027].map((y) => (
                <option key={y} value={y}>
                  {y}
                </option>
              ))}
            </select>

            {/* Navigation Arrows */}
            <div className="flex items-center space-x-1">
              <button
                onClick={handlePrevMonth}
                className="p-1.5 bg-purple-900/60 hover:bg-purple-700 text-white rounded-lg border border-purple-500/30 transition"
                title="Previous Month"
              >
                <ChevronLeft size={18} />
              </button>
              <button
                onClick={handleNextMonth}
                className="p-1.5 bg-purple-900/60 hover:bg-purple-700 text-white rounded-lg border border-purple-500/30 transition"
                title="Next Month"
              >
                <ChevronRight size={18} />
              </button>
            </div>
          </div>
        </div>

        {/* Search Results Dropdown / Panel if query exists */}
        {searchResults.length > 0 && (
          <div className="bg-[#091025] border border-amber-500/40 rounded-2xl p-4 space-y-2">
            <span className="text-xs font-bold text-amber-300 uppercase tracking-wider block">
              Search Results ({searchResults.length} events found):
            </span>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2 max-h-48 overflow-y-auto pr-1">
              {searchResults.map((ev) => (
                <button
                  key={ev.id}
                  onClick={() => {
                    setCurrentMonth(ev.month);
                    setSelectedDayNumber(ev.day);
                    setSearchQuery('');
                  }}
                  className="p-2.5 bg-purple-950/60 hover:bg-purple-900/90 rounded-xl border border-purple-800/40 text-left transition flex items-center space-x-3"
                >
                  <img src={ev.imageUrl} alt={ev.title} className="w-10 h-10 rounded-lg object-cover shrink-0" />
                  <div className="overflow-hidden">
                    <span className="text-[10px] font-bold text-amber-400 block">{ev.dateStr}</span>
                    <span className="text-xs font-bold text-white truncate block">{ev.title}</span>
                  </div>
                </button>
              ))}
            </div>
          </div>
        )}

        {/* Standard Calendar Grid Table */}
        <div className="space-y-2">
          {/* Weekday Names Header */}
          <div className="grid grid-cols-7 gap-1 sm:gap-2 text-center text-xs font-black text-amber-300 uppercase tracking-wider py-2 bg-[#091025] rounded-xl border border-purple-900/40">
            {WEEKDAY_NAMES.map((wd, i) => (
              <div key={i} className={i === 0 || i === 6 ? 'text-pink-400' : 'text-amber-300'}>
                {wd}
              </div>
            ))}
          </div>

          {/* Calendar Day Cells Grid */}
          <div className="grid grid-cols-7 gap-1.5 sm:gap-2">
            {calendarGrid.map((cell, idx) => {
              const isToday =
                cell.isCurrentMonth &&
                cell.day === today.getDate() &&
                cell.month === today.getMonth() &&
                currentYear === today.getFullYear();

              const isSelected =
                cell.isCurrentMonth &&
                cell.day === selectedDayNumber &&
                cell.month === currentMonth;

              return (
                <button
                  key={idx}
                  onClick={() => {
                    if (!cell.isCurrentMonth) {
                      setCurrentMonth(cell.month);
                      setCurrentYear(cell.year);
                    }
                    setSelectedDayNumber(cell.day);
                  }}
                  className={`relative p-2 sm:p-3 rounded-2xl border transition text-left flex flex-col justify-between h-16 sm:h-20 ${
                    isSelected
                      ? 'bg-gradient-to-br from-amber-500 via-pink-600 to-purple-700 text-white border-amber-300 ring-2 ring-amber-400 shadow-xl scale-105 z-10'
                      : isToday
                      ? 'bg-purple-900/80 border-amber-400 text-amber-300 shadow'
                      : cell.isCurrentMonth
                      ? 'bg-[#091025] border-purple-800/40 hover:border-purple-500 text-purple-100 hover:bg-purple-900/40'
                      : 'bg-[#060a17]/50 border-purple-950 text-purple-500/50'
                  }`}
                >
                  <div className="flex items-center justify-between w-full">
                    <span
                      className={`text-xs sm:text-sm font-black ${
                        isSelected ? 'text-white' : isToday ? 'text-amber-300' : cell.isCurrentMonth ? 'text-white' : 'text-purple-500/50'
                      }`}
                    >
                      {cell.day}
                    </span>

                    {isToday && (
                      <span className="text-[9px] font-extrabold uppercase bg-amber-400 text-black px-1.5 py-0.2 rounded-full">
                        TODAY
                      </span>
                    )}
                  </div>

                  {/* Indicator Dot for Special Events */}
                  {cell.hasSpecialEvent && cell.isCurrentMonth && (
                    <div className="flex items-center space-x-1 mt-1">
                      <span className={`w-2 h-2 rounded-full ${isSelected ? 'bg-white' : 'bg-amber-400'} animate-pulse`} />
                      <span className={`text-[9px] font-bold truncate hidden sm:inline ${isSelected ? 'text-white' : 'text-amber-300/90'}`}>
                        Special
                      </span>
                    </div>
                  )}
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {/* AI QUERY BOX: ASK ABOUT ANY DAY OR DATE */}
      <div className="bg-[#0f1731] border border-amber-500/40 rounded-3xl p-6 shadow-2xl space-y-4">
        <div className="flex items-center space-x-2">
          <Sparkles className="text-amber-400" size={20} />
          <h3 className="text-base font-black text-white">Ask AI About Any Day, Festival, or Date Importance</h3>
        </div>

        <div className="flex gap-2 items-center">
          <input
            type="text"
            value={aiQuery}
            onChange={(e) => setAiQuery(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'Enter') handleAskAiAboutDay();
            }}
            placeholder="e.g. Importance of World Ozone Day, National Handloom Day, World Habitat Day..."
            className="flex-1 bg-[#091025] border border-purple-700/50 rounded-2xl px-4 py-3 text-xs sm:text-sm text-white placeholder-purple-400/60 focus:outline-none focus:border-amber-400 transition"
          />

          <VoiceInputButton
            onTranscript={(transcript) => {
              setAiQuery((prev) => (prev ? `${prev} ${transcript}` : transcript));
            }}
            className="shrink-0"
          />

          <button
            onClick={() => handleAskAiAboutDay()}
            disabled={isAiLoading || !aiQuery.trim()}
            className="bg-gradient-to-r from-amber-500 via-pink-600 to-purple-600 hover:from-amber-400 hover:to-purple-500 text-white font-bold text-xs sm:text-sm px-6 py-3 rounded-2xl shadow-lg transition flex items-center space-x-1.5 disabled:opacity-50 shrink-0"
          >
            <Zap size={16} />
            <span>{isAiLoading ? 'Analyzing...' : 'Ask AI'}</span>
          </button>
        </div>

        {/* AI Output Result Box */}
        {aiResult && (
          <div className="mt-4 p-5 bg-[#091025] border border-amber-500/40 rounded-2xl text-purple-100 text-xs sm:text-sm leading-relaxed space-y-3 animate-in fade-in duration-300">
            <div className="flex items-center justify-between border-b border-purple-800/50 pb-2">
              <span className="font-extrabold text-amber-300 uppercase tracking-wider text-xs">
                🌟 AI Detailed Day Importance Analysis ({selectedGrade})
              </span>
            </div>
            <FormattedText content={aiResult} />
          </div>
        )}
      </div>

      {/* STUDENT CUSTOM EVENT ADDITION */}
      <div className="bg-[#0f1731] border border-purple-500/40 rounded-3xl p-6 shadow-2xl space-y-4">
        <h3 className="text-base font-black text-white flex items-center space-x-2">
          <Plus size={18} className="text-purple-400" />
          <span>Add Custom School / Personal Event to Calendar</span>
        </h3>

        <div className="flex flex-col sm:flex-row gap-3">
          <input
            type="text"
            value={customDate}
            onChange={(e) => setCustomDate(e.target.value)}
            placeholder="Date (e.g. Aug 15 or Sep 10)"
            className="sm:w-1/3 bg-[#091025] border border-purple-700/50 rounded-xl px-3.5 py-2 text-xs text-white placeholder-purple-400/60 focus:outline-none focus:border-purple-400"
          />
          <input
            type="text"
            value={customTitle}
            onChange={(e) => setCustomTitle(e.target.value)}
            placeholder="Event Name (e.g. Science Exhibition, Annual Sports Trials)"
            className="flex-1 bg-[#091025] border border-purple-700/50 rounded-xl px-3.5 py-2 text-xs text-white placeholder-purple-400/60 focus:outline-none focus:border-purple-400"
          />
          <button
            onClick={handleAddUserEvent}
            disabled={!customTitle.trim() || !customDate.trim()}
            className="bg-purple-600 hover:bg-purple-500 text-white font-bold text-xs px-5 py-2 rounded-xl transition disabled:opacity-50 shrink-0"
          >
            Add Event
          </button>
        </div>

        {userEvents.length > 0 && (
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 pt-2">
            {userEvents.map((ue) => (
              <div key={ue.id} className="p-3 bg-[#091025] rounded-xl border border-purple-800/40 flex items-center justify-between text-xs text-white">
                <div>
                  <span className="font-bold text-amber-300 mr-2">[{ue.dateStr}]</span>
                  <span>{ue.title}</span>
                </div>
                <span className="text-[10px] text-purple-400 bg-purple-950 px-2 py-0.5 rounded">Custom Event</span>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};
