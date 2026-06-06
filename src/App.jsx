import React, { useState, useEffect, useRef } from 'react';
import { initializeApp } from 'firebase/app';
import { getAuth, signInWithCustomToken, signInAnonymously, onAuthStateChanged } from 'firebase/auth';
import { getFirestore, doc, getDoc, setDoc } from 'firebase/firestore';
import { 
  Shield, 
  Sparkles, 
  Sword, 
  CheckCircle2, 
  Plus, 
  RotateCcw, 
  Volume2, 
  VolumeX, 
  Loader2, 
  RefreshCw, 
  Coins, 
  User, 
  Compass, 
  Lock,
  BookOpen,
  Mic,
  MicOff,
  ShoppingBag,
  Sliders,
  Sparkle,
  Trash2,
  Calendar,
  PartyPopper,
  X
} from 'lucide-react';

// --- SAFE FIREBASE CONFIGURATION & INITIALIZATION ---
let app, auth, db;
let appId = 'wow-quest-tracker';

try {
  const configString = typeof __firebase_config !== 'undefined' 
    ? __firebase_config 
    : (window.__firebase_config || '{}');
  
  const firebaseConfig = JSON.parse(configString);
  app = initializeApp(firebaseConfig);
  auth = getAuth(app);
  db = getFirestore(app);
  appId = typeof __app_id !== 'undefined' ? __app_id : (window.__app_id || 'wow-quest-tracker');
} catch (err) {
  console.warn("Firebase initialization skipped or mocked. Falling back to local offline mode.");
}

// --- CUSTOM AUDIO ENGINE (Web Audio API) ---
class SoundEngine {
  constructor() {
    this.ctx = null;
    this.muted = false;
  }

  init() {
    if (!this.ctx) {
      this.ctx = new (window.AudioContext || window.webkitAudioContext)();
    }
  }

  playClick() {
    if (this.muted) return;
    this.init();
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(150, this.ctx.currentTime);
    osc.frequency.exponentialRampToValueAtTime(80, this.ctx.currentTime + 0.1);
    gain.gain.setValueAtTime(0.12, this.ctx.currentTime);
    gain.gain.linearRampToValueAtTime(0.01, this.ctx.currentTime + 0.1);
    osc.connect(gain);
    gain.connect(this.ctx.destination);
    osc.start();
    osc.stop(this.ctx.currentTime + 0.1);
  }

  playAccept() {
    if (this.muted) return;
    this.init();
    const now = this.ctx.currentTime;
    [130, 195, 260].forEach((freq, idx) => {
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = 'sawtooth';
      osc.frequency.setValueAtTime(freq, now + idx * 0.04);
      osc.frequency.exponentialRampToValueAtTime(freq * 1.3, now + idx * 0.04 + 0.3);
      
      gain.gain.setValueAtTime(0, now + idx * 0.04);
      gain.gain.linearRampToValueAtTime(0.08, now + idx * 0.04 + 0.08);
      gain.gain.exponentialRampToValueAtTime(0.001, now + idx * 0.04 + 0.4);
      
      osc.connect(gain);
      gain.connect(this.ctx.destination);
      osc.start();
      osc.stop(now + idx * 0.04 + 0.4);
    });
  }

  playComplete() {
    if (this.muted) return;
    this.init();
    const now = this.ctx.currentTime;
    const notes = [261.63, 329.63, 392.00, 523.25]; // C major arpeggio
    
    notes.forEach((freq, index) => {
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, now + index * 0.08);
      
      gain.gain.setValueAtTime(0, now + index * 0.08);
      gain.gain.linearRampToValueAtTime(0.12, now + index * 0.08 + 0.02);
      gain.gain.exponentialRampToValueAtTime(0.001, now + index * 0.08 + 0.4);
      
      osc.connect(gain);
      gain.connect(this.ctx.destination);
      osc.start();
      osc.stop(now + index * 0.08 + 0.4);
    });
  }

  playLevelUp() {
    if (this.muted) return;
    this.init();
    const now = this.ctx.currentTime;
    
    const notes = [130.81, 196.00, 261.63, 329.63, 392.00, 523.25, 659.25, 783.99, 1046.50];
    notes.forEach((freq, index) => {
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = index % 2 === 0 ? 'triangle' : 'sawtooth';
      osc.frequency.setValueAtTime(freq, now + index * 0.06);
      osc.frequency.exponentialRampToValueAtTime(freq * 1.05, now + index * 0.06 + 0.35);
      
      gain.gain.setValueAtTime(0, now + index * 0.06);
      gain.gain.linearRampToValueAtTime(0.1, now + index * 0.06 + 0.02);
      gain.gain.exponentialRampToValueAtTime(0.001, now + index * 0.06 + 0.5);
      
      osc.connect(gain);
      gain.connect(this.ctx.destination);
      osc.start();
      osc.stop(now + index * 0.06 + 0.5);
    });

    const sub = this.ctx.createOscillator();
    const subGain = this.ctx.createGain();
    sub.type = 'sine';
    sub.frequency.setValueAtTime(65, now);
    subGain.gain.setValueAtTime(0.25, now);
    subGain.gain.linearRampToValueAtTime(0.01, now + 1.2);
    sub.connect(subGain);
    subGain.connect(this.ctx.destination);
    sub.start();
    sub.stop(now + 1.2);
  }

  playCast() {
    if (this.muted) return;
    this.init();
    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(600, now);
    osc.frequency.exponentialRampToValueAtTime(150, now + 0.35);
    gain.gain.setValueAtTime(0.08, now);
    gain.gain.exponentialRampToValueAtTime(0.01, now + 0.35);
    osc.connect(gain);
    gain.connect(this.ctx.destination);
    osc.start();
    osc.stop(now + 0.35);
  }
}

const sfx = new SoundEngine();

// --- ITEM & SHOP DATABASE ---
const MERCHANT_ITEMS = [
  // HELMETS
  { id: 'hood', name: 'Rogue Leather Hood', type: 'helmet', cost: 20, rarity: 'common', desc: 'Smells of mystery and pocket lint. Hides dark circle eyes.' },
  { id: 'visor', name: 'Iron Knight Visor', type: 'helmet', cost: 50, rarity: 'rare', desc: 'Offers supreme head defense, though severely limits side vision.' },
  { id: 'crown', name: 'Crown of the Archmage', type: 'helmet', cost: 150, rarity: 'epic', desc: 'Spun from solid gold and floating crystals. Glows with clean laundry power.' },
  
  // ARMOR
  { id: 'leather_armor', name: 'Vanguard Leather Harness', type: 'armor', cost: 30, rarity: 'common', desc: 'Crafted from supple cowhide. Smells faintly of woodsmoke.' },
  { id: 'steel_plate', name: 'Templar Steel Breastplate', type: 'armor', cost: 75, rarity: 'rare', desc: 'Polished to reflect holy light. Squeaks slightly when vacuuming.' },
  { id: 'arcane_robe', name: 'Sorcerer Runic Robe', type: 'armor', cost: 150, rarity: 'epic', desc: 'Embroidered with glowing silk thread. Gives +5 resistance to pet dander.' },
  { id: 'dragon_plate', name: 'Legendary Dragonplate Mail', type: 'armor', cost: 300, rarity: 'legendary', desc: 'Forged in dragon magma. Makes the wearer immune to stove burns.' },

  // WEAPONS
  { id: 'steel_sword', name: 'Slayer Steel Broadsword', type: 'weapon', cost: 40, rarity: 'common', desc: 'Sharper than a fresh razor. Good for buttering giant slices of toast.' },
  { id: 'runeblade', name: 'Arcane Runeblade', type: 'weapon', cost: 120, rarity: 'epic', desc: 'Engraved with ancient cyan glyphs. Vibrates in the presence of dust bunnies.' },
  { id: 'doomhammer', name: 'Doomhammer of Blazing Flame', type: 'weapon', cost: 250, rarity: 'legendary', desc: 'Overflowing with pure elemental fire. Instantly toasts bread upon impact.' },

  // SHIELDS
  { id: 'wooden_buckler', name: 'Guerilla Wooden Buckler', type: 'shield', cost: 25, rarity: 'common', desc: 'Lightweight wood with iron rivets. Can double as a cutting board.' },
  { id: 'aegis', name: 'Aegis of Golden Shielding', type: 'shield', cost: 80, rarity: 'rare', desc: 'A heavy brass shield radiating protection. Keeps splash grease at bay.' },
  { id: 'forcefield', name: 'Cyber Runic Forcefield', type: 'shield', cost: 180, rarity: 'epic', desc: 'A projection of pure solid light. Completely blocks cellular notifications.' },

  // AURAS
  { id: 'sparkles', name: 'Sparkles of Focus', type: 'aura', cost: 40, rarity: 'common', desc: 'Little glittering sparkles dance around you. Keeps you alert.' },
  { id: 'fire_embers', name: 'Blazing Fire Embers', type: 'aura', cost: 100, rarity: 'rare', desc: 'Warm glowing embers float upward. Enhances chore-doing intensity.' },
  { id: 'arcane_runes', name: 'Cosmic Arcane Runes', type: 'aura', cost: 200, rarity: 'epic', desc: 'Swirling purple runes revolve in orbit, humming with productivity.' }
];

// --- INITIAL SATURDAY TO-DO PRESET QUESTS ---
const SATURDAY_PRESETS = [
  {
    id: 'walmart_gauntlet',
    title: 'The Walmart Gauntlet',
    category: 'World Quest',
    difficulty: 'hard',
    flavor: 'Venture deep into the blinding fluorescents of the grand consumerism bazaar. Yield to no worker, evade all pitchmen, and retrieve the holy proteins.',
    objectives: [
      { id: 'drive', label: 'Drive to Walmart and locate a strategic parking tier', completed: false },
      { id: 'avoid', label: 'Evade cellular solicitors and product testers', completed: false },
      { id: 'eggs', label: 'Gather Carton of Egg Whites (Need: 2)', current: 0, target: 2, completed: false },
      { id: 'bananas', label: 'Acquire green bananas (Not yellow! Need: 4)', current: 0, target: 4, completed: false },
      { id: 'plates', label: 'Procure Paper Plates of Lazy Dining (Need: 1)', current: 0, target: 1, completed: false },
      { id: 'bulb', label: 'Procure porch light bulb for nocturnal security', completed: false }
    ],
    xpReward: 120,
    goldReward: 45,
    itemReward: 'Slightly Yellowing Banana of Truth',
    completed: false
  },
  {
    id: 'clogged_conduit',
    title: 'Siphon and Sump: The Clogged Conduit',
    category: 'Dungeon Scenario',
    difficulty: 'medium',
    flavor: 'The master washroom basin rejects water flow. Cast plumbing force or manually dissect the hair-beast within the pipes.',
    objectives: [
      { id: 'unclog', label: 'Dislodge hair and dental silt from bathroom sink', completed: false }
    ],
    xpReward: 90,
    goldReward: 30,
    itemReward: 'Plunger of Defiance',
    completed: false
  },
  {
    id: 'screens',
    title: 'Portal of Air: Screen Transmutation',
    category: 'Campaign',
    difficulty: 'medium',
    flavor: 'Transmute the insulating solid glass of your escape portals into wireframe screen meshes. Let the summer breeze enter; deny entrance to flying entities.',
    objectives: [
      { id: 'back_door', label: 'Convert back door glass partition to mesh screen', completed: false },
      { id: 'front_door', label: 'Convert front door glass partition to mesh screen', completed: false }
    ],
    xpReward: 180,
    goldReward: 60,
    itemReward: 'Gauntlets of Splinter Protection',
    completed: false
  },
  {
    id: 'washroom_raid',
    title: 'Deep Clean Operations: The Washroom Raid',
    category: 'Raid Objective',
    difficulty: 'easy',
    flavor: 'Cleanse the tiled chambers where pathogens reside. True spell-swords do not fear sanitation duties.',
    objectives: [
      { id: 'tub', label: 'Clean bathroom tub until reflecting holy light', completed: false },
      { id: 'toilet', label: 'Scrub the porcelain throne with antibacterial magic', completed: false },
      { id: 'sink', label: 'Wipe bathroom sink basin of grime and stubble', completed: false }
    ],
    xpReward: 100,
    goldReward: 35,
    itemReward: 'Soap of Radiant Gleam',
    completed: false
  },
  {
    id: 'gratitude_blessing',
    title: 'Daily Blessing: Spiritual Re-Attunement',
    category: 'Daily Repeatable',
    difficulty: 'easy',
    flavor: 'Pause your questing, reflect on your privileges, physical faculties, time, and kin. This blessing can be re-cast infinitely for mental stability.',
    objectives: [
      { id: 'thanks', label: 'Offer thanks for ability, family, time, and this day', count: 0, target: 1, completed: false }
    ],
    xpReward: 30,
    goldReward: 10,
    itemReward: 'Pouch of Tranquility',
    completed: false,
    repeatable: true
  }
];

// --- MAIN REACT APP ---
export default function App() {
  // Navigation State ('quests' | 'character' | 'shop' | 'creator' | 'settings')
  const [activeTab, setActiveTab] = useState('quests');
  
  // App States
  const [user, setUser] = useState(null);
  const [quests, setQuests] = useState([]);
  const [selectedQuestId, setSelectedQuestId] = useState('');
  const [muted, setMuted] = useState(false);
  const [apiKey, setApiKey] = useState('');
  const [showLevelUpBanner, setShowLevelUpBanner] = useState(false);
  const [levelUpGold, setLevelUpGold] = useState(0);

  // Character State
  const [charState, setCharState] = useState({
    name: 'Ryan',
    title: 'The Novice Spell-Sword',
    level: 1,
    xp: 0,
    xpMax: 100,
    gold: 15,
    inventory: ['Basic Robe', 'Dull Runic Blade'],
    equipped: {
      helmet: 'none',
      armor: 'rags',
      weapon: 'branch',
      shield: 'none',
      aura: 'none'
    }
  });

  // Action Bar Cooldowns (Visual feedback spells)
  const [cooldowns, setCooldowns] = useState({
    evasion: 0,
    plunge: 0,
    gratitude: 0
  });

  // Floating text indicators
  const [floaters, setFloaters] = useState([]);

  // Voice Speech Recognition States
  const [isListening, setIsListening] = useState(false);
  const [voiceText, setVoiceText] = useState('');
  const recognitionRef = useRef(null);

  // Quest Creator input states
  const [creatorTitle, setCreatorTitle] = useState('');
  const [creatorCategory, setCreatorCategory] = useState('World Quest');
  const [creatorDifficulty, setCreatorDifficulty] = useState('easy');
  const [creatorFlavor, setCreatorFlavor] = useState('');
  const [creatorObjectives, setCreatorObjectives] = useState(['']);
  const [aiInputText, setAiInputText] = useState('');
  const [aiForging, setAiForging] = useState(false);

  // --- LOCALSTORAGE PERSISTENCE ENGINE ---
  // Load State
  useEffect(() => {
    // 1. Load sound preferences
    const savedMute = localStorage.getItem('wow_sfx_muted');
    if (savedMute) {
      const isMuted = JSON.parse(savedMute);
      setMuted(isMuted);
      sfx.muted = isMuted;
    }

    // 2. Load API key
    const savedKey = localStorage.getItem('wow_gemini_api_key');
    if (savedKey) setApiKey(savedKey);

    // 3. Load RPG State
    const savedRpgState = localStorage.getItem('wow_rpg_state');
    if (savedRpgState) {
      try {
        const parsed = JSON.parse(savedRpgState);
        if (parsed.charState) setCharState(parsed.charState);
        if (parsed.quests) {
          setQuests(parsed.quests);
          if (parsed.quests.length > 0) {
            setSelectedQuestId(parsed.quests[0].id);
          }
        } else {
          loadDefaultQuests();
        }
      } catch (err) {
        console.error("Error parsing saved state:", err);
        loadDefaultQuests();
      }
    } else {
      loadDefaultQuests();
    }
  }, []);

  const loadDefaultQuests = () => {
    setQuests(SATURDAY_PRESETS);
    if (SATURDAY_PRESETS.length > 0) {
      setSelectedQuestId(SATURDAY_PRESETS[0].id);
    }
  };

  // Save State Helper
  const saveStateToStorage = (updatedCharState, updatedQuests) => {
    const stateToSave = {
      charState: updatedCharState || charState,
      quests: updatedQuests || quests
    };
    localStorage.setItem('wow_rpg_state', JSON.stringify(stateToSave));
    
    // Sync to Firestore if authenticated & Firebase is active
    if (auth && db && auth.currentUser) {
      const docRef = doc(db, 'artifacts', appId, 'users', auth.currentUser.uid, 'rpg_state', 'progress');
      setDoc(docRef, {
        charState: stateToSave.charState,
        quests: stateToSave.quests.map(q => ({
          id: q.id,
          completed: q.completed,
          objectives: q.objectives.map(o => ({
            id: o.id,
            completed: o.completed,
            current: o.current,
            count: o.count
          }))
        })),
        updatedAt: new Date().toISOString()
      }).catch(err => console.warn("Firestore sync failed, saved locally."));
    }
  };

  // --- FIREBASE ANONYMOUS AUTH ---
  useEffect(() => {
    if (!auth) return;
    const unsubscribe = onAuthStateChanged(auth, async (usr) => {
      if (usr) {
        setUser(usr);
        // Attempt to load from Firestore once as a backup/merge
        try {
          const docRef = doc(db, 'artifacts', appId, 'users', usr.uid, 'rpg_state', 'progress');
          const docSnap = await getDoc(docRef);
          if (docSnap.exists()) {
            const data = docSnap.data();
            // Merge logic (prefer local storage if it's newer, or prompt)
            console.log("Firestore cloud sync connected.");
          }
        } catch (e) {
          console.warn("Firestore fetch error:", e);
        }
      } else {
        signInAnonymously(auth).catch(e => console.warn("Firebase Auth failed, running fully offline."));
      }
    });
    return () => unsubscribe();
  }, []);

  // --- SPEECH RECOGNITION (Web Speech API) ---
  useEffect(() => {
    const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (SpeechRecognition) {
      const rec = new SpeechRecognition();
      rec.continuous = true;
      rec.interimResults = false;
      rec.lang = 'en-US';

      rec.onresult = (event) => {
        const resultText = event.results[event.results.length - 1][0].transcript;
        setVoiceText(prev => prev + (prev ? ' ' : '') + resultText);
        setAiInputText(prev => prev + (prev ? ' ' : '') + resultText);
      };

      rec.onerror = (event) => {
        console.error("Speech Recognition Error:", event.error);
        setIsListening(false);
      };

      rec.onend = () => {
        setIsListening(false);
      };

      recognitionRef.current = rec;
    }
  }, []);

  const toggleListening = () => {
    sfx.playClick();
    if (!recognitionRef.current) {
      alert("Voice speech recognition is not supported in this browser. Please use Chrome or Safari.");
      return;
    }

    if (isListening) {
      recognitionRef.current.stop();
    } else {
      setVoiceText('');
      setIsListening(true);
      recognitionRef.current.start();
    }
  };

  // --- FLOATING TEXT ANIMATOR ---
  const spawnFloater = (text, colorClass = 'text-green-400') => {
    const id = Date.now() + Math.random();
    // Random position around the center-bottom of the screen, or avatar area
    const x = 50 + (Math.random() * 20 - 10); // percent-based x
    const y = 40 + (Math.random() * 10 - 5);
    const newFloater = { id, text, x, y, colorClass };
    setFloaters(prev => [...prev, newFloater]);
    setTimeout(() => {
      setFloaters(prev => prev.filter(f => f.id !== id));
    }, 1200);
  };

  // Calculate task completion statistics for "Stoke Level" buffs
  const getDailyProgress = () => {
    const activeQuests = quests.filter(q => !q.repeatable);
    if (activeQuests.length === 0) return 0;
    const completed = activeQuests.filter(q => q.completed).length;
    return Math.round((completed / activeQuests.length) * 100);
  };

  // --- REWARD / LEVEL UP ENGINE ---
  const processRewards = (xpEarned, goldEarned, isObjectiveCompletion = false) => {
    let nextXp = charState.xp + xpEarned;
    let nextGold = charState.gold + goldEarned;
    let nextLevel = charState.level;
    let nextXpMax = charState.xpMax;
    let didLevelUp = false;

    // Standard XP overflow level up
    while (nextXp >= nextXpMax) {
      nextLevel += 1;
      nextXp -= nextXpMax;
      nextXpMax = Math.round(nextXpMax * 1.35);
      const levelGoldReward = nextLevel * 25; // More gold for higher levels
      nextGold += levelGoldReward;
      setLevelUpGold(levelGoldReward);
      didLevelUp = true;
    }

    // Dynamic titles based on level
    let dynamicTitle = charState.title;
    if (nextLevel === 1) dynamicTitle = "The Novice Spell-Sword";
    else if (nextLevel === 2) dynamicTitle = "Walmart Gauntlet Exterminator";
    else if (nextLevel === 3) dynamicTitle = "Lord of Green Bananas";
    else if (nextLevel === 4) dynamicTitle = "The Screen-Swapping Sultan";
    else if (nextLevel === 5) dynamicTitle = "Ascended Spell-Sword Handyman";
    else if (nextLevel >= 6) dynamicTitle = `Hero of the Saturday Realms (Tier ${nextLevel - 5})`;

    const updatedChar = {
      ...charState,
      level: nextLevel,
      xp: nextXp,
      xpMax: nextXpMax,
      gold: nextGold,
      title: dynamicTitle
    };

    setCharState(updatedChar);
    saveStateToStorage(updatedChar, quests);

    // Spawning floaters
    if (xpEarned > 0) spawnFloater(`+${xpEarned} XP`, 'text-indigo-400 font-bold');
    if (goldEarned > 0) setTimeout(() => spawnFloater(`+${goldEarned} Gold`, 'text-amber-400 font-bold'), 200);

    if (didLevelUp) {
      setTimeout(() => {
        sfx.playLevelUp();
        setShowLevelUpBanner(true);
      }, 500);
    }
  };

  // --- OBJECTIVE STATE TOGGLE ---
  const handleObjectiveChange = (questId, objectiveId, incrementValue) => {
    sfx.playClick();
    let xpAwarded = 0;
    let goldAwarded = 0;

    const updatedQuests = quests.map(q => {
      if (q.id !== questId) return q;

      const updatedObjectives = q.objectives.map(o => {
        if (o.id !== objectiveId) return o;

        // Numeric incrementor
        if (typeof o.current !== 'undefined') {
          const prevVal = o.current;
          const newVal = Math.min(o.target, Math.max(0, o.current + incrementValue));
          const completedNow = newVal === o.target;
          
          if (newVal > prevVal) {
            xpAwarded += 20; // 20 XP immediately for gathering
            goldAwarded += 5; // 5g immediately
          }
          return { ...o, current: newVal, completed: completedNow };
        } 
        
        // Continuous counter
        if (typeof o.count !== 'undefined') {
          const newVal = o.count + incrementValue;
          xpAwarded += 15;
          goldAwarded += 3;
          return { ...o, count: newVal };
        }

        // Standard checkbox
        const isChecking = incrementValue === true;
        if (isChecking && !o.completed) {
          xpAwarded += 30; // 30 XP immediately
          goldAwarded += 8; // 8g immediately
        }
        return { ...o, completed: incrementValue };
      });

      const allDone = q.repeatable ? false : updatedObjectives.every(obj => obj.completed);
      return {
        ...q,
        objectives: updatedObjectives,
        completed: q.repeatable ? false : allDone
      };
    });

    setQuests(updatedQuests);
    processRewards(xpAwarded, goldAwarded, true);
    saveStateToStorage(charState, updatedQuests);
  };

  // --- CLAIM QUEST COMPLETE REWARDS ---
  const handleQuestClaim = (questId) => {
    const quest = quests.find(q => q.id === questId);
    if (!quest) return;

    sfx.playComplete();

    // Reward bonuses
    const xpReward = quest.xpReward || 50;
    const goldReward = quest.goldReward || 20;
    let newInventory = [...charState.inventory];

    if (quest.itemReward && !newInventory.includes(quest.itemReward)) {
      newInventory.push(quest.itemReward);
      spawnFloater(`Looted: ${quest.itemReward}!`, 'text-purple-400 font-extrabold');
    }

    // Reset repeatable daily counts, or mark standard quests complete
    let updatedQuests;
    if (quest.repeatable) {
      updatedQuests = quests.map(q => {
        if (q.id === questId) {
          return {
            ...q,
            objectives: q.objectives.map(o => {
              if (typeof o.count !== 'undefined') return { ...o, count: 0, completed: false };
              return { ...o, completed: false };
            })
          };
        }
        return q;
      });
    } else {
      updatedQuests = quests.map(q => q.id === questId ? { ...q, completed: true } : q);
    }

    const updatedChar = {
      ...charState,
      inventory: newInventory
    };

    setQuests(updatedQuests);
    setCharState(updatedChar);
    
    // Process main XP & Gold rewards
    processRewards(xpReward, goldReward, false);
    saveStateToStorage(updatedChar, updatedQuests);
  };

  // --- MERCHANT SHOP SYSTEM ---
  const handleBuyItem = (item) => {
    sfx.playClick();
    if (charState.gold < item.cost) {
      alert("Insolvent! You need more gold. Complete chores to earn coin.");
      return;
    }

    if (charState.inventory.includes(item.name)) {
      alert("You already own this piece of gear.");
      return;
    }

    const updatedChar = {
      ...charState,
      gold: charState.gold - item.cost,
      inventory: [...charState.inventory, item.name]
    };

    setCharState(updatedChar);
    spawnFloater(`Bought ${item.name}!`, 'text-yellow-400 font-bold');
    saveStateToStorage(updatedChar, quests);
  };

  const handleEquipItem = (itemName) => {
    sfx.playCast();
    const item = MERCHANT_ITEMS.find(i => i.name === itemName);
    if (!item) return;

    const currentEquipped = { ...charState.equipped };
    
    // Toggle equip: if already equipped, unequip (set to 'none' or default 'rags'/'branch')
    if (currentEquipped[item.type] === item.id) {
      if (item.type === 'armor') currentEquipped[item.type] = 'rags';
      else if (item.type === 'weapon') currentEquipped[item.type] = 'branch';
      else currentEquipped[item.type] = 'none';
      spawnFloater(`Unequipped ${item.name}`, 'text-stone-400');
    } else {
      currentEquipped[item.type] = item.id;
      spawnFloater(`Equipped ${item.name}!`, 'text-emerald-400 font-bold');
    }

    const updatedChar = {
      ...charState,
      equipped: currentEquipped
    };

    setCharState(updatedChar);
    saveStateToStorage(updatedChar, quests);
  };

  // --- CAST ACTIVE ABILITIES ---
  const castAbility = (ability) => {
    if (cooldowns[ability] > 0) return;
    sfx.playCast();

    // Trigger cooldown countdown
    setCooldowns(prev => ({ ...prev, [ability]: 10 }));
    const timer = setInterval(() => {
      setCooldowns(prev => {
        if (prev[ability] <= 1) {
          clearInterval(timer);
          return { ...prev, [ability]: 0 };
        }
        return { ...prev, [ability]: prev[ability] - 1 };
      });
    }, 1000);

    // Apply ability effects to relevant quest objectives automatically
    if (ability === 'evasion') {
      // Evades solicitors automatically on Walmart quest
      handleObjectiveChange('walmart_gauntlet', 'avoid', true);
      spawnFloater("Spell Cast: Evasion Roll!", "text-sky-400");
    } else if (ability === 'plunge') {
      // Cleans clog automatically on Plunge scenario
      handleObjectiveChange('clogged_conduit', 'unclog', true);
      spawnFloater("Spell Cast: Siphon Cleanse!", "text-red-400");
    } else if (ability === 'gratitude') {
      // Attunes daily gratitude repeatable counter
      handleObjectiveChange('gratitude_blessing', 'thanks', 1);
      spawnFloater("Spell Cast: Holy Gratitude!", "text-emerald-400");
    }
  };

  // --- QUEST FORGE (AI PARSING VIA GEMINI & LOCAL FALLBACK) ---
  const handleForgeQuests = async () => {
    if (!aiInputText.trim()) return;
    sfx.playClick();
    setAiForging(true);

    if (apiKey.trim()) {
      // Call Gemini API
      try {
        const promptText = `
        You are a Warcraft Quest Giver. Convert the following list of real-world chores or speech transcript into one or more epic World of Warcraft style quests.
        Tone: Sarcastic, humorous, and fantasy-themed.
        Translate mundane items like 'toilet paper' into items like 'The Holy Scepter of Multi-Ply Comfort'.
        Assign a difficulty ('easy', 'medium', or 'hard'). Calculate proportional rewards:
        - easy: 50-70 XP, 15-25 Gold
        - medium: 80-120 XP, 30-45 Gold
        - hard: 150-200 XP, 50-80 Gold
        Provide a funny fantasy 'itemReward' name as loot (e.g. 'Shield of Cleanliness').
        
        Strict format: Return ONLY a valid JSON array of quest objects. Do not include markdown code block syntax (like \`\`\`json).
        Quest JSON schema:
        [
          {
            "id": "string (unique hyphenated lowercase)",
            "title": "string (Epic fantasy title)",
            "category": "string (e.g., 'World Quest', 'Campaign', 'Raid Objective', 'Dungeon Scenario')",
            "difficulty": "easy | medium | hard",
            "flavor": "string (Sarcastic, fantasy-themed description of the chore)",
            "objectives": [
              {
                "id": "string (unique objective id)",
                "label": "string (Actionable task in fantasy terms, e.g. 'Scrub the tiled cavern floor')"
              }
            ],
            "xpReward": number,
            "goldReward": number,
            "itemReward": "string (Fantasy loot item)",
            "completed": false
          }
        ]

        Tasks: "${aiInputText}"
        `;

        const response = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/gemini-1.5-flash:generateContent?key=${apiKey}`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            contents: [{ parts: [{ text: promptText }] }],
            generationConfig: { responseMimeType: "application/json" }
          })
        });

        if (!response.ok) throw new Error(`HTTP Error Status: ${response.status}`);
        
        const data = await response.json();
        const jsonText = data.candidates?.[0]?.content?.parts?.[0]?.text;
        if (!jsonText) throw new Error("Empty AI response payload");

        const newQuests = JSON.parse(jsonText.trim());
        if (Array.isArray(newQuests)) {
          // Setup initial state on new objectives
          const formattedQuests = newQuests.map(q => ({
            ...q,
            completed: false,
            objectives: q.objectives.map(o => ({ ...o, completed: false }))
          }));

          const updatedQuests = [...quests, ...formattedQuests];
          setQuests(updatedQuests);
          setSelectedQuestId(formattedQuests[0].id);
          setAiInputText('');
          sfx.playAccept();
          setActiveTab('quests');
          saveStateToStorage(charState, updatedQuests);
        } else {
          throw new Error("Parsed AI content is not a quest array");
        }

      } catch (err) {
        console.error("AI Quest Forge failed, running local fallback parser:", err);
        applyLocalParserFallback();
      } finally {
        setAiForging(false);
      }
    } else {
      // Local fallback parser
      applyLocalParserFallback();
      setAiForging(false);
    }
  };

  const applyLocalParserFallback = () => {
    // Basic local rule parser
    const textLines = aiInputText.split('\n').map(l => l.trim()).filter(l => l.length > 0);
    if (textLines.length === 0) return;

    const parsedObjectives = textLines.map((line, idx) => {
      return {
        id: `obj_${idx}`,
        label: line,
        completed: false
      };
    });

    // Determine category based on keywords
    let title = "Domestic Trial: Clear the Saturday Scroll";
    let category = "World Quest";
    let flavor = "The scroll of domestic requirements overflows. Venture forward and conquer your home domain.";
    let loot = "Trinket of Accomplishment";
    let diff = "medium";
    let xp = 100;
    let gold = 30;

    const lowerInput = aiInputText.toLowerCase();
    if (lowerInput.includes('toilet') || lowerInput.includes('clean') || lowerInput.includes('wash')) {
      title = "Sanitation Rites: Cleanse the Ceramic Domain";
      category = "Raid Objective";
      flavor = "Pathogens gather in the tiled corners. Wield the antibacterial magic and push back the mold horde.";
      loot = "Soap of Radiant Gleam";
      diff = "easy";
      xp = 80;
      gold = 20;
    } else if (lowerInput.includes('grocery') || lowerInput.includes('buy') || lowerInput.includes('walmart')) {
      title = "Gathering Trial: Procurement of Provisions";
      category = "World Quest";
      flavor = "Supplies run dangerously thin in the reserve vaults. Seek out vendors and gather the necessary materials.";
      loot = "Basket of Abundance";
      diff = "medium";
      xp = 110;
      gold = 40;
    } else if (lowerInput.includes('workout') || lowerInput.includes('gym') || lowerInput.includes('run')) {
      title = "Ritual of Physical Fortitude";
      category = "Campaign Quest";
      flavor = "Attune your muscles to the weight of the universe. Wield iron and sweat away weakness.";
      loot = "Elixir of Vitality";
      diff = "hard";
      xp = 160;
      gold = 50;
    }

    const forgedQuest = {
      id: `custom_${Date.now()}`,
      title,
      category,
      difficulty: diff,
      flavor,
      objectives: parsedObjectives,
      xpReward: xp,
      goldReward: gold,
      itemReward: loot,
      completed: false
    };

    const updatedQuests = [...quests, forgedQuest];
    setQuests(updatedQuests);
    setSelectedQuestId(forgedQuest.id);
    setAiInputText('');
    sfx.playAccept();
    setActiveTab('quests');
    saveStateToStorage(charState, updatedQuests);
  };

  const handleQuestDelete = (questId) => {
    sfx.playClick();
    const updated = quests.filter(q => q.id !== questId);
    setQuests(updated);
    if (updated.length > 0) {
      setSelectedQuestId(updated[0].id);
    } else {
      setSelectedQuestId('');
    }
    saveStateToStorage(charState, updated);
  };

  const handleClearAllQuests = () => {
    sfx.playClick();
    if (window.confirm("Are you sure you want to delete all active quests?")) {
      setQuests([]);
      setSelectedQuestId('');
      saveStateToStorage(charState, []);
    }
  };

  const handleResetPresets = () => {
    sfx.playClick();
    setQuests(SATURDAY_PRESETS);
    setSelectedQuestId(SATURDAY_PRESETS[0].id);
    saveStateToStorage(charState, SATURDAY_PRESETS);
  };

  const handleResetGame = () => {
    sfx.playClick();
    if (window.confirm("Reset all gold, levels, inventory, and start fresh?")) {
      const freshChar = {
        name: 'Ryan',
        title: 'The Novice Spell-Sword',
        level: 1,
        xp: 0,
        xpMax: 100,
        gold: 15,
        inventory: ['Basic Robe', 'Dull Runic Blade'],
        equipped: {
          helmet: 'none',
          armor: 'rags',
          weapon: 'branch',
          shield: 'none',
          aura: 'none'
        }
      };
      setCharState(freshChar);
      setQuests(SATURDAY_PRESETS);
      setSelectedQuestId(SATURDAY_PRESETS[0].id);
      saveStateToStorage(freshChar, SATURDAY_PRESETS);
      alert("Game Reset Complete.");
    }
  };

  const toggleMute = () => {
    const nextMute = !muted;
    setMuted(nextMute);
    sfx.muted = nextMute;
    localStorage.setItem('wow_sfx_muted', JSON.stringify(nextMute));
    sfx.playClick();
  };

  const handleSaveSettings = () => {
    sfx.playClick();
    localStorage.setItem('wow_gemini_api_key', apiKey);
    alert("Gemini API key saved in local browser storage!");
  };

  const selectedQuest = quests.find(q => q.id === selectedQuestId);
  const stokeRate = getDailyProgress();

  return (
    <div className="min-h-screen bg-stone-950 text-amber-100 flex flex-col font-sans selection:bg-amber-800 selection:text-white pb-24 md:pb-6">
      
      {/* FLOATING TEXT SPANNER */}
      {floaters.map(f => (
        <div 
          key={f.id}
          className={`fixed pointer-events-none z-50 text-base md:text-lg font-mono font-black drop-shadow-[0_2px_4px_rgba(0,0,0,0.9)] animate-floaty-text ${f.colorClass}`}
          style={{ left: `${f.x}%`, top: `${f.y}%` }}
        >
          {f.text}
        </div>
      ))}

      {/* LEVEL UP SCREEN FANFARE */}
      {showLevelUpBanner && (
        <div className="fixed inset-0 z-50 bg-black/80 flex flex-col items-center justify-center p-4 backdrop-blur-sm">
          <div className="parchment-bg max-w-md w-full p-6 text-center animate-levelup-banner text-stone-900 rounded-lg flex flex-col items-center relative">
            <div className="absolute top-2 right-2">
              <button 
                onClick={() => { sfx.playClick(); setShowLevelUpBanner(false); }}
                className="text-stone-700 hover:text-stone-900 p-1"
              >
                <X className="w-6 h-6" />
              </button>
            </div>
            
            <div className="w-20 h-20 bg-amber-500 rounded-full flex items-center justify-center border-2 border-stone-950 shadow-md mb-4 animate-bounce">
              <PartyPopper className="w-10 h-10 text-stone-950" />
            </div>
            
            <h1 className="text-3xl font-serif text-amber-900 font-black tracking-wide uppercase mt-2">
              Level Up!
            </h1>
            
            <p className="text-xl font-bold font-serif text-stone-850 mt-1">
              Ryan has attained Level {charState.level}
            </p>
            
            <div className="inline-block px-3 py-1 bg-amber-900 text-amber-100 rounded-full font-semibold text-xs uppercase tracking-widest mt-2">
              {charState.title}
            </div>

            <p className="text-sm text-stone-700 italic mt-4 px-4">
              "Your power grows, handyman spell-sword! Domestic chores melt before your blade."
            </p>

            <div className="bg-amber-900/10 border border-amber-900/20 rounded-lg p-3 w-full mt-5 flex items-center justify-center gap-3">
              <Coins className="w-6 h-6 text-amber-600" />
              <span className="font-mono font-bold text-stone-900 text-lg">+{levelUpGold}g Gold Reward!</span>
            </div>

            <button 
              onClick={() => { sfx.playClick(); setShowLevelUpBanner(false); }}
              className="mt-6 w-full py-3 px-4 bg-amber-900 text-amber-100 font-bold uppercase tracking-widest rounded hover:bg-amber-950 transition active:scale-95 shadow-md font-serif text-sm"
            >
              Continue Questing
            </button>
          </div>
        </div>
      )}

      {/* HEADER SECTION / TOP EXP BAR */}
      <header className="border-b-2 border-amber-900 bg-stone-900 shadow-xl py-3 px-4 flex flex-col gap-2 relative">
        <div className="max-w-7xl mx-auto w-full flex justify-between items-center flex-wrap gap-4">
          <div className="flex items-center gap-3">
            <div className="bg-amber-950 p-2 rounded border border-amber-500 shadow-md">
              <Sword className="w-6 h-6 text-amber-400 animate-pulse" />
            </div>
            <div>
              <h1 className="text-lg md:text-2xl font-serif text-amber-400 font-bold tracking-wide uppercase drop-shadow-md">
                Warcraft Quest Log
              </h1>
              <p className="text-[10px] md:text-xs text-stone-400 font-sans">Realm of Daily Errands & Saturday Scenarios</p>
            </div>
          </div>

          {/* Desktop Navigation */}
          <nav className="hidden md:flex items-center gap-1.5 bg-stone-950 p-1 rounded-lg border border-stone-850">
            <button 
              onClick={() => { sfx.playClick(); setActiveTab('quests'); }}
              className={`px-3 py-1.5 rounded text-xs font-bold font-serif tracking-wider uppercase transition ${activeTab === 'quests' ? 'bg-amber-900 text-amber-100' : 'text-stone-400 hover:text-amber-300'}`}
            >
              Quests
            </button>
            <button 
              onClick={() => { sfx.playClick(); setActiveTab('character'); }}
              className={`px-3 py-1.5 rounded text-xs font-bold font-serif tracking-wider uppercase transition ${activeTab === 'character' ? 'bg-amber-900 text-amber-100' : 'text-stone-400 hover:text-amber-300'}`}
            >
              Character
            </button>
            <button 
              onClick={() => { sfx.playClick(); setActiveTab('shop'); }}
              className={`px-3 py-1.5 rounded text-xs font-bold font-serif tracking-wider uppercase transition ${activeTab === 'shop' ? 'bg-amber-900 text-amber-100' : 'text-stone-400 hover:text-amber-300'}`}
            >
              Shop
            </button>
            <button 
              onClick={() => { sfx.playClick(); setActiveTab('creator'); }}
              className={`px-3 py-1.5 rounded text-xs font-bold font-serif tracking-wider uppercase transition ${activeTab === 'creator' ? 'bg-amber-900 text-amber-100' : 'text-stone-400 hover:text-amber-300'}`}
            >
              Forge Quest
            </button>
            <button 
              onClick={() => { sfx.playClick(); setActiveTab('settings'); }}
              className={`px-3 py-1.5 rounded text-xs font-bold font-serif tracking-wider uppercase transition ${activeTab === 'settings' ? 'bg-amber-900 text-amber-100' : 'text-stone-400 hover:text-amber-300'}`}
            >
              Settings
            </button>
          </nav>

          {/* Sound Controls & Global Stats */}
          <div className="flex items-center gap-3">
            <button 
              onClick={toggleMute}
              className="bg-stone-800 border border-stone-750 hover:border-amber-600 p-2 rounded transition-colors text-stone-300"
              title="Toggle Game Sound"
            >
              {muted ? <VolumeX className="w-4 h-4 text-red-500" /> : <Volume2 className="w-4 h-4 text-emerald-500" />}
            </button>
            <div className="flex items-center gap-1.5 bg-stone-950 px-3 py-1 rounded-full border border-amber-900 shadow-inner">
              <Coins className="w-3.5 h-3.5 text-amber-400" />
              <span className="font-mono text-amber-300 font-bold text-sm">{charState.gold}g</span>
            </div>
            {/* Daily Stoke Level indicator */}
            <div className="flex items-center gap-1.5 bg-stone-950 px-3 py-1 rounded-full border border-green-800 shadow-inner">
              <Sparkles className="w-3.5 h-3.5 text-green-400" />
              <span className="font-mono text-green-300 font-bold text-xs">Stoke: {stokeRate}%</span>
            </div>
          </div>
        </div>

        {/* Global XP Progression Bar */}
        <div className="w-full bg-stone-950 h-5 mt-2 rounded border border-stone-800 relative overflow-hidden group shadow-inner">
          <div 
            className="h-full bg-gradient-to-r from-purple-800 via-indigo-700 to-indigo-500 transition-all duration-500 relative"
            style={{ width: `${(charState.xp / charState.xpMax) * 100}%` }}
          />
          <div className="absolute inset-0 flex justify-center items-center text-[10px] md:text-xs font-mono font-semibold tracking-widest text-amber-200 drop-shadow-lg">
            XP: {charState.xp} / {charState.xpMax} (Level {charState.level})
          </div>
        </div>
      </header>

      {/* DYNAMIC GAME AREA */}
      <main className="max-w-7xl mx-auto w-full px-4 mt-4 grid grid-cols-1 lg:grid-cols-12 gap-6 flex-grow">
        
        {/* DESKTOP COLUMN 1: CHARACTER AVATAR STATS (Hidden on mobile tabs unless active) */}
        <section className={`lg:col-span-4 flex flex-col gap-4 ${activeTab === 'character' ? 'block' : 'hidden lg:flex'}`}>
          <div className="bg-stone-900 border-2 border-amber-950 rounded-lg p-4 shadow-xl relative overflow-hidden bg-[radial-gradient(ellipse_at_top,_var(--tw-gradient-stops))] from-stone-900 via-stone-950 to-stone-950">
            {/* Decorative corners */}
            <div className="absolute top-0 left-0 w-3 h-3 border-t-2 border-l-2 border-amber-500" />
            <div className="absolute top-0 right-0 w-3 h-3 border-t-2 border-r-2 border-amber-500" />
            <div className="absolute bottom-0 left-0 w-3 h-3 border-b-2 border-l-2 border-amber-500" />
            <div className="absolute bottom-0 right-0 w-3 h-3 border-b-2 border-r-2 border-amber-500" />

            <div className="flex flex-col items-center">
              
              {/* Dynamic SVG Avatar Frame */}
              <div className="relative group mt-2">
                <div className="absolute -inset-1 bg-gradient-to-r from-amber-600 to-purple-600 rounded-lg blur opacity-60 group-hover:opacity-100 transition duration-1000"></div>
                <div className="relative w-48 h-48 bg-stone-950 rounded border-2 border-amber-500 overflow-hidden flex items-center justify-center">
                  
                  {/* SVG Layered Avatar Builder */}
                  <svg viewBox="0 0 200 200" className="w-full h-full">
                    
                    {/* Layer 1: Background */}
                    <defs>
                      <linearGradient id="bgGrad" x1="0%" y1="0%" x2="100%" y2="100%">
                        {stokeRate === 100 ? (
                          <>
                            <stop offset="0%" stopColor="#78350f" />
                            <stop offset="100%" stopColor="#ca8a04" />
                          </>
                        ) : charState.level >= 5 ? (
                          <>
                            <stop offset="0%" stopColor="#4c1d95" />
                            <stop offset="100%" stopColor="#1e1b4b" />
                          </>
                        ) : (
                          <>
                            <stop offset="0%" stopColor="#1c1917" />
                            <stop offset="100%" stopColor="#0c0a09" />
                          </>
                        )}
                      </linearGradient>
                      <radialGradient id="sunburst" cx="50%" cy="50%" r="50%">
                        <stop offset="0%" stopColor="rgba(234, 179, 8, 0.4)" />
                        <stop offset="100%" stopColor="rgba(0,0,0,0)" />
                      </radialGradient>
                    </defs>
                    <rect width="200" height="200" fill="url(#bgGrad)" />

                    {/* Cleared Board Sunburst Glow */}
                    {stokeRate === 100 && (
                      <circle cx="100" cy="100" r="90" fill="url(#sunburst)" className="animate-pulse" />
                    )}

                    {/* Central Rune Ring decoration */}
                    <circle cx="100" cy="100" r="72" fill="none" stroke="rgba(217, 119, 6, 0.15)" strokeWidth="1.5" />
                    <circle cx="100" cy="100" r="78" fill="none" stroke="rgba(217, 119, 6, 0.1)" strokeWidth="1" strokeDasharray="6 3" className="animate-rune-flash" />

                    {/* Layer 2: Visual Aura/Effects */}
                    {charState.equipped.aura === 'sparkles' && (
                      <g fill="#fef08a">
                        <circle cx="40" cy="60" r="3" className="animate-ping" />
                        <circle cx="160" cy="70" r="2.5" className="animate-ping" style={{ animationDelay: '0.4s' }} />
                        <circle cx="70" cy="30" r="2" className="animate-ping" style={{ animationDelay: '0.8s' }} />
                        <circle cx="130" cy="40" r="3" className="animate-ping" style={{ animationDelay: '0.2s' }} />
                      </g>
                    )}
                    {charState.equipped.aura === 'fire_embers' && (
                      <g fill="#f97316">
                        <circle cx="60" cy="120" r="4" opacity="0.6" className="animate-bounce" />
                        <circle cx="140" cy="110" r="3.5" opacity="0.7" className="animate-bounce" style={{ animationDelay: '0.5s' }} />
                        <circle cx="80" cy="160" r="3" opacity="0.8" className="animate-bounce" style={{ animationDelay: '0.9s' }} />
                        <circle cx="120" cy="150" r="4.5" opacity="0.6" className="animate-bounce" style={{ animationDelay: '0.2s' }} />
                      </g>
                    )}
                    {charState.equipped.aura === 'arcane_runes' && (
                      <g stroke="#c084fc" fill="none" strokeWidth="1" opacity="0.6">
                        {/* Swirling arcane rings */}
                        <ellipse cx="100" cy="100" rx="90" ry="30" transform="rotate(25, 100, 100)" strokeDasharray="8 4" />
                        <ellipse cx="100" cy="100" rx="90" ry="30" transform="rotate(-25, 100, 100)" strokeDasharray="6 6" />
                      </g>
                    )}

                    {/* Task Completion Buff Aura overlays */}
                    {stokeRate > 0 && stokeRate <= 33 && (
                      <circle cx="100" cy="100" r="95" fill="none" stroke="#22c55e" strokeWidth="2.5" strokeDasharray="4 8" opacity="0.5" className="animate-spin" style={{ animationDuration: '10s' }} />
                    )}
                    {stokeRate > 33 && stokeRate <= 66 && (
                      <g>
                        <circle cx="100" cy="100" r="95" fill="none" stroke="#f97316" strokeWidth="3" strokeDasharray="10 5" opacity="0.6" className="animate-spin" style={{ animationDuration: '8s' }} />
                        {/* Small energy fire sparks */}
                        <path d="M50 190 Q100 135 150 190 Z" fill="rgba(249, 115, 22, 0.15)" />
                      </g>
                    )}
                    {stokeRate > 66 && stokeRate <= 99 && (
                      <g>
                        <circle cx="100" cy="100" r="95" fill="none" stroke="#c084fc" strokeWidth="4" strokeDasharray="15 3" opacity="0.7" className="animate-spin" style={{ animationDuration: '6s' }} />
                        <path d="M40 195 Q100 120 160 195 Z" fill="rgba(192, 132, 252, 0.2)" />
                      </g>
                    )}
                    {stokeRate === 100 && (
                      <g>
                        {/* Ascended Godlike visual aura */}
                        <circle cx="100" cy="100" r="95" fill="none" stroke="#fbbf24" strokeWidth="5" opacity="0.8" className="animate-pulse" />
                        <path d="M30 200 Q100 100 170 200 Z" fill="rgba(251, 191, 36, 0.25)" />
                        {/* Ascended Wings of Light */}
                        <path d="M50 100 Q15 60 30 140 Q45 120 50 100 Z" fill="#fef08a" opacity="0.75" />
                        <path d="M150 100 Q185 60 170 140 Q155 120 150 100 Z" fill="#fef08a" opacity="0.75" />
                      </g>
                    )}

                    {/* Layer 3: Character Base Figure */}
                    {/* Neck */}
                    <rect x="91" y="104" width="18" height="22" fill="#dfc09f" stroke="#2a1d0f" strokeWidth="2.5" />
                    {/* Head */}
                    <circle cx="100" cy="88" r="22" fill="#dfc09f" stroke="#2a1d0f" strokeWidth="2.5" />
                    {/* Hair */}
                    <path d="M78 84 Q100 56 122 84 Q116 75 100 74 Q84 75 78 84" fill="#582f0e" stroke="#2a1d0f" strokeWidth="2" />
                    {/* Face features (eyes & mouth) */}
                    <circle cx="92" cy="87" r="3" fill="#1c1917" />
                    <circle cx="108" cy="87" r="3" fill="#1c1917" />
                    <path d="M94 96 Q100 101 106 96" fill="none" stroke="#2a1d0f" strokeWidth="2.5" strokeLinecap="round" />

                    {/* Layer 4: Armor Chestplate */}
                    {charState.equipped.armor === 'rags' && (
                      <g>
                        {/* Novice basic rags */}
                        <path d="M78 120 L122 120 L135 200 L65 200 Z" fill="#78716c" stroke="#2a1d0f" strokeWidth="2.5" />
                        {/* Rags patch */}
                        <rect x="85" y="145" width="15" height="15" fill="#57534e" stroke="#292524" strokeWidth="1" />
                        <line x1="82" y1="142" x2="88" y2="148" stroke="#1c1917" />
                      </g>
                    )}
                    {charState.equipped.armor === 'leather_armor' && (
                      <g>
                        <path d="M78 120 L122 120 L135 200 L65 200 Z" fill="#7c2d12" stroke="#2a1d0f" strokeWidth="2.5" />
                        {/* Leather straps */}
                        <path d="M80 120 L130 190 M120 120 L70 190" stroke="#f59e0b" strokeWidth="3" />
                      </g>
                    )}
                    {charState.equipped.armor === 'steel_plate' && (
                      <g>
                        <path d="M78 120 L122 120 L135 200 L65 200 Z" fill="#94a3b8" stroke="#334155" strokeWidth="2.5" />
                        {/* Steel chest emblem / runes */}
                        <path d="M90 145 L100 135 L110 145 L100 165 Z" fill="#38bdf8" opacity="0.8" />
                      </g>
                    )}
                    {charState.equipped.armor === 'arcane_robe' && (
                      <g>
                        <path d="M78 120 L122 120 L135 200 L65 200 Z" fill="#581c87" stroke="#2a1d0f" strokeWidth="2.5" />
                        {/* Runic borders */}
                        <path d="M78 120 L100 155 L122 120" fill="none" stroke="#fbbf24" strokeWidth="2.5" />
                        <circle cx="100" cy="165" r="5" fill="#a855f7" />
                      </g>
                    )}
                    {charState.equipped.armor === 'dragon_plate' && (
                      <g>
                        <path d="M78 120 L122 120 L135 200 L65 200 Z" fill="#991b1b" stroke="#450a0a" strokeWidth="2.5" />
                        {/* Golden dragon scales */}
                        <path d="M70 160 L80 150 L90 160 M110 160 L120 150 L130 160" stroke="#f59e0b" strokeWidth="2.5" fill="none" />
                        <path d="M90 180 L100 170 L110 180" stroke="#f59e0b" strokeWidth="2.5" fill="none" />
                        <polygon points="100,125 106,137 94,137" fill="#fb923c" />
                      </g>
                    )}

                    {/* Layer 5: Helmet */}
                    {charState.equipped.helmet === 'hood' && (
                      <path d="M72 88 Q100 50 128 88 Q130 108 120 115 Q100 95 80 115 Q70 108 72 88 Z" fill="#431407" stroke="#1c1917" strokeWidth="2.5" opacity="0.95" />
                    )}
                    {charState.equipped.helmet === 'visor' && (
                      <g>
                        {/* Steel knight helmet */}
                        <path d="M74 85 Q100 45 126 85 L124 105 L76 105 Z" fill="#64748b" stroke="#334155" strokeWidth="2.5" />
                        {/* Viewing slit */}
                        <rect x="84" y="88" width="32" height="5" rx="1" fill="#0f172a" />
                        {/* Red plume */}
                        <path d="M100 50 Q120 30 135 45 Q110 40 100 50" fill="#ef4444" />
                      </g>
                    )}
                    {charState.equipped.helmet === 'crown' && (
                      <g>
                        {/* Golden crown */}
                        <polygon points="76,74 84,55 92,68 100,50 108,68 116,55 124,74" fill="#eab308" stroke="#854d0e" strokeWidth="2.5" />
                        {/* Crown jewels */}
                        <circle cx="100" cy="62" r="3.5" fill="#ec4899" />
                        <circle cx="84" cy="65" r="2.5" fill="#3b82f6" />
                        <circle cx="116" cy="65" r="2.5" fill="#3b82f6" />
                      </g>
                    )}

                    {/* Layer 6: Weapon (Drawn in Right hand) */}
                    {charState.equipped.weapon === 'branch' && (
                      <g>
                        {/* Wooden practice wand branch */}
                        <line x1="126" y1="175" x2="168" y2="105" stroke="#78350f" strokeWidth="6" strokeLinecap="round" />
                        {/* Green leaves */}
                        <circle cx="163" cy="115" r="5" fill="#22c55e" />
                        <circle cx="145" cy="140" r="4" fill="#22c55e" />
                      </g>
                    )}
                    {charState.equipped.weapon === 'steel_sword' && (
                      <g>
                        {/* Steel hilt & crossguard */}
                        <line x1="122" y1="172" x2="148" y2="182" stroke="#78350f" strokeWidth="4" />
                        {/* Silver double-edged blade */}
                        <polygon points="130,174 172,100 178,103 134,178" fill="#cbd5e1" stroke="#475569" strokeWidth="1.5" />
                        {/* Central fuller line */}
                        <line x1="132" y1="176" x2="173" y2="104" stroke="#94a3b8" />
                      </g>
                    )}
                    {charState.equipped.weapon === 'runeblade' && (
                      <g>
                        {/* Glowing Cyan Runeblade */}
                        <line x1="122" y1="172" x2="148" y2="182" stroke="#0891b2" strokeWidth="5" />
                        <polygon points="130,174 172,98 180,103 134,178" fill="#1e1b4b" stroke="#22d3ee" strokeWidth="2.5" />
                        <line x1="133" y1="175" x2="174" y2="101" stroke="#22d3ee" strokeWidth="1" />
                        {/* Floating cyan sparkles */}
                        <circle cx="178" cy="94" r="2" fill="#22d3ee" className="animate-ping" />
                      </g>
                    )}
                    {charState.equipped.weapon === 'doomhammer' && (
                      <g>
                        {/* Blazing orange Doomhammer */}
                        <line x1="124" y1="178" x2="154" y2="122" stroke="#374151" strokeWidth="6" strokeLinecap="round" />
                        <rect x="136" y="94" width="46" height="34" rx="4" fill="#1f2937" stroke="#ea580c" strokeWidth="2.5" />
                        {/* Central magma cracks */}
                        <path d="M142 110 L158 110 L176 112 M148 120 L166 116" stroke="#f97316" strokeWidth="2" strokeLinecap="round" />
                        <circle cx="160" cy="94" r="4.5" fill="#f97316" className="animate-pulse" />
                      </g>
                    )}

                    {/* Layer 7: Shield/Offhand (Drawn on Left side) */}
                    {charState.equipped.shield === 'wooden_buckler' && (
                      <g>
                        {/* Wooden Shield */}
                        <circle cx="44" cy="155" r="23" fill="#7c2d12" stroke="#2d120a" strokeWidth="3" />
                        {/* Iron rim */}
                        <circle cx="44" cy="155" r="21" fill="none" stroke="#6b7280" strokeWidth="2" />
                        {/* Central iron boss */}
                        <circle cx="44" cy="155" r="7" fill="#9ca3af" stroke="#4b5563" strokeWidth="1.5" />
                      </g>
                    )}
                    {charState.equipped.shield === 'aegis' && (
                      <g>
                        {/* Golden shield of protection */}
                        <path d="M22 135 L62 135 L58 172 L42 188 L26 172 Z" fill="#eab308" stroke="#854d0e" strokeWidth="2.5" />
                        {/* Holy glowing ruby in the center */}
                        <polygon points="42,150 49,158 42,166 35,158" fill="#ef4444" stroke="#b91c1c" strokeWidth="1" />
                      </g>
                    )}
                    {charState.equipped.shield === 'forcefield' && (
                      <g>
                        {/* Cyan translucent light shield */}
                        <polygon points="20,145 42,128 64,145 64,172 42,189 20,172" fill="rgba(34, 211, 238, 0.2)" stroke="#22d3ee" strokeWidth="2.5" strokeDasharray="5 3" />
                      </g>
                    )}

                  </svg>

                </div>
              </div>

              {/* Character Profile Meta */}
              <div className="text-center mt-3 w-full">
                <h2 className="text-2xl font-serif text-amber-300 font-black tracking-wide drop-shadow-md">{charState.name}</h2>
                <div className="inline-block px-3 py-0.5 bg-amber-950 border border-amber-600 text-amber-400 font-semibold text-xs rounded-full uppercase tracking-widest mt-1">
                  Level {charState.level} {charState.title}
                </div>
              </div>

              {/* Equips / Inventory Frame */}
              <div className="w-full mt-4 pt-3 border-t border-stone-850">
                <h3 className="text-xs text-stone-400 uppercase tracking-widest font-bold mb-2 flex items-center gap-1.5">
                  <Shield className="w-3.5 h-3.5 text-amber-500" /> Equipped Costumes & Gear
                </h3>
                <div className="grid grid-cols-2 gap-2 text-xs">
                  {charState.inventory.length === 0 ? (
                    <div className="col-span-2 text-stone-500 text-center py-2 italic">No gear owned yet. Visit the merchant!</div>
                  ) : (
                    charState.inventory.map((itemName, i) => {
                      const shopItem = MERCHANT_ITEMS.find(item => item.name === itemName);
                      const isEquipped = shopItem && charState.equipped[shopItem.type] === shopItem.id;
                      
                      return (
                        <button
                          key={i}
                          onClick={() => handleEquipItem(itemName)}
                          className={`p-2 rounded border flex items-center justify-between text-left transition select-none ${
                            isEquipped 
                              ? 'bg-emerald-950/40 border-emerald-500 text-emerald-300 shadow-[0_0_5px_rgba(16,185,129,0.3)]' 
                              : 'bg-stone-950/40 border-stone-800 hover:bg-stone-900 text-amber-200'
                          }`}
                        >
                          <span className="truncate">{itemName}</span>
                          {isEquipped && <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400 shrink-0 ml-1" />}
                        </button>
                      );
                    })
                  )}
                </div>
              </div>

            </div>
          </div>

          {/* REALTIME COOLDOWN HUD */}
          <div className="bg-stone-900 border-2 border-stone-850 rounded-lg p-4 shadow-xl">
            <h3 className="text-xs uppercase tracking-widest text-stone-400 mb-3 font-bold font-serif border-b border-stone-850 pb-1.5">Active Abilities</h3>
            <div className="grid grid-cols-3 gap-3">
              <button
                disabled={cooldowns.evasion > 0}
                onClick={() => castAbility('evasion')}
                className="relative bg-stone-950 border border-amber-900 rounded p-2 flex flex-col items-center group overflow-hidden transition-all hover:bg-stone-900 disabled:opacity-40 select-none active:scale-95"
              >
                <div className="w-9 h-9 bg-sky-950 border border-sky-600 rounded flex items-center justify-center mb-1 text-sky-400">
                  <Shield className="w-5 h-5" />
                </div>
                <span className="text-[9px] text-center font-bold text-stone-300 tracking-wider">Evasion Roll</span>
                {cooldowns.evasion > 0 && (
                  <div className="absolute inset-0 bg-black/85 flex items-center justify-center font-mono text-amber-400 font-bold text-xs">
                    {cooldowns.evasion}s
                  </div>
                )}
              </button>

              <button
                disabled={cooldowns.plunge > 0}
                onClick={() => castAbility('plunge')}
                className="relative bg-stone-950 border border-amber-900 rounded p-2 flex flex-col items-center group overflow-hidden transition-all hover:bg-stone-900 disabled:opacity-40 select-none active:scale-95"
              >
                <div className="w-9 h-9 bg-red-950 border border-red-600 rounded flex items-center justify-center mb-1 text-red-400">
                  <Sword className="w-5 h-5" />
                </div>
                <span className="text-[9px] text-center font-bold text-stone-300 tracking-wider">Plunge Strike</span>
                {cooldowns.plunge > 0 && (
                  <div className="absolute inset-0 bg-black/85 flex items-center justify-center font-mono text-amber-400 font-bold text-xs">
                    {cooldowns.plunge}s
                  </div>
                )}
              </button>

              <button
                disabled={cooldowns.gratitude > 0}
                onClick={() => castAbility('gratitude')}
                className="relative bg-stone-950 border border-amber-900 rounded p-2 flex flex-col items-center group overflow-hidden transition-all hover:bg-stone-900 disabled:opacity-40 select-none active:scale-95"
              >
                <div className="w-9 h-9 bg-emerald-950 border border-emerald-600 rounded flex items-center justify-center mb-1 text-emerald-400">
                  <Sparkles className="w-5 h-5 animate-pulse" />
                </div>
                <span className="text-[9px] text-center font-bold text-stone-300 tracking-wider">Gratitude</span>
                {cooldowns.gratitude > 0 && (
                  <div className="absolute inset-0 bg-black/85 flex items-center justify-center font-mono text-amber-400 font-bold text-xs">
                    {cooldowns.gratitude}s
                  </div>
                )}
              </button>
            </div>
            <p className="text-[9px] text-stone-500 mt-2.5 text-center">Spells automatically progress linked quest metrics instantly.</p>
          </div>
        </section>

        {/* COLUMN 2 & 3: MAIN TABS CONTAINER */}
        <section className="lg:col-span-8 flex flex-col gap-4">
          
          {/* TAB 1: QUEST LOG INDEX & parchment details (Default View) */}
          {activeTab === 'quests' && (
            <div className="grid grid-cols-1 md:grid-cols-12 gap-4 flex-grow">
              
              {/* QUEST INDEX PANEL */}
              <div className="md:col-span-5 bg-stone-900 border border-amber-950 rounded-lg p-3 shadow-xl max-h-[500px] overflow-y-auto">
                <div className="flex items-center justify-between border-b border-amber-950 pb-2 mb-3">
                  <h3 className="text-xs uppercase tracking-widest text-amber-500 font-black font-serif flex items-center gap-1.5">
                    <BookOpen className="w-4 h-4" /> Saturday Quest Log
                  </h3>
                  <button 
                    onClick={handleResetPresets}
                    className="text-[9px] font-bold uppercase tracking-wider text-amber-300 hover:text-white px-2 py-0.5 bg-amber-950/80 rounded border border-amber-900/40 transition"
                    title="Reload Initial Presets"
                  >
                    Reset List
                  </button>
                </div>
                
                {quests.length === 0 ? (
                  <div className="flex flex-col items-center justify-center py-12 text-center text-stone-500">
                    <Compass className="w-10 h-10 mb-2 opacity-30" />
                    <span className="text-xs font-serif italic">Quest Log Empty.</span>
                    <button 
                      onClick={() => setActiveTab('creator')} 
                      className="mt-3 text-xs bg-amber-900 text-amber-100 font-serif font-bold uppercase tracking-wider py-1 px-3 rounded hover:bg-amber-950 transition"
                    >
                      Forge a Quest
                    </button>
                  </div>
                ) : (
                  <div className="space-y-2">
                    {quests.map((quest) => {
                      const isSelected = quest.id === selectedQuestId;
                      
                      let colorClass = 'text-green-500 hover:text-green-400';
                      if (quest.difficulty === 'medium') colorClass = 'text-yellow-500 hover:text-yellow-400';
                      if (quest.difficulty === 'hard') colorClass = 'text-red-500 hover:text-red-400';

                      return (
                        <div key={quest.id} className="relative group">
                          <button
                            onClick={() => {
                              sfx.playClick();
                              setSelectedQuestId(quest.id);
                            }}
                            className={`w-full text-left p-2.5 rounded transition flex items-center justify-between border select-none ${
                              isSelected 
                                ? 'bg-amber-950/30 border-amber-700' 
                                : 'bg-stone-950/40 border-stone-850 hover:bg-stone-900'
                            }`}
                          >
                            <div>
                              <span className="text-[9px] uppercase font-black text-stone-400 block tracking-widest leading-none mb-1">
                                [{quest.category || "World Quest"}]
                              </span>
                              <span className={`text-sm font-serif font-bold tracking-wide ${colorClass}`}>
                                {quest.title}
                              </span>
                            </div>
                            <div className="flex items-center gap-1.5 shrink-0 ml-1">
                              {quest.completed && (
                                <CheckCircle2 className="w-4 h-4 text-emerald-500 shrink-0" />
                              )}
                            </div>
                          </button>
                          
                          {/* Quick delete button */}
                          <button
                            onClick={(e) => {
                              e.stopPropagation();
                              handleQuestDelete(quest.id);
                            }}
                            className="absolute right-2 top-2 p-1 text-stone-500 hover:text-red-500 opacity-0 group-hover:opacity-100 transition duration-200"
                            title="Delete Quest"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>

              {/* QUEST PARCHMENT DETAIL PANEL */}
              <div className="md:col-span-7 parchment-bg text-stone-900 rounded-lg p-5 pb-8 shadow-2xl relative min-h-[450px] flex flex-col justify-between overflow-hidden">
                <div className="absolute top-0 right-0 w-16 h-16 bg-gradient-to-bl from-stone-900 to-transparent pointer-events-none opacity-5 rounded-bl-3xl" />
                
                {selectedQuest ? (
                  <div className="flex flex-col gap-4 flex-grow justify-between">
                    <div className="flex flex-col gap-4">
                      {/* Title and category header */}
                      <div className="border-b border-stone-700/10 pb-2">
                        <span className="text-xs uppercase font-extrabold tracking-widest text-amber-800 font-serif leading-none">
                          {selectedQuest.category}
                        </span>
                        <h2 className="text-xl md:text-2xl font-fantasy font-black text-amber-950 leading-tight">
                          {selectedQuest.title}
                        </h2>
                      </div>

                      {/* Flavor Text */}
                      <p className="text-xs italic font-sans text-stone-750 border-l-2 border-amber-800/40 pl-3 py-1 bg-amber-900/5 rounded-r">
                        "{selectedQuest.flavor}"
                      </p>

                      {/* List of Objectives */}
                      <div>
                        <h3 className="text-xs font-black uppercase tracking-wider text-amber-950 border-b border-stone-750/10 pb-1 mb-2">
                          Quest Objectives
                        </h3>
                        <div className="space-y-3">
                          {selectedQuest.objectives.map((obj) => (
                            <div key={obj.id} className="flex items-start gap-2 text-sm text-stone-850">
                              {typeof obj.current !== 'undefined' ? (
                                // Numeric Incrementor Objective (eg: buy green bananas)
                                <div className="flex flex-col gap-1.5 w-full bg-amber-900/5 p-2 rounded border border-amber-900/10">
                                  <div className="flex justify-between items-center text-xs font-bold text-stone-800">
                                    <span>{obj.label}</span>
                                    <span className="font-mono text-stone-900 bg-amber-200/80 px-1.5 py-0.5 rounded border border-amber-800/20">{obj.current} / {obj.target}</span>
                                  </div>
                                  <div className="flex gap-1.5">
                                    <button
                                      disabled={obj.current === 0}
                                      onClick={() => handleObjectiveChange(selectedQuest.id, obj.id, -1)}
                                      className="bg-amber-900/90 text-amber-100 font-bold px-3 py-1 rounded hover:bg-amber-950 text-xs transition disabled:opacity-55 active:scale-95"
                                    >
                                      -
                                    </button>
                                    <button
                                      disabled={obj.current === obj.target}
                                      onClick={() => handleObjectiveChange(selectedQuest.id, obj.id, 1)}
                                      className="bg-amber-800 text-amber-100 font-bold px-3 py-1 rounded hover:bg-amber-950 text-xs transition flex-grow active:scale-95 disabled:opacity-55"
                                    >
                                      Gather Item (+20 XP)
                                    </button>
                                  </div>
                                </div>
                              ) : typeof obj.count !== 'undefined' ? (
                                // Infinitely Repeatable counter
                                <div className="flex flex-col gap-1.5 w-full bg-emerald-900/5 p-2 rounded border border-emerald-900/10">
                                  <div className="flex justify-between items-center text-xs font-bold text-stone-800">
                                    <span>{obj.label}</span>
                                    <span className="font-mono bg-emerald-200/80 text-emerald-950 px-1.5 py-0.5 rounded border border-emerald-800/20">
                                      Completed {obj.count} times
                                    </span>
                                  </div>
                                  <button
                                    onClick={() => handleObjectiveChange(selectedQuest.id, obj.id, 1)}
                                    className="w-full bg-emerald-800 hover:bg-emerald-950 text-white font-bold py-2 rounded text-xs transition shadow-md active:scale-95"
                                  >
                                    Perform Gratitude Re-Attunement
                                  </button>
                                </div>
                              ) : (
                                // Standard Checkbox Objective
                                <label className="flex items-start gap-3 cursor-pointer w-full select-none">
                                  <input 
                                    type="checkbox" 
                                    checked={obj.completed}
                                    onChange={(e) => handleObjectiveChange(selectedQuest.id, obj.id, e.target.checked)}
                                    className="mt-1 w-4 h-4 rounded border-amber-900 text-amber-900 focus:ring-amber-500"
                                  />
                                  <span className={obj.completed ? 'line-through text-stone-550 italic font-normal' : 'font-bold'}>
                                    {obj.label} {!obj.completed && <span className="text-[10px] text-amber-900 font-black ml-1">(Worth +30 XP)</span>}
                                  </span>
                                </label>
                              )}
                            </div>
                          ))}
                        </div>
                      </div>
                    </div>

                    {/* Footer reward block + claim button */}
                    <div className="flex flex-col gap-3 mt-4 pt-3 border-t border-stone-800/10">
                      
                      {/* Rewards Display */}
                      <div className="bg-amber-800/5 p-3 rounded-lg border border-amber-800/10 flex flex-col gap-1.5">
                        <h4 className="text-[10px] font-black uppercase tracking-wider text-amber-950">
                          Quest Completion Bonus
                        </h4>
                        <div className="flex flex-wrap gap-4 text-xs font-bold">
                          <div className="flex items-center gap-1 text-indigo-950">
                            <Sparkles className="w-3.5 h-3.5 text-indigo-700" />
                            <span>{selectedQuest.xpReward} XP</span>
                          </div>
                          <div className="flex items-center gap-1 text-amber-950">
                            <Coins className="w-3.5 h-3.5 text-amber-700" />
                            <span>{selectedQuest.goldReward}g</span>
                          </div>
                          {selectedQuest.itemReward && (
                            <div className="flex items-center gap-1 text-purple-950">
                              <Sparkle className="w-3.5 h-3.5 text-purple-700" />
                              <span>Loot: {selectedQuest.itemReward}</span>
                            </div>
                          )}
                        </div>
                      </div>

                      {/* Claim Button */}
                      <div>
                        {selectedQuest.repeatable ? (
                          <button
                            onClick={() => handleQuestClaim(selectedQuest.id)}
                            disabled={selectedQuest.objectives[0].count === 0}
                            className="w-full py-3 px-4 rounded text-center font-bold text-xs tracking-widest uppercase transition bg-emerald-800 text-amber-50 hover:bg-emerald-900 disabled:opacity-50 shadow-md active:scale-95 font-serif"
                          >
                            Absorb Blessing ({selectedQuest.objectives[0].count * selectedQuest.xpReward} XP)
                          </button>
                        ) : (
                          <button
                            onClick={() => handleQuestClaim(selectedQuest.id)}
                            disabled={!selectedQuest.objectives.every(o => o.completed) || selectedQuest.completed}
                            className={`w-full py-3 px-4 rounded text-center font-bold text-xs tracking-widest uppercase transition shadow-md active:scale-95 font-serif ${
                              selectedQuest.completed
                                ? 'bg-stone-300 text-stone-650 cursor-not-allowed border border-stone-400'
                                : selectedQuest.objectives.every(o => o.completed)
                                ? 'bg-amber-900 text-amber-100 hover:bg-amber-950 animate-pulse border-b-2 border-stone-950'
                                : 'bg-stone-300 text-stone-600 opacity-60 cursor-not-allowed border border-stone-400'
                            }`}
                          >
                            {selectedQuest.completed ? 'Quest Already Claimed' : 'Complete Quest'}
                          </button>
                        )}
                      </div>

                    </div>
                  </div>
                ) : (
                  <div className="flex flex-col items-center justify-center text-center h-full gap-2 py-20">
                    <Compass className="w-12 h-12 text-amber-800 opacity-40 animate-spin" />
                    <span className="text-sm font-serif font-black text-amber-900">Consult the Log to select an active trial.</span>
                  </div>
                )}
              </div>

            </div>
          )}

          {/* TAB 2: SHOP CATALOG */}
          {activeTab === 'shop' && (
            <div className="bg-stone-900 border border-amber-950 rounded-lg p-5 shadow-xl">
              <div className="flex justify-between items-center border-b border-amber-950 pb-3 mb-4">
                <div>
                  <h3 className="text-lg font-serif font-bold text-amber-400 uppercase tracking-wider flex items-center gap-1.5">
                    <ShoppingBag className="w-5 h-5" /> The Armory Merchant
                  </h3>
                  <p className="text-xs text-stone-400">Trade your chore-earned gold coins for weapons, armor, and custom cosmetics.</p>
                </div>
                <div className="flex items-center gap-1.5 bg-stone-950 px-3 py-1.5 rounded-full border border-amber-900">
                  <Coins className="w-4 h-4 text-amber-400" />
                  <span className="font-mono text-amber-300 font-bold">{charState.gold}g</span>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 max-h-[500px] overflow-y-auto pr-1">
                {MERCHANT_ITEMS.map((item) => {
                  const alreadyOwned = charState.inventory.includes(item.name);
                  
                  let rarityClass = 'text-stone-400';
                  let bgRarity = 'bg-stone-950/40 border-stone-850';
                  if (item.rarity === 'rare') {
                    rarityClass = 'text-sky-400';
                  } else if (item.rarity === 'epic') {
                    rarityClass = 'text-purple-400';
                    bgRarity = 'bg-stone-950/40 border-purple-950/40 glow-epic';
                  } else if (item.rarity === 'legendary') {
                    rarityClass = 'text-orange-400';
                    bgRarity = 'bg-stone-950/40 border-orange-950/40 glow-legendary';
                  }

                  return (
                    <div 
                      key={item.id}
                      className={`p-3 rounded-lg border flex flex-col justify-between gap-3 ${bgRarity}`}
                    >
                      <div>
                        <div className="flex justify-between items-start">
                          <span className={`text-sm font-serif font-bold tracking-wide ${rarityClass}`}>
                            {item.name}
                          </span>
                          <span className="text-[9px] uppercase font-bold tracking-widest text-stone-500">
                            [{item.type}]
                          </span>
                        </div>
                        <p className="text-xs text-stone-300 mt-1 italic leading-relaxed">
                          "{item.desc}"
                        </p>
                      </div>

                      <div className="flex justify-between items-center mt-2 pt-2 border-t border-stone-850">
                        <div className="flex items-center gap-1 font-mono text-amber-300 font-bold text-xs">
                          <Coins className="w-3.5 h-3.5 text-amber-500" />
                          <span>{item.cost}g</span>
                        </div>

                        {alreadyOwned ? (
                          <div className="text-[10px] text-emerald-400 font-bold uppercase tracking-wider flex items-center gap-1.5">
                            <CheckCircle2 className="w-3.5 h-3.5" /> Owned
                          </div>
                        ) : (
                          <button
                            onClick={() => handleBuyItem(item)}
                            className="bg-amber-900 text-amber-100 hover:bg-amber-950 text-xs font-serif font-bold uppercase tracking-wider py-1 px-3 rounded transition select-none active:scale-95"
                          >
                            Purchase
                          </button>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {/* TAB 3: QUEST CREATOR PANEL */}
          {activeTab === 'creator' && (
            <div className="bg-stone-900 border border-amber-950 rounded-lg p-5 shadow-xl">
              <h3 className="text-lg font-serif font-bold text-amber-400 uppercase tracking-wider flex items-center gap-1.5 border-b border-amber-950 pb-3 mb-4">
                <Sliders className="w-5 h-5" /> Quest Creator & AI Forge
              </h3>

              {/* AI FORGE ZONE */}
              <div className="bg-amber-950/20 border border-amber-900/30 rounded-lg p-4 mb-6">
                <h4 className="text-sm font-serif font-bold text-amber-300 flex items-center gap-1.5 mb-2 uppercase tracking-wide">
                  <Sparkles className="w-4 h-4 text-amber-400" /> The AI Quest Forge
                </h4>
                <p className="text-xs text-stone-400 mb-3">
                  Speak or type a list of chores. The AI Forge will automatically translate them into epic fantasy quests with sarcastic flavor text, rewards, and objectives.
                </p>

                {/* Input Text Area */}
                <div className="relative">
                  <textarea
                    value={aiInputText}
                    onChange={(e) => setAiInputText(e.target.value)}
                    placeholder="E.g., buy toilet paper, clean bathroom tub, drive to the grocery store..."
                    className="w-full h-24 bg-stone-950 border border-stone-800 rounded p-3 text-xs text-amber-100 focus:outline-none focus:border-amber-600 resize-none pr-12 font-sans"
                  />
                  {/* Microphone dictation button */}
                  <button
                    onClick={toggleListening}
                    className={`absolute right-3 bottom-3 p-2 rounded-full transition shadow-md ${
                      isListening 
                        ? 'bg-red-800 text-white animate-pulse' 
                        : 'bg-stone-800 text-stone-300 hover:text-white hover:bg-stone-700'
                    }`}
                    title="Toggle Speech Recognition Dictation"
                  >
                    {isListening ? <MicOff className="w-4 h-4" /> : <Mic className="w-4 h-4" />}
                  </button>
                </div>

                {isListening && (
                  <p className="text-[10px] text-red-400 mt-1 font-semibold animate-pulse flex items-center gap-1">
                    <span className="w-1.5 h-1.5 bg-red-500 rounded-full"></span> Listening to your voice transcript... speak now.
                  </p>
                )}

                <div className="flex justify-between items-center mt-3">
                  <span className="text-[10px] text-stone-400">
                    {!apiKey && "⚠️ No Gemini API Key in Settings. Will use Local Fallback parsing."}
                  </span>
                  <button
                    onClick={handleForgeQuests}
                    disabled={aiForging || !aiInputText.trim()}
                    className="bg-gradient-to-r from-amber-700 to-amber-900 hover:from-amber-600 hover:to-amber-800 text-amber-100 text-xs font-serif font-bold uppercase tracking-wider py-2 px-4 rounded border border-amber-600 transition disabled:opacity-50 flex items-center gap-1.5"
                  >
                    {aiForging ? (
                      <>
                        <Loader2 className="w-3.5 h-3.5 animate-spin" /> Forging...
                      </>
                    ) : (
                      <>
                        <Sparkle className="w-3.5 h-3.5" /> Forge Quests
                      </>
                    )}
                  </button>
                </div>
              </div>

              {/* MANUAL QUEST CREATOR */}
              <div className="border-t border-stone-850 pt-5">
                <h4 className="text-sm font-serif font-bold text-amber-300 mb-3 uppercase tracking-wide">
                  Manual Quest Inscriber
                </h4>
                
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs font-sans">
                  <div>
                    <label className="block text-stone-400 mb-1 font-bold">Quest Title</label>
                    <input
                      type="text"
                      value={creatorTitle}
                      onChange={(e) => setCreatorTitle(e.target.value)}
                      placeholder="e.g. Cleansing the Lawn Beast"
                      className="w-full bg-stone-950 border border-stone-800 rounded p-2 focus:outline-none focus:border-amber-600 text-amber-100"
                    />
                  </div>

                  <div>
                    <label className="block text-stone-400 mb-1 font-bold">Category</label>
                    <select
                      value={creatorCategory}
                      onChange={(e) => setCreatorCategory(e.target.value)}
                      className="w-full bg-stone-950 border border-stone-800 rounded p-2 focus:outline-none focus:border-amber-600 text-amber-100"
                    >
                      <option>World Quest</option>
                      <option>Campaign</option>
                      <option>Raid Objective</option>
                      <option>Dungeon Scenario</option>
                    </select>
                  </div>

                  <div>
                    <label className="block text-stone-400 mb-1 font-bold">Difficulty</label>
                    <select
                      value={creatorDifficulty}
                      onChange={(e) => setCreatorDifficulty(e.target.value)}
                      className="w-full bg-stone-950 border border-stone-800 rounded p-2 focus:outline-none focus:border-amber-600 text-amber-100"
                    >
                      <option value="easy">Easy (50 XP / 15g)</option>
                      <option value="medium">Medium (100 XP / 30g)</option>
                      <option value="hard">Hard (180 XP / 60g)</option>
                    </select>
                  </div>

                  <div>
                    <label className="block text-stone-400 mb-1 font-bold">Sarcastic Flavor Text</label>
                    <input
                      type="text"
                      value={creatorFlavor}
                      onChange={(e) => setCreatorFlavor(e.target.value)}
                      placeholder="e.g. Cut down the tall green blades before they swallow the house."
                      className="w-full bg-stone-950 border border-stone-800 rounded p-2 focus:outline-none focus:border-amber-600 text-amber-100"
                    />
                  </div>
                </div>

                <div className="mt-4 text-xs font-sans">
                  <label className="block text-stone-400 mb-1 font-bold">Objectives Checklist</label>
                  <div className="space-y-2">
                    {creatorObjectives.map((obj, i) => (
                      <div key={i} className="flex gap-2">
                        <input
                          type="text"
                          value={obj}
                          onChange={(e) => {
                            const copy = [...creatorObjectives];
                            copy[i] = e.target.value;
                            setCreatorObjectives(copy);
                          }}
                          placeholder={`Objective #${i + 1} description`}
                          className="flex-grow bg-stone-950 border border-stone-800 rounded p-2 focus:outline-none focus:border-amber-600 text-amber-100"
                        />
                        <button
                          onClick={() => {
                            if (creatorObjectives.length > 1) {
                              setCreatorObjectives(creatorObjectives.filter((_, idx) => idx !== i));
                            }
                          }}
                          className="p-2 bg-stone-800 text-stone-400 hover:text-red-400 rounded transition"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    ))}
                    <button
                      onClick={() => setCreatorObjectives([...creatorObjectives, ''])}
                      className="text-[10px] text-amber-300 hover:text-white font-bold flex items-center gap-1 mt-1"
                    >
                      <Plus className="w-3.5 h-3.5" /> Add Objective Row
                    </button>
                  </div>
                </div>

                <button
                  onClick={() => {
                    sfx.playClick();
                    if (!creatorTitle.trim()) {
                      alert("Please specify a quest title.");
                      return;
                    }
                    const validObjs = creatorObjectives.filter(o => o.trim().length > 0);
                    if (validObjs.length === 0) {
                      alert("Please provide at least one objective description.");
                      return;
                    }

                    let xp = 50;
                    let gold = 15;
                    if (creatorDifficulty === 'medium') { xp = 100; gold = 30; }
                    if (creatorDifficulty === 'hard') { xp = 180; gold = 60; }

                    const newQuest = {
                      id: `custom_${Date.now()}`,
                      title: creatorTitle,
                      category: creatorCategory,
                      difficulty: creatorDifficulty,
                      flavor: creatorFlavor || "A self-assigned domestic task.",
                      objectives: validObjs.map((label, idx) => ({ id: `obj_${idx}`, label, completed: false })),
                      xpReward: xp,
                      goldReward: gold,
                      itemReward: "Trinket of Cleanliness",
                      completed: false
                    };

                    const updatedQuests = [...quests, newQuest];
                    setQuests(updatedQuests);
                    setSelectedQuestId(newQuest.id);
                    sfx.playAccept();

                    // reset fields
                    setCreatorTitle('');
                    setCreatorFlavor('');
                    setCreatorObjectives(['']);
                    setActiveTab('quests');
                    saveStateToStorage(charState, updatedQuests);
                  }}
                  className="mt-5 w-full py-3 bg-amber-900 text-amber-100 hover:bg-amber-950 font-serif font-bold uppercase tracking-wider rounded transition shadow-md active:scale-95 text-xs"
                >
                  Inscribe Quest to Log
                </button>
              </div>

            </div>
          )}

          {/* TAB 4: SETTINGS PANEL */}
          {activeTab === 'settings' && (
            <div className="bg-stone-900 border border-amber-950 rounded-lg p-5 shadow-xl text-xs font-sans">
              <h3 className="text-lg font-serif font-bold text-amber-400 uppercase tracking-wider flex items-center gap-1.5 border-b border-amber-950 pb-3 mb-4">
                <Sliders className="w-5 h-5" /> Settings & API Integrations
              </h3>

              <div className="flex flex-col gap-5">
                {/* API Key Configuration */}
                <div className="bg-stone-950 border border-stone-850 rounded p-4">
                  <h4 className="text-sm font-serif font-bold text-amber-300 uppercase tracking-wide mb-1.5">
                    Gemini AI Integration
                  </h4>
                  <p className="text-stone-400 mb-3 leading-relaxed">
                    Enter a free **Gemini API Key** to power the AI Quest Forge. The key will be saved strictly locally in your browser storage (never sent to third parties) and is used directly for client-side fetches.
                  </p>
                  
                  <div className="flex gap-2">
                    <input
                      type="password"
                      placeholder="AIzaSy..."
                      value={apiKey}
                      onChange={(e) => setApiKey(e.target.value)}
                      className="flex-grow bg-stone-900 border border-stone-800 rounded p-2 text-amber-100 font-mono focus:outline-none focus:border-amber-600"
                    />
                    <button
                      onClick={handleSaveSettings}
                      className="bg-amber-900 text-amber-100 hover:bg-amber-950 font-bold px-4 py-2 rounded transition uppercase tracking-wider"
                    >
                      Save Key
                    </button>
                  </div>
                  <p className="text-[10px] text-stone-500 mt-2">
                    Don't have a key? You can generate one for free from the <a href="https://aistudio.google.com/" target="_blank" rel="noreferrer" className="text-amber-400 hover:underline">Google AI Studio portal</a> in 30 seconds.
                  </p>
                </div>

                {/* Reset Operations */}
                <div className="bg-stone-950 border border-stone-850 rounded p-4 flex flex-col gap-3">
                  <h4 className="text-sm font-serif font-bold text-red-400 uppercase tracking-wide mb-1">
                    System Maintenance
                  </h4>
                  
                  <div className="flex flex-wrap gap-3">
                    <button
                      onClick={handleClearAllQuests}
                      className="bg-stone-900 hover:bg-red-950 border border-stone-800 hover:border-red-900 text-stone-300 hover:text-red-200 font-bold px-4 py-2.5 rounded transition uppercase tracking-wider"
                    >
                      Clear All Quests
                    </button>

                    <button
                      onClick={handleResetPresets}
                      className="bg-stone-900 hover:bg-amber-950 border border-stone-800 hover:border-amber-900 text-stone-300 hover:text-amber-200 font-bold px-4 py-2.5 rounded transition uppercase tracking-wider"
                    >
                      Reload Preset Tasks
                    </button>

                    <button
                      onClick={handleResetGame}
                      className="bg-red-900 hover:bg-red-950 text-white font-bold px-4 py-2.5 rounded transition uppercase tracking-wider border-b-2 border-stone-950"
                    >
                      Reset Game Stats
                    </button>
                  </div>
                </div>

                {/* Connection status */}
                <div className="text-[10px] text-stone-500 text-center border-t border-stone-850 pt-4">
                  <p>Client App Id: <span className="font-mono text-stone-400">{appId}</span></p>
                  <p className="mt-1">Sync Service: {auth && auth.currentUser ? <span className="text-emerald-400 font-bold">Cloud Sync Connected ({auth.currentUser.uid.slice(0, 8)}...)</span> : <span className="text-stone-400">Offline Local Mode</span>}</p>
                </div>
              </div>
            </div>
          )}

        </section>

      </main>

      {/* MOBILE HUD TABS (Bottom nav tabs) */}
      <footer className="fixed bottom-0 left-0 right-0 z-40 bg-stone-900 border-t-2 border-amber-950 shadow-[0_-5px_15px_rgba(0,0,0,0.6)] py-2 px-1 flex md:hidden justify-around items-center select-none backdrop-blur-md">
        <button
          onClick={() => { sfx.playClick(); setActiveTab('quests'); }}
          className={`flex flex-col items-center gap-1 transition ${activeTab === 'quests' ? 'text-amber-400' : 'text-stone-400'}`}
        >
          <BookOpen className="w-5 h-5" />
          <span className="text-[10px] font-serif font-bold uppercase tracking-widest">Quests</span>
        </button>

        <button
          onClick={() => { sfx.playClick(); setActiveTab('character'); }}
          className={`flex flex-col items-center gap-1 transition ${activeTab === 'character' ? 'text-amber-400' : 'text-stone-400'}`}
        >
          <User className="w-5 h-5" />
          <span className="text-[10px] font-serif font-bold uppercase tracking-widest">Hero</span>
        </button>

        <button
          onClick={() => { sfx.playClick(); setActiveTab('shop'); }}
          className={`flex flex-col items-center gap-1 transition ${activeTab === 'shop' ? 'text-amber-400' : 'text-stone-400'}`}
        >
          <ShoppingBag className="w-5 h-5" />
          <span className="text-[10px] font-serif font-bold uppercase tracking-widest">Shop</span>
        </button>

        <button
          onClick={() => { sfx.playClick(); setActiveTab('creator'); }}
          className={`flex flex-col items-center gap-1 transition ${activeTab === 'creator' ? 'text-amber-400' : 'text-stone-400'}`}
        >
          <Sliders className="w-5 h-5" />
          <span className="text-[10px] font-serif font-bold uppercase tracking-widest">Forge</span>
        </button>

        <button
          onClick={() => { sfx.playClick(); setActiveTab('settings'); }}
          className={`flex flex-col items-center gap-1 transition ${activeTab === 'settings' ? 'text-amber-400' : 'text-stone-400'}`}
        >
          <Sliders className="w-5 h-5 rotate-90" />
          <span className="text-[10px] font-serif font-bold uppercase tracking-widest">Settings</span>
        </button>
      </footer>
      
    </div>
  );
}
