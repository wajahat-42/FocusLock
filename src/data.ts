import { Book, Quote, VerificationTask, UserChallenge } from "./types";

export const DEFAULT_BOOKS: Book[] = [
  {
    id: "meditations-marcus",
    title: "Meditations",
    author: "Marcus Aurelius",
    category: "Stoicism",
    currentPage: 0,
    pages: [
      "Book I: Wisdom from My Ancestors\n\n1. From my grandfather Verus I learned good morals and the government of my temper. Much of what is called character is formed in quiet habits, not loud declarations.\n\n2. From the reputation and memory of my father, I learned modesty and a manly character. He did not seek public applause, yet governed with absolute dignity.\n\n3. From my mother, piety and beneficence, and abstinence, not only from evil deeds, but even from evil thoughts; and further, simplicity in my way of living, far removed from the habits of the rich.",
      "Book I: (Continued)\n\n4. From my great-grandfather, not to have frequented public schools, and to have had good teachers at home, and to know that on such things a man should spend liberally.\n\n5. From my governor, to be neither of the green nor of the blue party at the games in the Circus... to endure labor, and to want little, and to work with my own hands, and not to meddle with other people's affairs, and not to be ready to listen to slander.",
      "Book II: On the Morning Awakening\n\n1. When you wake up in the morning, tell yourself: The people I deal with today will be meddling, ungrateful, arrogant, dishonest, jealous, and surly. They are like this because they cannot distinguish good from evil.\n\nBut I have seen the beauty of good, and the ugliness of evil, and have recognized that the wrongdoer has a nature related to my own—not of the same blood or birth, but the same mind, and possessing a share of the divine. And so none of them can hurt me.",
      "Book II: (Continued)\n\n2. Whatever this is that I am, it is a little flesh and breath, and the ruling part. Throw away your books; no longer distract yourself; it is not allowed.\n\nBut as if you were now dying, despise the flesh; it is merely blood and bones and a network of nerves, veins, and arteries. See what the breath is: a puff of wind, and never the same, but every moment inhaled and exhaled for the final time.",
      "Book III: Keep the Ruling Center Pure\n\n1. We must consider not only that each day our life is wearing away and some smaller part of it remains, but another thing also must be carefully considered: if a man should live longer, it is quite uncertain whether his understanding will still continue sufficient for the comprehension of things, and for that contemplation which strives after the knowledge of the divine and the human.\n\n2. For if he shall begin to fall into dotage, perspiration and nutrition and imagination and appetite, and of course everything of this kind, will not fail; but the power of making use of ourselves, and of filling up the measure of our duty, this is first extinguished."
    ]
  },
  {
    id: "seneca-letters",
    title: "Letters from a Stoic",
    author: "Lucius Annaeus Seneca",
    category: "Stoicism",
    currentPage: 0,
    pages: [
      "Letter I: On Saving Time\n\nGreetings from Seneca to Lucilius.\n\nGather and save your time, Lucilius, which till now has been forced from you, or filched away, or has merely slipped by. Convince yourself that what I write is true: some of our time is snatched from us, some is gently subtracted, and some merely flows away.\n\nYet the most disgraceful loss is that which occurs through sheer neglect. If you will close your eyes and pay attention, you will see that the largest portion of our life passes whilst we are doing ill, a goodly share whilst we are doing nothing, and the whole of our life whilst we are doing that which is other than our duty.",
      "Letter I: (Continued)\n\nWhat man can you show me who places any value on his time, who reckons the worth of each day, who understands that he is dying daily?\n\nFor we are mistaken when we look forward to death; the major part of death has already passed. Whatever years lie behind us are already in death's hands. Therefore, Lucilius, do what you write me that you are doing: hold every hour in your grasp. Lay hold of today's task, and you will not need to depend so heavily upon tomorrow's."
    ]
  },
  {
    id: "epictetus-enchiridion",
    title: "The Enchiridion",
    author: "Epictetus",
    category: "Stoicism",
    currentPage: 0,
    pages: [
      "Chapter 1: Things in Our Control vs. Out of Control\n\nSome things are in our control (eph' hemin) and others not in our control (ouk' eph' hemin).\n\nThings in our control are opinion, pursuit, desire, aversion, and, in a word, whatever are our own actions. Things not in our control are body, property, reputation, command, and, in one word, whatever are not our own actions.\n\nThe things in our control are by nature free, unrestrained, unhindered; but those not in our control are weak, slavish, restrained, belonging to others. Remember, then, that if you suppose that things which are slavish by nature are also free, and that what belongs to others is your own, then you will be hindered."
    ]
  },
  {
    id: "brain-rot-antidote",
    title: "Overcoming Brain Rot: A 2026 Manual",
    author: "W R Organization",
    category: "Cognitive Wellness",
    currentPage: 0,
    pages: [
      "Chapter 1: The Dopamine Trap\n\nWe live in an age of hyper-stimulation. Algorithms engineered to capture our visual, emotional, and cognitive focus are constantly pushing short-form, low-value stimuli into our brains.\n\nThe human brain, adapted over millions of years to forage in natural, slow-paced environments, is defenseless against these infinite scroll dynamics. The result is Dopamine Overload, characterized by memory degradation, decision fatigue, and systemic brain fogginess.",
      "Chapter 2: The Grayscale Solution\n\nWhy does turning your phone grayscale work?\n\nColor triggers the dopaminergic pathways in our visual cortex. Bright red notification badges, colorful reels, and high-saturation pixels are designed to trigger evolutionary reward-seeking mechanisms. By desaturating your display to pure monochrome, your screen changes from an addictive device into a humble, low-stimulation utility. Focus returns instantly.",
      "Chapter 3: Cognitive Restoration via Physicality\n\nTo restore attention spans, we must bridge the mind back to the physical body. \n\nPush-ups, squats, deep diaphragmatic breathing, and raw nature ('Touching Grass') are physical pattern-interrupts. When you force a physical action, your endocrine state shifts, cortisol goes down, norepinephrine resets, and your default mode network is restored."
    ]
  }
];

export const DEFAULT_QUOTES: Quote[] = [
  {
    quote: "You are what you repeatedly do. Excellence, then, is not an act, but a habit.",
    author: "Aristotle",
    category: "Wisdom"
  },
  {
    quote: "The obstacle in the path becomes the path. Never forget, within every obstacle is an opportunity to improve our condition.",
    author: "Ryan Holiday",
    category: "Stoicism"
  },
  {
    quote: "Between stimulus and response there is a space. In that space is our power to choose our response. In our response lies our growth and our freedom.",
    author: "Viktor Frankl",
    category: "Mindfulness"
  },
  {
    quote: "The greatest glory in living lies not in never falling, but in rising every time we fall.",
    author: "Nelson Mandela",
    category: "Motivation"
  },
  {
    quote: "He who fears death will never do anything worthy of a man who is alive.",
    author: "Seneca",
    category: "Stoicism"
  },
  {
    quote: "Concentrate every minute like a Roman—like a man—on doing what's in front of you with precise and genuine seriousness, tenderly, willingly, with justice.",
    author: "Marcus Aurelius",
    category: "Stoicism"
  },
  {
    quote: "Our life is frittered away by detail. Simplify, simplify, simplify!",
    author: "Henry David Thoreau",
    category: "Minimalism"
  },
  {
    quote: "The man who moves a mountain begins by carrying away small stones.",
    author: "Confucius",
    category: "Productivity"
  },
  {
    quote: "I used to read books. Now I scroll. The cure is simple: lock the source of corruption, pick up the wisdom of the dead.",
    author: "Cognitive Wellness Guide",
    category: "Personal Discipline"
  }
];

export const VERIFICATION_TASKS: VerificationTask[] = [
  {
    id: "task-pushups",
    name: "Push-ups Intercept",
    category: "Physical",
    action: "Position camera to see your full length and do 10 reps.",
    icon: "dumbbell",
    baseRequirement: "10 Repetitions"
  },
  {
    id: "task-squats",
    name: "Deep Squats",
    category: "Physical",
    action: "Do 15 squats in front of the camera to verify muscle activation.",
    icon: "zap",
    baseRequirement: "15 Repetitions"
  },
  {
    id: "task-plank",
    name: "Plank Hold",
    category: "Physical",
    action: "Hold a core plank for 30 seconds. Point camera at your pose.",
    icon: "gauge",
    baseRequirement: "30 Seconds"
  },
  {
    id: "task-grass",
    name: "Touch Grass",
    category: "Mindful",
    action: "Go outside, snap a photo of green grass, leaves, or open ground to prove you walked outside.",
    icon: "leaf",
    baseRequirement: "1 Nature Snapshot"
  },
  {
    id: "task-hydrate",
    name: "Mindful Hydration",
    category: "Mindful",
    action: "Fill a full glass of water, snap a picture to log pristine hydration.",
    icon: "cloud-rain",
    baseRequirement: "1 Transparent Water Glass"
  },
  {
    id: "task-readbook",
    name: "Physical Book OCR",
    category: "Cognitive",
    action: "Read 1 page of a physical book. Snap a photo of the printed page to prove reading.",
    icon: "book-open",
    baseRequirement: "1 printed book page"
  },
  {
    id: "task-meditate",
    name: "Zen Silence",
    category: "Mindful",
    action: "Close your eyes, sit calm, breathing through the lungs. Run microphone or camera check.",
    icon: "heart",
    baseRequirement: "60 Seconds"
  },
  {
    id: "task-journal",
    name: "Reflective Journaling",
    category: "Cognitive",
    action: "Write a short reflection (at least 30 words) in your notebook or input box.",
    icon: "pen-tool",
    baseRequirement: "Write 30+ Words"
  }
];

export const DEFAULT_CHALLENGES: UserChallenge[] = [
  {
    id: "chall-meditate-habit",
    title: "Monk Focus Kickstart",
    description: "Complete 3 focus sessions of at least 15 minutes each",
    targetCount: 3,
    currentCount: 0,
    xpReward: 100,
    completed: false
  },
  {
    id: "chall-exercise-unlock",
    title: "Neural Interrupt",
    description: "Solve 2 focus blocks early by completing an AI Physical exercise check",
    targetCount: 2,
    currentCount: 0,
    xpReward: 150,
    completed: false
  },
  {
    id: "chall-depth-reading",
    title: "Stoic Scholar",
    description: "Read a total of 5 pages of built-in classic books while locked",
    targetCount: 5,
    currentCount: 0,
    xpReward: 120,
    completed: false
  },
  {
    id: "chall-nature-touch",
    title: "Grounded in Nature",
    description: "Successfully verify the 'Touch Grass' mindful task 1 time",
    targetCount: 1,
    currentCount: 0,
    xpReward: 80,
    completed: false
  }
];
