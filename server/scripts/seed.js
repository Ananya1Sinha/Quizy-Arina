require('dotenv').config();
const mongoose = require('mongoose');
const User = require('../models/User');
const Category = require('../models/Category');
const Question = require('../models/Question');

const categories = [
  { name: 'Science', slug: 'science', description: 'Explore the mysteries of the universe, physics, chemistry, and biology.', icon: 'Atom' },
  { name: 'Technology', slug: 'technology', description: 'Gadgets, hardware, software, and history of technological marvels.', icon: 'Cpu' },
  { name: 'Programming', slug: 'programming', description: 'Javascript, Python, Web Development, Databases, and algorithms.', icon: 'Code' },
  { name: 'Sports', slug: 'sports', description: 'Olympics, Football, Basketball, Tennis, and famous sporting icons.', icon: 'Trophy' },
  { name: 'History', slug: 'history', description: 'Ancient civilizations, world wars, and major milestones of humanity.', icon: 'Compass' },
  { name: 'Geography', slug: 'geography', description: 'Continents, capitals, mountains, oceans, and country maps.', icon: 'Globe' },
  { name: 'Movies', slug: 'movies', description: 'Hollywood, Oscars, directors, movie quotes, and cinema trivia.', icon: 'Film' },
  { name: 'Music', slug: 'music', description: 'Rock bands, pop stars, classical instruments, and music history.', icon: 'Music' },
  { name: 'General Knowledge', slug: 'general-knowledge', description: 'A diverse mix of trivia across random and fun facts.', icon: 'HelpCircle' }
];

const questions = [
  // Programming
  {
    question: 'What does HTML stand for?',
    options: ['HyperText Markup Language', 'HyperText Markdown Language', 'HighText Markup Language', 'HyperText Multiple Language'],
    correctAnswer: 'HyperText Markup Language',
    difficulty: 'easy',
    category: 'programming',
    explanation: 'HTML stands for HyperText Markup Language. It is the standard markup language for documents designed to be displayed in a web browser.',
    points: 100
  },
  {
    question: 'Which of the following is NOT a JavaScript framework or library?',
    options: ['React', 'Vue', 'Angular', 'Django'],
    correctAnswer: 'Django',
    difficulty: 'easy',
    category: 'programming',
    explanation: 'Django is a high-level Python web framework, whereas React, Vue, and Angular are JavaScript-based.',
    points: 100
  },
  {
    question: 'What is the output of "typeof null" in JavaScript?',
    options: ['"null"', '"object"', '"undefined"', '"string"'],
    correctAnswer: '"object"',
    difficulty: 'medium',
    category: 'programming',
    explanation: 'This is a well-known bug in the initial implementation of JavaScript that has been kept for backward compatibility: typeof null evaluates to "object".',
    points: 200
  },
  {
    question: 'Which CSS property is used to change the background color of an element?',
    options: ['color', 'background-color', 'bgcolor', 'background-style'],
    correctAnswer: 'background-color',
    difficulty: 'easy',
    category: 'programming',
    explanation: 'The background-color property sets the background color of an element.',
    points: 100
  },
  {
    question: 'In Git, what command is used to download the history of a remote repository and integrate it locally?',
    options: ['git clone', 'git commit', 'git pull', 'git push'],
    correctAnswer: 'git pull',
    difficulty: 'medium',
    category: 'programming',
    explanation: 'git pull fetches updates from a remote repository and merges them directly into the current local branch.',
    points: 200
  },
  {
    question: 'Which data structure follows the Last-In-First-Out (LIFO) principle?',
    options: ['Queue', 'Stack', 'Linked List', 'Tree'],
    correctAnswer: 'Stack',
    difficulty: 'medium',
    category: 'programming',
    explanation: 'A stack is a linear data structure in which elements are added and removed from the same end, respecting the LIFO (Last-In-First-Out) order.',
    points: 200
  },

  // Science
  {
    question: 'What is the chemical symbol for gold?',
    options: ['Ag', 'Au', 'Fe', 'Gd'],
    correctAnswer: 'Au',
    difficulty: 'easy',
    category: 'science',
    explanation: 'The chemical symbol for gold is Au, which comes from the Latin word "aurum", meaning shining dawn.',
    points: 100
  },
  {
    question: 'Which planet in our solar system is known as the Red Planet?',
    options: ['Venus', 'Jupiter', 'Mars', 'Saturn'],
    correctAnswer: 'Mars',
    difficulty: 'easy',
    category: 'science',
    explanation: 'Mars is known as the Red Planet due to the iron oxide (rust) on its surface, giving it a reddish appearance.',
    points: 100
  },
  {
    question: 'What is the hardest natural substance on Earth?',
    options: ['Steel', 'Diamond', 'Quartz', 'Titanium'],
    correctAnswer: 'Diamond',
    difficulty: 'easy',
    category: 'science',
    explanation: 'Diamond is the hardest known natural substance. It is a crystalline form of carbon with covalent bonding.',
    points: 100
  },
  {
    question: 'What is the approximate speed of light?',
    options: ['300,000 km/s', '150,000 km/s', '30,000 km/s', '1,000,000 km/s'],
    correctAnswer: '300,000 km/s',
    difficulty: 'medium',
    category: 'science',
    explanation: 'The speed of light in a vacuum is exactly 299,792.458 kilometers per second, which is approximately 300,000 km/s.',
    points: 200
  },

  // Technology
  {
    question: 'Who co-founded Microsoft alongside Bill Gates in 1975?',
    options: ['Steve Jobs', 'Paul Allen', 'Steve Ballmer', 'Larry Page'],
    correctAnswer: 'Paul Allen',
    difficulty: 'medium',
    category: 'technology',
    explanation: 'Paul Allen co-founded Microsoft with Bill Gates in Albuquerque, New Mexico, in 1975.',
    points: 200
  },
  {
    question: 'What does CPU stand for?',
    options: ['Computer Processing Unit', 'Central Processing Unit', 'Central Program Utility', 'Core Processing Unit'],
    correctAnswer: 'Central Processing Unit',
    difficulty: 'easy',
    category: 'technology',
    explanation: 'CPU stands for Central Processing Unit. It is the primary component of a computer that acts as its "brain".',
    points: 100
  },
  {
    question: 'Which operating system is open-source and based on the Linux kernel?',
    options: ['Windows 11', 'macOS Sonoma', 'Android', 'iOS'],
    correctAnswer: 'Android',
    difficulty: 'medium',
    category: 'technology',
    explanation: 'Android is a mobile operating system based on a modified version of the Linux kernel and other open-source software, primarily developed by Google.',
    points: 200
  },

  // Sports
  {
    question: 'How many players are on the field for a single soccer team during a match?',
    options: ['9', '10', '11', '12'],
    correctAnswer: '11',
    difficulty: 'easy',
    category: 'sports',
    explanation: 'A standard football (soccer) match is played between two teams, each containing 11 players on the pitch.',
    points: 100
  },
  {
    question: 'Which country won the FIFA Men\'s World Cup in 2018?',
    options: ['Brazil', 'Germany', 'Croatia', 'France'],
    correctAnswer: 'France',
    difficulty: 'medium',
    category: 'sports',
    explanation: 'France defeated Croatia 4-2 in the final match of the 2018 World Cup to claim their second title.',
    points: 200
  },
  {
    question: 'In which sport would you use a shuttlecock?',
    options: ['Tennis', 'Badminton', 'Squash', 'Table Tennis'],
    correctAnswer: 'Badminton',
    difficulty: 'easy',
    category: 'sports',
    explanation: 'A shuttlecock (also called a bird or birdie) is the high-drag projectile used in the sport of badminton.',
    points: 100
  },

  // History
  {
    question: 'Who was the first President of the United States?',
    options: ['Thomas Jefferson', 'Benjamin Franklin', 'Abraham Lincoln', 'George Washington'],
    correctAnswer: 'George Washington',
    difficulty: 'easy',
    category: 'history',
    explanation: 'George Washington served as the first president of the United States from 1789 to 1797.',
    points: 100
  },
  {
    question: 'In which year did World War II officially end?',
    options: ['1918', '1941', '1945', '1950'],
    correctAnswer: '1945',
    difficulty: 'easy',
    category: 'history',
    explanation: 'World War II ended on September 2, 1945, when formal surrender documents were signed aboard the USS Missouri.',
    points: 100
  },

  // Geography
  {
    question: 'What is the capital city of Australia?',
    options: ['Sydney', 'Melbourne', 'Brisbane', 'Canberra'],
    correctAnswer: 'Canberra',
    difficulty: 'medium',
    category: 'geography',
    explanation: 'Canberra was selected as the capital in 1908 as a compromise between rivals Sydney and Melbourne.',
    points: 200
  },
  {
    question: 'Which is the largest ocean on Earth?',
    options: ['Atlantic Ocean', 'Indian Ocean', 'Pacific Ocean', 'Arctic Ocean'],
    correctAnswer: 'Pacific Ocean',
    difficulty: 'easy',
    category: 'geography',
    explanation: 'The Pacific Ocean is the largest and deepest of Earth\'s oceanic divisions, covering about 30% of the Earth\'s surface.',
    points: 100
  },

  // Movies
  {
    question: 'Who directed the sci-fi thriller "Inception" (2010)?',
    options: ['Steven Spielberg', 'James Cameron', 'Christopher Nolan', 'Quentin Tarantino'],
    correctAnswer: 'Christopher Nolan',
    difficulty: 'easy',
    category: 'movies',
    explanation: 'Inception was written and directed by Christopher Nolan, who also produced the film with his wife Emma Thomas.',
    points: 100
  },
  {
    question: 'Which film won the Academy Award for Best Picture in 2020 (making history as the first non-English film to win)?',
    options: ['1917', 'Parasite', 'Joker', 'Once Upon a Time in Hollywood'],
    correctAnswer: 'Parasite',
    difficulty: 'medium',
    category: 'movies',
    explanation: 'Parasite, directed by Bong Joon-ho, won Best Picture, Best Director, Best Original Screenplay, and Best International Feature Film at the 92nd Academy Awards.',
    points: 200
  },

  // Music
  {
    question: 'Which legendary band released the iconic song "Bohemian Rhapsody" in 1975?',
    options: ['The Beatles', 'Pink Floyd', 'Queen', 'Led Zeppelin'],
    correctAnswer: 'Queen',
    difficulty: 'easy',
    category: 'music',
    explanation: '"Bohemian Rhapsody" is a song by the British rock band Queen, written by lead singer Freddie Mercury.',
    points: 100
  },
  {
    question: 'How many keys are on a standard acoustic piano?',
    options: ['76', '88', '92', '104'],
    correctAnswer: '88',
    difficulty: 'medium',
    category: 'music',
    explanation: 'A standard modern piano has 88 keys: 52 white keys (naturals) and 36 black keys (accidentals).',
    points: 200
  },

  // General Knowledge
  {
    question: 'How many days are there in a leap year?',
    options: ['364', '365', '366', '367'],
    correctAnswer: '366',
    difficulty: 'easy',
    category: 'general-knowledge',
    explanation: 'A leap year has 366 days instead of 365, with an extra day added as February 29th to align with the Earth\'s orbital cycle.',
    points: 100
  },
  {
    question: 'What is the national currency of Japan?',
    options: ['Yuan', 'Won', 'Yen', 'Ringgit'],
    correctAnswer: 'Yen',
    difficulty: 'easy',
    category: 'general-knowledge',
    explanation: 'The Japanese Yen (¥) is the official currency of Japan, and the third most traded currency in the foreign exchange market.',
    points: 100
  }
];

const seedDB = async () => {
  try {
    await mongoose.connect(process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017/quizarena');
    console.log('Connected to Database for seeding...');

    // Clear old data
    await Category.deleteMany({});
    await Question.deleteMany({});
    console.log('Cleared existing Categories and Questions.');

    // Seed Categories
    const seededCategories = await Category.insertMany(categories);
    console.log(`Seeded ${seededCategories.length} Categories.`);

    // Seed Questions
    const seededQuestions = await Question.insertMany(questions);
    console.log(`Seeded ${seededQuestions.length} Questions.`);

    // Ensure Admin User Exists
    const adminEmail = 'admin@quizarena.com';
    const existingAdmin = await User.findOne({ email: adminEmail });
    if (!existingAdmin) {
      const admin = new User({
        name: 'Admin Arena',
        email: adminEmail,
        password: 'adminpassword123', // Will be hashed automatically by the User pre-save hook
        role: 'admin',
        avatar: 'avatar-admin',
        xp: 1000,
        level: 10,
        streak: 5
      });
      await admin.save();
      console.log('Default Admin Account Created:');
      console.log('Email: admin@quizarena.com');
      console.log('Password: adminpassword123');
    } else {
      console.log('Admin Account already exists.');
    }

    console.log('Database Seeding Completed Successfully!');
    process.exit(0);
  } catch (error) {
    console.error('Error seeding database:', error);
    process.exit(1);
  }
};

seedDB();
