import { db } from "../firebase";
import { doc, getDoc, updateDoc, arrayUnion } from "firebase/firestore";
import { toast } from "sonner";

const XP_LEVEL_BASE = 100;
const XP_LEVEL_MULTIPLIER = 1.5;

export const XP_ACTIONS = {
  CHECK_AQI: { xp: 20, label: "Checked Air Quality", taskKey: "checkAQI" },
  CHECK_WATER: { xp: 20, label: "Checked Water Quality", taskKey: "checkWater" },
  HEALTH_CHECKUP: { xp: 50, label: "Completed Health Checkup", taskKey: "healthCheckup" },
  DAILY_LOGIN: { xp: 10, label: "Daily Login", taskKey: null },
  UPGRADE_PREMIUM: { xp: 200, label: "Became a Premium Member", taskKey: null },
};

export const awardXP = async (userId, action) => {
  if (!userId) return;

  const userRef = doc(db, "users", userId);
  const userSnap = await getDoc(userRef);

  if (!userSnap.exists()) return;

  const userData = userSnap.data();
  const today = new Date().toISOString().split('T')[0];
  
  // Check if daily task already completed
  if (action.taskKey && userData.dailyTasks?.[action.taskKey] && userData.dailyTasks?.lastReset === today) {
    return; // Already awarded for today
  }

  let { xp, level, totalXp, dailyTasks } = userData;
  xp = (xp || 0) + action.xp;
  totalXp = (totalXp || 0) + action.xp;

  // Handle Level Up
  let leveledUp = false;
  const xpNeeded = Math.floor(XP_LEVEL_BASE * Math.pow(level || 1, XP_LEVEL_MULTIPLIER));
  
  if (xp >= xpNeeded) {
    xp -= xpNeeded;
    level = (level || 1) + 1;
    leveledUp = true;
  }

  // Update Daily Tasks
  const updatedDailyTasks = { ...dailyTasks };
  if (action.taskKey) {
    updatedDailyTasks[action.taskKey] = true;
    updatedDailyTasks.lastReset = today;
  }

  await updateDoc(userRef, {
    xp,
    level,
    totalXp,
    dailyTasks: updatedDailyTasks
  });

  toast.success(`+${action.xp} XP: ${action.label}`);
  if (leveledUp) {
    toast.success(`LEVEL UP! You are now level ${level}`, {
      description: "Keep up the great work for a safer environment!",
      duration: 5000,
    });
  }

  return { xp, level, leveledUp };
};

export const getXpToNextLevel = (level) => {
  return Math.floor(XP_LEVEL_BASE * Math.pow(level, XP_LEVEL_MULTIPLIER));
};
