// Leaderboard System
class LeaderboardManager {
    constructor() {
        this.entries = [];
        this.localBestTimes = getFromStorage('ShadowForgeLeaderboard', {});
    }

    addEntry(playerName, track, time, mode = 'race') {
        const entry = {
            id: Math.random().toString(36).substr(2, 9),
            playerName: playerName,
            track: track,
            time: time,
            mode: mode,
            date: new Date().toISOString(),
            score: this.calculateScore(time, track)
        };

        this.entries.push(entry);
        this.entries.sort((a, b) => a.score - b.score);

        // Save locally
        this.saveBestTime(playerName, track, time);

        return entry;
    }

    calculateScore(time, track) {
        // Normalize time to score (lower is better)
        const timeInSeconds = time / 1000;
        const difficulty = CONFIG.TRACKS.find(t => t.name === track)?.difficulty || 'Medium';
        const difficultyMultiplier = {
            'Easy': 1.0,
            'Medium': 1.5,
            'Hard': 2.0
        }[difficulty] || 1.0;

        return timeInSeconds * difficultyMultiplier;
    }

    getBestTimes(track = null) {
        let filtered = this.entries;
        if (track) {
            filtered = filtered.filter(e => e.track === track);
        }
        return filtered.slice(0, 10);
    }

    getPlayerTimes(playerName) {
        return this.entries.filter(e => e.playerName === playerName).slice(0, 10);
    }

    saveBestTime(playerName, track, time) {
        const key = `${playerName}-${track}`;
        if (!this.localBestTimes[key] || time < this.localBestTimes[key]) {
            this.localBestTimes[key] = time;
            saveToStorage('ShadowForgeLeaderboard', this.localBestTimes);
        }
    }

    getBestTimeForTrack(playerName, track) {
        const key = `${playerName}-${track}`;
        return this.localBestTimes[key] || null;
    }

    clear() {
        this.entries = [];
    }

    exportToJSON() {
        return JSON.stringify(this.entries, null, 2);
    }

    importFromJSON(json) {
        try {
            const imported = JSON.parse(json);
            this.entries = imported;
            return true;
        } catch (error) {
            console.error('Failed to import leaderboard:', error);
            return false;
        }
    }
}

// Global leaderboard manager
let leaderboardManager = new LeaderboardManager();

// Performance tracking
class PerformanceTracker {
    constructor() {
        this.stats = {
            totalRaces: 0,
            totalWins: 0,
            totalSecondPlace: 0,
            totalThirdPlace: 0,
            averageFinishTime: 0,
            topSpeed: 0,
            totalDistance: 0,
            totalNitroUsed: 0
        };
    }

    recordRace(finishPosition, finishTime, car) {
        this.stats.totalRaces++;
        
        if (finishPosition === 1) {
            this.stats.totalWins++;
        } else if (finishPosition === 2) {
            this.stats.totalSecondPlace++;
        } else if (finishPosition === 3) {
            this.stats.totalThirdPlace++;
        }

        // Update averages
        this.stats.averageFinishTime = 
            (this.stats.averageFinishTime * (this.stats.totalRaces - 1) + finishTime) / this.stats.totalRaces;

        this.stats.topSpeed = Math.max(this.stats.topSpeed, car.carStats.topSpeed);
    }

    getWinRate() {
        if (this.stats.totalRaces === 0) return 0;
        return (this.stats.totalWins / this.stats.totalRaces * 100).toFixed(1);
    }

    getPodiumRate() {
        if (this.stats.totalRaces === 0) return 0;
        const podiums = this.stats.totalWins + this.stats.totalSecondPlace + this.stats.totalThirdPlace;
        return (podiums / this.stats.totalRaces * 100).toFixed(1);
    }

    getStats() {
        return this.stats;
    }

    reset() {
        this.stats = {
            totalRaces: 0,
            totalWins: 0,
            totalSecondPlace: 0,
            totalThirdPlace: 0,
            averageFinishTime: 0,
            topSpeed: 0,
            totalDistance: 0,
            totalNitroUsed: 0
        };
    }

    exportStats() {
        return JSON.stringify(this.stats, null, 2);
    }
}

let performanceTracker = new PerformanceTracker();

// Rankings system
class RankingSystem {
    constructor() {
        this.ranks = [
            { level: 1, name: 'Rookie', minScore: 0 },
            { level: 2, name: 'Driver', minScore: 100 },
            { level: 3, name: 'Pro', minScore: 300 },
            { level: 4, name: 'Expert', minScore: 600 },
            { level: 5, name: 'Elite', minScore: 1000 },
            { level: 6, name: 'Legend', minScore: 1500 }
        ];
    }

    calculateScore(stats) {
        let score = 0;
        score += stats.totalWins * 50;
        score += stats.totalSecondPlace * 30;
        score += stats.totalThirdPlace * 20;
        score += Math.floor(stats.averageFinishTime / 1000); // Bonus for fast times
        return score;
    }

    getRank(score) {
        let currentRank = this.ranks[0];
        for (const rank of this.ranks) {
            if (score >= rank.minScore) {
                currentRank = rank;
            } else {
                break;
            }
        }
        return currentRank;
    }

    getNextRank(score) {
        for (const rank of this.ranks) {
            if (score < rank.minScore) {
                return rank;
            }
        }
        return this.ranks[this.ranks.length - 1];
    }

    getProgressToNextRank(score) {
        const currentRank = this.getRank(score);
        const nextRank = this.getNextRank(score);

        if (currentRank.level === nextRank.level) {
            return 100; // Already at max rank
        }

        const progress = (score - currentRank.minScore) / (nextRank.minScore - currentRank.minScore);
        return Math.min(100, Math.max(0, progress * 100));
    }
}

let rankingSystem = new RankingSystem();

// Achievements system
class Achievement {
    constructor(id, name, description, icon) {
        this.id = id;
        this.name = name;
        this.description = description;
        this.icon = icon;
        this.unlocked = false;
        this.unlockedDate = null;
    }

    unlock() {
        if (!this.unlocked) {
            this.unlocked = true;
            this.unlockedDate = new Date();
        }
    }
}

class AchievementManager {
    constructor() {
        this.achievements = this.initializeAchievements();
    }

    initializeAchievements() {
        return [
            new Achievement('first_win', 'First Victory', 'Win your first race', '🏆'),
            new Achievement('speed_demon', 'Speed Demon', 'Reach max speed', '⚡'),
            new Achievement('drifter', 'Drifter', 'Complete a drift in a race', '🌊'),
            new Achievement('nitro_king', 'Nitro King', 'Use nitro 50 times', '🔥'),
            new Achievement('podium_3', 'Podium Finishes', 'Get 3 podium finishes', '🥇'),
            new Achievement('perfect_lap', 'Perfect Lap', 'Complete lap without damage', '✨'),
            new Achievement('collector', 'Car Collector', 'Unlock all car types', '🚗'),
            new Achievement('master_all', 'Master All Tracks', 'Win on all tracks', '🌍')
        ];
    }

    getAchievement(id) {
        return this.achievements.find(a => a.id === id);
    }

    unlockAchievement(id) {
        const achievement = this.getAchievement(id);
        if (achievement) {
            achievement.unlock();
            console.log(`🏆 Achievement Unlocked: ${achievement.name}`);
            return true;
        }
        return false;
    }

    getUnlockedCount() {
        return this.achievements.filter(a => a.unlocked).length;
    }

    getUnlockedAchievements() {
        return this.achievements.filter(a => a.unlocked);
    }
}

let achievementManager = new AchievementManager();
