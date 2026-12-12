import { initializeApp } from 'https://www.gstatic.com/firebasejs/13.4.0/firebase-app.js';
import { getAuth, signInAnonymously } from 'https://www.gstatic.com/firebasejs/13.4.0/firebase-auth.js';
import {
  doc, setDoc, getDocFromServer, collection, getDocs, getFirestore, limit, orderBy, query, where
} from 'https://www.gstatic.com/firebasejs/13.4.0/firebase-firestore.js';
import { firebaseConfig } from './firebase-config.js';

const app = initializeApp(firebaseConfig);
const auth = getAuth(app);
const db = getFirestore(app);
const ready = signInAnonymously(auth).then(({user}) => user);

function koreaPeriodKeys(now = Date.now()) {
  const seoul = new Date(now + 9 * 60 * 60 * 1000);
  const year = seoul.getUTCFullYear();
  const month = seoul.getUTCMonth();
  const day = seoul.getUTCDate();
  const dateKey = date => date.toISOString().slice(0, 10);
  const dayStart = Date.UTC(year, month, day);
  const mondayOffset = (seoul.getUTCDay() + 6) % 7;
  const weekStart = new Date(Date.UTC(year, month, day - mondayOffset));
  return {
    dayKey: `${year}-${String(month + 1).padStart(2, '0')}-${String(day).padStart(2, '0')}`,
    weekKey: dateKey(weekStart),
    monthKey: `${year}-${String(month + 1).padStart(2, '0')}`
  };
}

const leaderboard = {
  ready,
  getCurrentWeekKey() {
    return koreaPeriodKeys().weekKey;
  },
  async submitScore(record) {
    const user = await ready;
    const score = Math.max(0, Math.min(999999999, Math.floor(Number(record.score) || 0)));
    const nickname = String(record.nickname || '').trim().replace(/\s+/g, ' ').slice(0, 16);
    if (!nickname) throw new Error('닉네임이 비어 있어 점수를 저장하지 못했습니다.');
    const createdAtMs = record.createdAt;
    const keys = koreaPeriodKeys(createdAtMs);
    const isCustom = record.gameMode === 'custom';
    const scoreRecord = {
      uid: user.uid,
      nickname,
      score,
      createdAtMs,
      ...keys
    };
    if (isCustom) scoreRecord.settings = record.settings;
    // A retry after an interrupted acknowledgement must not create a second score.
    const ref = doc(db, isCustom ? 'leaderboard-custom' : 'leaderboard', record.id);
    try {
      await setDoc(ref, scoreRecord);
    } catch (error) {
      if (error.code !== 'permission-denied') throw error;
      const existing = (await getDocFromServer(ref)).data();
      if (existing?.uid !== user.uid || existing.createdAtMs !== createdAtMs ||
          existing.score !== score || existing.nickname !== nickname) throw error;
    }
  },
  async getScores(period, mode = 'original') {
    await ready;
    const field = {day: 'dayKey', week: 'weekKey', month: 'monthKey'}[period];
    if (!field || !['original','custom'].includes(mode)) throw new Error('랭킹 조건이 올바르지 않습니다.');
    const periodKey = koreaPeriodKeys()[field];
    const scoresQuery = query(
      collection(db, mode === 'custom' ? 'leaderboard-custom' : 'leaderboard'),
      where(field, '==', periodKey),
      orderBy('score', 'desc'),
      limit(50)
    );
    const snapshot = await getDocs(scoresQuery);
    return snapshot.docs
      .map(doc => {
        const data = doc.data();
        return {id: doc.id, uid: data.uid || doc.id, nickname: data.nickname, score: data.score, createdAt: data.createdAtMs, gameMode: mode, settings: data.settings || null};
      })
      .filter(record => typeof record.nickname === 'string' && Number.isFinite(record.score));
  }
};

window.fruitPopLeaderboard = leaderboard;
window.dispatchEvent(new Event('fruit-pop-leaderboard-ready'));
ready.catch(error => console.warn('Fruit Pop Firebase 초기화에 실패했습니다.', error));
