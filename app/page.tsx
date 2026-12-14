'use client';

import React, { useEffect, useState, useMemo } from 'react';
import { supabase } from '../lib/supabase';
import {
  PlusCircle,
  LogIn,
  UserPlus,
  LogOut,
  ShieldCheck,
  Trash2,
  CheckCircle,
  XCircle,
  Swords,
  Users,
  Award,
  Clock,
  Flame,
  Target,
  Star,
  Camera,
  Trophy,
  Scale,
  Download,
  History,
} from 'lucide-react';

type Profile = {
  id: string;
  full_name: string;
  efootball_id: string | null;
  avatar_url: string | null;
  is_admin: boolean;
};

type Match = {
  id: string;
  player1_id: string;
  player2_id: string;
  player1_score: number;
  player2_score: number;
  competition: string;
  status: 'pending' | 'approved' | 'rejected';
  created_at: string;
};

type Tournament = {
  id: string;
  title: string;
  format: string;
  round_name: string;
  status: string;
  champion_name: string | null;
};

type FormItem = {
  result: 'W' | 'D' | 'L';
  summary: string;
};

type StandingRow = {
  id: string;
  name: string;
  efootballId: string;
  avatarUrl: string | null;
  mp: number;
  w: number;
  d: number;
  l: number;
  gf: number;
  ga: number;
  gd: number;
  pts: number;
  winRatio: number;
  perfScore: number;
  winPossibility: number;
  last5Form: FormItem[];
};

export default function EspanolFuriousEFC() {
  const [user, setUser] = useState<any>(null);
  const [currentProfile, setCurrentProfile] = useState<Profile | null>(null);
  const [profiles, setProfiles] = useState<Profile[]>([]);
  const [matches, setMatches] = useState<Match[]>([]);
  const [tournaments, setTournaments] = useState<Tournament[]>([]);
  const [loading, setLoading] = useState(true);

  const [activeTab, setActiveTab] = useState<
    'standings' | 'leaders' | 'h2h' | 'tournaments' | 'matches' | 'submit' | 'profile' | 'auth' | 'admin'
  >('standings');

  // Auth States
  const [isSignUp, setIsSignUp] = useState(false);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [fullName, setFullName] = useState('');
  const [efootballId, setEfootballId] = useState('');
  const [authMessage, setAuthMessage] = useState('');

  // Forgot Password & Gmail OTP Verification States
  const [showForgotPassword, setShowForgotPassword] = useState(false);
  const [resetStep, setResetStep] = useState<'email' | 'verify'>('email');
  const [resetEmail, setResetEmail] = useState('');
  const [otpCode, setOtpCode] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [resetMessage, setResetMessage] = useState('');
  const [resetLoading, setResetLoading] = useState(false);

  // Match Submit States
  const [opponentId, setOpponentId] = useState('');
  const [myScore, setMyScore] = useState('0');
  const [opponentScore, setOpponentScore] = useState('0');
  const [competition, setCompetition] = useState('League');
  const [submitMessage, setSubmitMessage] = useState('');

  // Head-to-Head States
  const [h2hPlayerA, setH2hPlayerA] = useState('');
  const [h2hPlayerB, setH2hPlayerB] = useState('');

  // Individual Player Match History Modal State
  const [selectedHistoryPlayerId, setSelectedHistoryPlayerId] = useState<string | null>(null);

  // Tournament Creation States (Admin)
  const [tourneyTitle, setTourneyTitle] = useState('');
  const [tourneyFormat, setTourneyFormat] = useState('UCL (Group + Knockout)');
  const [tourneyRound, setTourneyRound] = useState('Group Stage');

  // Profile Photo Upload State
  const [photoMsg, setPhotoMsg] = useState('');

  // Match Poster Generator States
  const [posterMatch, setPosterMatch] = useState<Match | null>(null);
  const [posterCaption, setPosterCaption] = useState('');
  const [posterDataUrl, setPosterDataUrl] = useState('');

  // PWA Install App States & Prompt Listener
  const [deferredPrompt, setDeferredPrompt] = useState<any>(null);
  const [isAppInstalled, setIsAppInstalled] = useState(false);
  const [showInstallGuide, setShowInstallGuide] = useState(false);

  useEffect(() => {
    if (typeof window !== 'undefined') {
      const standalone =
        window.matchMedia('(display-mode: standalone)').matches ||
        (window.navigator as any).standalone === true;
      if (standalone) {
        setIsAppInstalled(true);
      }
    }

    const handleBeforeInstallPrompt = (e: any) => {
      e.preventDefault();
      setDeferredPrompt(e);
    };

    const handleAppInstalled = () => {
      setIsAppInstalled(true);
      setDeferredPrompt(null);
      setShowInstallGuide(false);
    };

    window.addEventListener('beforeinstallprompt', handleBeforeInstallPrompt);
    window.addEventListener('appinstalled', handleAppInstalled);

    return () => {
      window.removeEventListener('beforeinstallprompt', handleBeforeInstallPrompt);
      window.removeEventListener('appinstalled', handleAppInstalled);
    };
  }, []);

  const handleInstallAppClick = async () => {
    if (deferredPrompt) {
      deferredPrompt.prompt();
      const choiceResult = await deferredPrompt.userChoice;
      if (choiceResult?.outcome === 'accepted') {
        setDeferredPrompt(null);
        setIsAppInstalled(true);
      }
    } else {
      setShowInstallGuide(true);
    }
  };

  const fetchAllData = async () => {
    setLoading(true);
    const { data: sessionData } = await supabase.auth.getSession();
    const loggedUser = sessionData?.session?.user ?? null;
    setUser(loggedUser);

    const { data: profilesData } = await supabase.from('profiles').select('*');
    const allProfiles: Profile[] = profilesData || [];
    setProfiles(allProfiles);

    if (loggedUser) {
      const me = allProfiles.find((p) => p.id === loggedUser.id) || null;
      setCurrentProfile(me);
    } else {
      setCurrentProfile(null);
    }

    const { data: matchesData } = await supabase
      .from('matches')
      .select('*')
      .order('created_at', { ascending: false });
    setMatches(matchesData || []);

    const { data: tourneyData } = await supabase
      .from('tournaments')
      .select('*')
      .order('created_at', { ascending: false });
    const loadedTourneys: Tournament[] = tourneyData || [];
    setTournaments(loadedTourneys);

    if (loadedTourneys.length > 0) {
      setCompetition((prev) => (prev === 'League' || !prev ? loadedTourneys[0].title : prev));
    }

    setLoading(false);
  };

  useEffect(() => {
    fetchAllData();
  }, []);

  const approvedMatches = useMemo(
    () => matches.filter((m) => m.status === 'approved'),
    [matches]
  );

  const pendingMatches = useMemo(
    () => matches.filter((m) => m.status === 'pending'),
    [matches]
  );

  const getPlayer = (id: string) => profiles.find((p) => p.id === id);
  const getPlayerName = (id: string) => getPlayer(id)?.full_name || 'Unknown Player';

  const getFunnyPosterHeadline = (
    winnerName: string,
    loserName: string,
    winGoals: number,
    loseGoals: number
  ) => {
    const w = winnerName.trim().toLowerCase();
    const l = loserName.trim().toLowerCase();

    const isNiyonWinner = w.includes('niyon');
    const isArafatLoser = l.includes('arafat') || l.includes('yeasin');

    const isArafatWinner = w.includes('arafat') || w.includes('yeasin');
    const isNiyonLoser = l.includes('niyon');

    if (isNiyonWinner && isArafatLoser) {
      return `👑 পিতা পুত্রকে হারিয়ে দিলো! Niyon ${winGoals}-${loseGoals} গোলে Yeasin Arafat-কে হারিয়ে বুঝিয়ে দিলো বাপ বাপই হয়!`;
    }

    if (isArafatWinner && isNiyonLoser) {
      return `🔥 পুত্র পিতাকে হারিয়ে দিলো! Yeasin Arafat ${winGoals}-${loseGoals} গোলে Niyon-কে হারিয়ে দারুণ চমক দেখালো!`;
    }

    const diff = winGoals - loseGoals;
    if (loseGoals === 0 && winGoals >= 5) {
      return `💀 ধ্বংসলীলা! ${loserName}-কে ${winGoals}-${loseGoals} গোলে ভরে দিয়ে মাঠ ছাড়লো ${winnerName}!`;
    }
    if (diff >= 4) {
      return `🔥 উড়িয়ে দিলো! ${loserName}-কে বিধ্বস্ত করে রাজকীয় জয় ছিনিয়ে নিলো ${winnerName}!`;
    }
    if (winGoals >= 6) {
      return `⚡ গোলবন্যা! প্রতিপক্ষ ${loserName}-কে নিয়ে রীতিমতো ছেলেখেলা করলো ${winnerName}!`;
    }
    return `👑 একতরফা তাণ্ডব! ${loserName}-কে হারিয়ে নিজেদের শক্তি দেখালো ${winnerName}!`;
  };

  const generateMatchPoster = async (match: Match, customCaption?: string) => {
    const p1 = getPlayer(match.player1_id);
    const p2 = getPlayer(match.player2_id);
    const p1Name = p1?.full_name || 'Player 1';
    const p2Name = p2?.full_name || 'Player 2';

    const p1Won = match.player1_score > match.player2_score;
    const winnerName = p1Won ? p1Name : p2Name;
    const loserName = p1Won ? p2Name : p1Name;
    const winGoals = p1Won ? match.player1_score : match.player2_score;
    const loseGoals = p1Won ? match.player2_score : match.player1_score;

    const captionToUse =
      customCaption !== undefined
        ? customCaption
        : getFunnyPosterHeadline(winnerName, loserName, winGoals, loseGoals);

    setPosterMatch(match);
    setPosterCaption(captionToUse);

    const canvas = document.createElement('canvas');
    canvas.width = 1080;
    canvas.height = 1080;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const bgGrad = ctx.createLinearGradient(0, 0, 1080, 1080);
    bgGrad.addColorStop(0, '#1f060a');
    bgGrad.addColorStop(0.5, '#0c0e1a');
    bgGrad.addColorStop(1, '#261704');
    ctx.fillStyle = bgGrad;
    ctx.fillRect(0, 0, 1080, 1080);

    ctx.strokeStyle = '#f59e0b';
    ctx.lineWidth = 10;
    ctx.strokeRect(30, 30, 1020, 1020);

    ctx.fillStyle = '#fbbf24';
    ctx.font = 'bold 42px sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('ESPANOL FURIOUS EFC', 540, 110);

    ctx.fillStyle = '#cbd5e1';
    ctx.font = 'bold 24px sans-serif';
    ctx.fillText(`OFFICIAL MATCHDAY POSTER • ${(match.competition || 'LEAGUE').toUpperCase()}`, 540, 152);

    const drawPlayerCircle = (imgUrl: string | null | undefined, name: string, cx: number, cy: number, isWinner: boolean) => {
      return new Promise<void>((resolve) => {
        const radius = 125;
        ctx.save();
        ctx.beginPath();
        ctx.arc(cx, cy, radius + 8, 0, Math.PI * 2);
        ctx.fillStyle = isWinner ? '#f59e0b' : '#475569';
        ctx.fill();

        ctx.beginPath();
        ctx.arc(cx, cy, radius, 0, Math.PI * 2);
        ctx.clip();

        if (imgUrl) {
          const img = new Image();
          img.crossOrigin = 'anonymous';
          img.onload = () => {
            ctx.drawImage(img, cx - radius, cy - radius, radius * 2, radius * 2);
            ctx.restore();
            resolve();
          };
          img.onerror = () => {
            ctx.fillStyle = isWinner ? '#991b1b' : '#1e293b';
            ctx.fillRect(cx - radius, cy - radius, radius * 2, radius * 2);
            ctx.fillStyle = '#ffffff';
            ctx.font = 'bold 90px sans-serif';
            ctx.textAlign = 'center';
            ctx.fillText(name.charAt(0).toUpperCase(), cx, cy + 32);
            ctx.restore();
            resolve();
          };
          img.src = imgUrl;
        } else {
          ctx.fillStyle = isWinner ? '#991b1b' : '#1e293b';
          ctx.fillRect(cx - radius, cy - radius, radius * 2, radius * 2);
          ctx.fillStyle = '#ffffff';
          ctx.font = 'bold 90px sans-serif';
          ctx.textAlign = 'center';
          ctx.fillText(name.charAt(0).toUpperCase(), cx, cy + 32);
          ctx.restore();
          resolve();
        }
      });
    };

    await drawPlayerCircle(p1?.avatar_url, p1Name, 260, 380, p1Won);
    await drawPlayerCircle(p2?.avatar_url, p2Name, 820, 380, !p1Won);

    ctx.fillStyle = '#10b981';
    ctx.font = 'bold 24px sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('👑 WINNER', p1Won ? 260 : 820, 225);

    ctx.fillStyle = '#ffffff';
    ctx.font = 'bold 115px sans-serif';
    ctx.fillText(`${match.player1_score} - ${match.player2_score}`, 540, 415);

    ctx.fillStyle = '#f59e0b';
    ctx.font = 'bold 26px sans-serif';
    ctx.fillText('FULL TIME', 540, 465);

    ctx.fillStyle = '#ffffff';
    ctx.font = 'bold 34px sans-serif';
    ctx.fillText(p1Name, 260, 565);
    ctx.fillText(p2Name, 820, 565);

    ctx.fillStyle = 'rgba(245, 158, 11, 0.14)';
    ctx.fillRect(75, 635, 930, 250);
    ctx.strokeStyle = 'rgba(245, 158, 11, 0.5)';
    ctx.lineWidth = 3;
    ctx.strokeRect(75, 635, 930, 250);

    ctx.fillStyle = '#fde68a';
    ctx.font = 'bold 38px sans-serif';
    const words = captionToUse.split(' ');
    let line = '';
    let y = 720;
    for (let i = 0; i < words.length; i++) {
      const testLine = line + words[i] + ' ';
      if (ctx.measureText(testLine).width > 860 && i > 0) {
        ctx.fillText(line.trim(), 540, y);
        line = words[i] + ' ';
        y += 54;
      } else {
        line = testLine;
      }
    }
    ctx.fillText(line.trim(), 540, y);

    ctx.fillStyle = '#94a3b8';
    ctx.font = 'bold 22px sans-serif';
    ctx.fillText('espanol-furious-efc.vercel.app • DOMINATION MODE', 540, 995);

    setPosterDataUrl(canvas.toDataURL('image/png'));
  };

  // Bangla Breaking News Ticker
  const breakingNewsList = useMemo(() => {
    const bigMatches = approvedMatches.filter(
      (m) => Math.abs(m.player1_score - m.player2_score) >= 3 || m.player1_score + m.player2_score >= 7
    );
    if (bigMatches.length === 0) {
      return [
        '🔥 ESPANOL FURIOUS EFC অফিসিয়াল ইন্টারনাল লিগ চলছে! ম্যাচ শেষে স্ক্রিনশট প্রুফ দিয়ে স্কোর সাবমিট করুন।',
      ];
    }
    return bigMatches.slice(0, 6).map((m) => {
      const p1 = getPlayerName(m.player1_id);
      const p2 = getPlayerName(m.player2_id);
      if (m.player1_score > m.player2_score) {
        return `🚨 ব্রেকিং: ${p1} ${m.player1_score}-${m.player2_score} গোলে উড়িয়ে দিলো ${p2}-কে! (${m.competition || 'League'})`;
      } else if (m.player2_score > m.player1_score) {
        return `🚨 ব্রেকিং: ${p2} ${m.player2_score}-${m.player1_score} গোলে বিধ্বস্ত করলো ${p1}-কে! (${m.competition || 'League'})`;
      }
      return `🔥 থ্রিলার ড্র: ${p1} বনাম ${p2} ম্যাচটি ${m.player1_score}-${m.player2_score} গোলে ড্র হয়েছে!`;
    });
  }, [approvedMatches, profiles]);

  // Premier League Standings + Win Ratio + Top Scorer + Performance Rating + Tournament Win Possibility % + Last 5 Form
  const standings: StandingRow[] = useMemo(() => {
    const map: Record<string, StandingRow> = {};

    profiles.forEach((p) => {
      map[p.id] = {
        id: p.id,
        name: p.full_name,
        efootballId: p.efootball_id || '-',
        avatarUrl: p.avatar_url,
        mp: 0,
        w: 0,
        d: 0,
        l: 0,
        gf: 0,
        ga: 0,
        gd: 0,
        pts: 0,
        winRatio: 0,
        perfScore: 0,
        winPossibility: 0,
        last5Form: [],
      };
    });

    // approvedMatches is ordered newest first (created_at desc)
    approvedMatches.forEach((m) => {
      const p1 = map[m.player1_id];
      const p2 = map[m.player2_id];
      if (!p1 || !p2) return;

      p1.mp += 1;
      p2.mp += 1;
      p1.gf += m.player1_score;
      p1.ga += m.player2_score;
      p2.gf += m.player2_score;
      p2.ga += m.player1_score;

      if (m.player1_score > m.player2_score) {
        p1.w += 1;
        p1.pts += 3;
        p2.l += 1;
        if (p1.last5Form.length < 5) {
          p1.last5Form.unshift({
            result: 'W',
            summary: `W ${m.player1_score}-${m.player2_score} vs ${p2.name}`,
          });
        }
        if (p2.last5Form.length < 5) {
          p2.last5Form.unshift({
            result: 'L',
            summary: `L ${m.player2_score}-${m.player1_score} vs ${p1.name}`,
          });
        }
      } else if (m.player1_score < m.player2_score) {
        p2.w += 1;
        p2.pts += 3;
        p1.l += 1;
        if (p2.last5Form.length < 5) {
          p2.last5Form.unshift({
            result: 'W',
            summary: `W ${m.player2_score}-${m.player1_score} vs ${p1.name}`,
          });
        }
        if (p1.last5Form.length < 5) {
          p1.last5Form.unshift({
            result: 'L',
            summary: `L ${m.player1_score}-${m.player2_score} vs ${p2.name}`,
          });
        }
      } else {
        p1.d += 1;
        p2.d += 1;
        p1.pts += 1;
        p2.pts += 1;
        if (p1.last5Form.length < 5) {
          p1.last5Form.unshift({
            result: 'D',
            summary: `D ${m.player1_score}-${m.player2_score} vs ${p2.name}`,
          });
        }
        if (p2.last5Form.length < 5) {
          p2.last5Form.unshift({
            result: 'D',
            summary: `D ${m.player2_score}-${m.player1_score} vs ${p1.name}`,
          });
        }
      }
    });

    const baseRows = Object.values(map)
      .map((row) => {
        const gd = row.gf - row.ga;
        const winRatio = row.mp > 0 ? Math.round((row.w / row.mp) * 100) : 0;
        const perfScore = row.pts * 3 + row.gf * 1.5 + gd;
        const rawStrength = Math.max(
          5,
          10 + row.pts * 4 + Math.max(0, perfScore) * 0.8 + (row.mp > 0 ? row.winRatio * 0.15 : 0)
        );
        return {
          ...row,
          gd,
          winRatio,
          perfScore: Math.round(perfScore * 10) / 10,
          rawStrength,
        };
      })
      .sort((a, b) => {
        if (b.pts !== a.pts) return b.pts - a.pts;
        if (b.gd !== a.gd) return b.gd - a.gd;
        if (b.gf !== a.gf) return b.gf - a.gf;
        return a.name.localeCompare(b.name);
      });

    const totalStrength = baseRows.reduce((sum, r) => sum + r.rawStrength, 0) || 1;
    let runningSum = 0;

    return baseRows.map((row, idx) => {
      let pct: number;
      if (idx === baseRows.length - 1) {
        pct = Math.max(0, Math.round((100 - runningSum) * 10) / 10);
      } else {
        pct = Math.round(((row.rawStrength / totalStrength) * 100) * 10) / 10;
        runningSum += pct;
      }
      const { rawStrength, ...cleanRow } = row;
      return { ...cleanRow, winPossibility: pct };
    });
  }, [profiles, approvedMatches]);

  // Individual Player Match History Data
  const selectedPlayerHistory = useMemo(() => {
    if (!selectedHistoryPlayerId) return null;
    const player = getPlayer(selectedHistoryPlayerId);
    if (!player) return null;

    const playerMatches = approvedMatches.filter(
      (m) => m.player1_id === selectedHistoryPlayerId || m.player2_id === selectedHistoryPlayerId
    );

    const opponentMap: Record<
      string,
      {
        opponentId: string;
        opponentName: string;
        opponentAvatar: string | null;
        played: number;
        wins: number;
        draws: number;
        losses: number;
        gf: number;
        ga: number;
      }
    > = {};

    playerMatches.forEach((m) => {
      const isP1 = m.player1_id === selectedHistoryPlayerId;
      const oppId = isP1 ? m.player2_id : m.player1_id;
      const myGoals = isP1 ? m.player1_score : m.player2_score;
      const oppGoals = isP1 ? m.player2_score : m.player1_score;

      if (!opponentMap[oppId]) {
        const oppProfile = getPlayer(oppId);
        opponentMap[oppId] = {
          opponentId: oppId,
          opponentName: oppProfile?.full_name || 'Unknown Player',
          opponentAvatar: oppProfile?.avatar_url || null,
          played: 0,
          wins: 0,
          draws: 0,
          losses: 0,
          gf: 0,
          ga: 0,
        };
      }

      const rec = opponentMap[oppId];
      rec.played += 1;
      rec.gf += myGoals;
      rec.ga += oppGoals;
      if (myGoals > oppGoals) rec.wins += 1;
      else if (myGoals < oppGoals) rec.losses += 1;
      else rec.draws += 1;
    });

    const opponentBreakdown = Object.values(opponentMap).sort((a, b) => b.played - a.played);

    return {
      player,
      playerMatches,
      opponentBreakdown,
    };
  }, [selectedHistoryPlayerId, approvedMatches, profiles]);

  const topScorers = useMemo(
    () => [...standings].sort((a, b) => b.gf - a.gf || b.winRatio - a.winRatio),
    [standings]
  );

  const topPerformers = useMemo(
    () => [...standings].sort((a, b) => b.perfScore - a.perfScore || b.winRatio - a.winRatio),
    [standings]
  );

  // Head-to-Head Stats
  const h2hStats = useMemo(() => {
    if (!h2hPlayerA || !h2hPlayerB || h2hPlayerA === h2hPlayerB) return null;
    const directMatches = approvedMatches.filter(
      (m) =>
        (m.player1_id === h2hPlayerA && m.player2_id === h2hPlayerB) ||
        (m.player1_id === h2hPlayerB && m.player2_id === h2hPlayerA)
    );
    let winsA = 0,
      winsB = 0,
      draws = 0,
      goalsA = 0,
      goalsB = 0;

    directMatches.forEach((m) => {
      const scoreA = m.player1_id === h2hPlayerA ? m.player1_score : m.player2_score;
      const scoreB = m.player1_id === h2hPlayerA ? m.player2_score : m.player1_score;
      goalsA += scoreA;
      goalsB += scoreB;
      if (scoreA > scoreB) winsA++;
      else if (scoreB > scoreA) winsB++;
      else draws++;
    });

    return { directMatches, winsA, winsB, draws, goalsA, goalsB };
  }, [h2hPlayerA, h2hPlayerB, approvedMatches]);

  // Sign Up / Sign In Handler
  const handleAuth = async (e: React.FormEvent) => {
    e.preventDefault();
    setAuthMessage('');

    if (isSignUp) {
      if (!fullName.trim()) {
        setAuthMessage('Please enter your Player Name.');
        return;
      }
      const { data, error } = await supabase.auth.signUp({ email, password });
      if (error) {
        setAuthMessage(error.message);
        return;
      }
      if (data.user) {
        const { error: profileError } = await supabase.from('profiles').insert({
          id: data.user.id,
          full_name: fullName.trim(),
          efootball_id: efootballId.trim() || null,
          is_admin: false,
        });
        if (profileError) {
          setAuthMessage(profileError.message);
          return;
        }
        await fetchAllData();
        setActiveTab('standings');
      }
    } else {
      const { error } = await supabase.auth.signInWithPassword({ email, password });
      if (error) {
        setAuthMessage(error.message);
        return;
      }
      await fetchAllData();
      setActiveTab('standings');
    }
  };

  // Step 1: Send Gmail Verification Code (OTP) for Password Reset
  const handleSendResetCode = async (e: React.FormEvent) => {
    e.preventDefault();
    setResetMessage('');
    const targetEmail = resetEmail.trim() || email.trim();
    if (!targetEmail) {
      setResetMessage('Please enter your Gmail address.');
      return;
    }

    setResetLoading(true);
    const { error } = await supabase.auth.resetPasswordForEmail(targetEmail);
    setResetLoading(false);

    if (error) {
      setResetMessage(error.message);
      return;
    }

    setResetEmail(targetEmail);
    setResetStep('verify');
    setResetMessage('Verification code sent to your Gmail! Check Inbox or Spam folder.');
  };

  // Step 2: Verify Gmail OTP Code & Set New Password
  const handleVerifyOtpAndResetPassword = async (e: React.FormEvent) => {
    e.preventDefault();
    setResetMessage('');

    if (!otpCode.trim()) {
      setResetMessage('Please enter the verification code from your Gmail.');
      return;
    }
    if (newPassword.length < 6) {
      setResetMessage('New password must be at least 6 characters.');
      return;
    }

    setResetLoading(true);
    const { error: verifyError } = await supabase.auth.verifyOtp({
      email: resetEmail.trim(),
      token: otpCode.trim(),
      type: 'recovery',
    });

    if (verifyError) {
      setResetLoading(false);
      setResetMessage('Invalid or expired code: ' + verifyError.message);
      return;
    }

    const { error: updateError } = await supabase.auth.updateUser({
      password: newPassword,
    });
    setResetLoading(false);

    if (updateError) {
      setResetMessage('Failed to update password: ' + updateError.message);
      return;
    }

    setResetMessage('Password updated successfully! Logging you in...');
    setOtpCode('');
    setNewPassword('');
    setShowForgotPassword(false);
    setResetStep('email');
    await fetchAllData();
    setActiveTab('standings');
  };

  const handleLogout = async () => {
    await supabase.auth.signOut();
    setUser(null);
    setCurrentProfile(null);
    setActiveTab('standings');
  };

  // Profile Picture Upload
  const handleAvatarUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file || !user) return;
    setPhotoMsg('Uploading photo...');

    const reader = new FileReader();
    reader.onload = (event) => {
      const img = new Image();
      img.onload = async () => {
        const canvas = document.createElement('canvas');
        const size = 200;
        canvas.width = size;
        canvas.height = size;
        const ctx = canvas.getContext('2d');
        if (!ctx) return;
        ctx.drawImage(img, 0, 0, size, size);
        const compressedDataUrl = canvas.toDataURL('image/jpeg', 0.8);

        const { error } = await supabase
          .from('profiles')
          .update({ avatar_url: compressedDataUrl })
          .eq('id', user.id);

        if (error) {
          setPhotoMsg('Failed to update photo: ' + error.message);
        } else {
          setPhotoMsg('Profile picture updated successfully!');
          await fetchAllData();
        }
      };
      img.src = event.target?.result as string;
    };
    reader.readAsDataURL(file);
  };

  // Submit Match Score (With Max 5 Matches Limit)
  const handleScoreSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitMessage('');
    if (!user) {
      setSubmitMessage('Please Sign In first to submit a score.');
      return;
    }
    if (!opponentId || opponentId === user.id) {
      setSubmitMessage('Please select a valid opponent.');
      return;
    }

    const pairMatchesCount = matches.filter(
      (m) =>
        m.status !== 'rejected' &&
        ((m.player1_id === user.id && m.player2_id === opponentId) ||
          (m.player1_id === opponentId && m.player2_id === user.id))
    ).length;

    if (pairMatchesCount >= 5) {
      setSubmitMessage(
        `⚠️ Limit Reached! You have already played the maximum 5 matches against ${getPlayerName(opponentId)}.`
      );
      return;
    }

    const s1 = parseInt(myScore, 10);
    const s2 = parseInt(opponentScore, 10);
    if (isNaN(s1) || isNaN(s2) || s1 < 0 || s2 < 0) {
      setSubmitMessage('Invalid score entered.');
      return;
    }

    const { error } = await supabase.from('matches').insert({
      player1_id: user.id,
      player2_id: opponentId,
      player1_score: s1,
      player2_score: s2,
      competition,
      status: 'pending',
      submitted_by: user.id,
    });

    if (error) {
      setSubmitMessage(error.message);
      return;
    }

    setSubmitMessage(
      `✅ Score submitted (${pairMatchesCount + 1}/5 matches vs this opponent)! Waiting for Admin approval.`
    );
    setMyScore('0');
    setOpponentScore('0');
    setOpponentId('');
    setCompetition(tournaments.length > 0 ? tournaments[0].title : 'League');
    await fetchAllData();
  };

  // Admin Actions
  const handleApproveMatch = async (matchId: string) => {
    const { error } = await supabase.from('matches').update({ status: 'approved' }).eq('id', matchId);
    if (!error) await fetchAllData();
  };

  const handleDeleteMatch = async (matchId: string) => {
    const { error } = await supabase.from('matches').delete().eq('id', matchId);
    if (!error) await fetchAllData();
  };

  const handleCreateTournament = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!tourneyTitle.trim()) return;
    const { error } = await supabase.from('tournaments').insert({
      title: tourneyTitle.trim(),
      format: tourneyFormat,
      round_name: tourneyRound,
      status: 'Active',
    });
    if (!error) {
      setTourneyTitle('');
      await fetchAllData();
    }
  };

  const handleUpdateTournamentRound = async (id: string, newRound: string) => {
    await supabase.from('tournaments').update({ round_name: newRound }).eq('id', id);
    await fetchAllData();
  };

  const PlayerAvatar = ({ name, url, size = 'w-9 h-9' }: { name: string; url?: string | null; size?: string }) => (
    <div
      className={`${size} rounded-full overflow-hidden border border-amber-400/60 bg-gradient-to-br from-red-800 to-amber-600 flex items-center justify-center font-extrabold text-white shrink-0`}
    >
      {url ? (
        <img src={url} alt={name} className="w-full h-full object-cover" />
      ) : (
        <span>{name.charAt(0).toUpperCase()}</span>
      )}
    </div>
  );

  return (
    <div className="min-h-screen bg-[#09090f] text-slate-100">
      {/* BREAKING NEWS TICKER */}
      <div className="bg-gradient-to-r from-red-700 via-amber-600 to-red-700 text-white py-2 px-4 border-b border-amber-300/30 overflow-hidden">
        <style>{`
          @keyframes efcTicker {
            0% { transform: translateX(0%); }
            100% { transform: translateX(-50%); }
          }
          .efc-ticker-track {
            display: inline-flex;
            width: max-content;
            animation: efcTicker 28s linear infinite;
          }
          .efc-ticker-track:hover {
            animation-play-state: paused;
          }
        `}</style>
        <div className="max-w-7xl mx-auto flex items-center gap-3 text-xs sm:text-sm font-bold">
          <span className="bg-black/80 text-amber-400 px-2.5 py-0.5 rounded uppercase tracking-wider flex items-center gap-1 shrink-0 z-10">
            <Flame className="w-3.5 h-3.5 text-red-500" /> LIVE NEWS
          </span>
          <div className="overflow-hidden whitespace-nowrap flex-1">
            <div className="efc-ticker-track">
              <span className="pr-12">{breakingNewsList.join('  ★★★  ')}</span>
              <span className="pr-12" aria-hidden="true">
                {breakingNewsList.join('  ★★★  ')}
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* HEADER BANNER */}
      <header className="bg-gradient-to-r from-[#2b090d] via-[#12131f] to-[#2e1c05] border-b border-amber-500/30 shadow-2xl">
        <div className="max-w-7xl mx-auto px-4 py-5 flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-4">
            <img
              src="/club-logo.png"
              alt="Espanol Furious EFC"
              className="w-16 h-16 rounded-2xl object-contain border-2 border-amber-400 bg-black/50 p-1 shadow-lg shadow-amber-500/20 shrink-0"
            />
            <div>
              <h1
                style={{ fontFamily: 'var(--font-oswald), sans-serif' }}
                className="text-3xl sm:text-4xl font-bold tracking-wider uppercase text-transparent bg-clip-text bg-gradient-to-r from-white via-amber-200 to-amber-500"
              >
                ESPANOL FURIOUS EFC
              </h1>
              <p className="text-xs sm:text-sm text-amber-300/90 font-medium tracking-wide">
                OFFICIAL INTERNAL eFOOTBALL LEAGUE • PREMIER STANDINGS & TOURNAMENTS
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-center gap-2.5">
            {!isAppInstalled && (
              <button
                type="button"
                onClick={handleInstallAppClick}
                className="flex items-center gap-2 bg-gradient-to-r from-emerald-500 to-teal-400 hover:from-emerald-400 hover:to-teal-300 text-slate-950 font-extrabold px-4 py-2.5 rounded-xl transition shadow-lg shadow-emerald-500/20 text-xs sm:text-sm"
              >
                <Download className="w-4 h-4" />
                Install App
              </button>
            )}

            {currentProfile ? (
              <div className="flex items-center gap-3 bg-black/60 border border-amber-500/30 px-3.5 py-2 rounded-2xl">
                <PlayerAvatar name={currentProfile.full_name} url={currentProfile.avatar_url} />
                <div className="text-left">
                  <p className="text-sm font-bold text-amber-400 flex items-center gap-1">
                    {currentProfile.full_name}
                    {currentProfile.is_admin && <ShieldCheck className="w-4 h-4 text-emerald-400" />}
                  </p>
                  <button
                    onClick={() => setActiveTab('profile')}
                    className="text-[11px] text-slate-300 hover:text-amber-300 underline"
                  >
                    Edit Photo / ID
                  </button>
                </div>
                <button
                  onClick={handleLogout}
                  className="bg-red-600/20 hover:bg-red-600 text-red-300 hover:text-white p-2 rounded-xl transition"
                  title="Sign Out"
                >
                  <LogOut className="w-4 h-4" />
                </button>
              </div>
            ) : (
              <button
                onClick={() => {
                  setShowForgotPassword(false);
                  setResetStep('email');
                  setActiveTab('auth');
                }}
                className="flex items-center gap-2 bg-gradient-to-r from-amber-500 to-yellow-400 hover:from-amber-400 hover:to-yellow-300 text-slate-950 font-extrabold px-5 py-2.5 rounded-xl transition shadow-lg shadow-amber-500/20 text-xs sm:text-sm"
              >
                <LogIn className="w-4 h-4" />
                Player Sign In / Register
              </button>
            )}
          </div>
        </div>

        {/* NAVIGATION BAR */}
        <nav className="max-w-7xl mx-auto px-4 flex gap-2 overflow-x-auto pb-3">
          {[
            { id: 'standings', label: 'Standings', icon: Award },
            { id: 'leaders', label: 'Top Scorers & Performers', icon: Target },
            { id: 'h2h', label: 'Head-to-Head', icon: Scale },
            { id: 'tournaments', label: 'Tournaments (UCL/Cup)', icon: Trophy },
            { id: 'matches', label: `Matches (${approvedMatches.length})`, icon: Swords },
            { id: 'submit', label: 'Submit Score', icon: PlusCircle },
          ].map((tab) => {
            const Icon = tab.icon;
            return (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id as any)}
                className={`flex items-center gap-2 px-4 py-2 rounded-xl text-xs sm:text-sm font-bold whitespace-nowrap transition ${
                  activeTab === tab.id
                    ? 'bg-gradient-to-r from-red-600 to-amber-500 text-white shadow-md'
                    : 'bg-white/5 text-slate-300 hover:bg-white/10'
                }`}
              >
                <Icon className="w-4 h-4" /> {tab.label}
              </button>
            );
          })}

          {currentProfile?.is_admin && (
            <button
              onClick={() => setActiveTab('admin')}
              className={`flex items-center gap-2 px-4 py-2 rounded-xl text-xs sm:text-sm font-bold whitespace-nowrap transition ${
                activeTab === 'admin'
                  ? 'bg-emerald-500 text-slate-950'
                  : 'bg-emerald-500/15 text-emerald-400 border border-emerald-500/30'
              }`}
            >
              <ShieldCheck className="w-4 h-4" /> Admin Panel
              {pendingMatches.length > 0 && (
                <span className="bg-amber-400 text-slate-950 text-xs font-extrabold px-2 py-0.5 rounded-full">
                  {pendingMatches.length}
                </span>
              )}
            </button>
          )}
        </nav>

        {/* INSTALL APP MANUAL GUIDE MODAL */}
        {showInstallGuide && (
          <div className="fixed inset-0 z-50 bg-black/85 flex items-center justify-center p-4">
            <div className="bg-[#12131f] border border-emerald-500/40 rounded-2xl max-w-sm w-full p-5 space-y-4 shadow-2xl">
              <div className="flex items-center justify-between">
                <h3 className="text-lg font-extrabold text-emerald-400 flex items-center gap-2">
                  <Download className="w-5 h-5" /> Install EFC App
                </h3>
                <button
                  type="button"
                  onClick={() => setShowInstallGuide(false)}
                  className="text-slate-400 hover:text-white text-sm font-bold"
                >
                  ✕
                </button>
              </div>
              <div className="text-xs text-slate-300 space-y-2.5 leading-relaxed">
                <p>
                  <strong className="text-amber-400">Android (Chrome):</strong> উপরের ডানদিকের{' '}
                  <span className="font-bold text-white">⋮ (Three Dots)</span> মেনুতে ক্লিক করে{' '}
                  <span className="font-bold text-emerald-400">"Add to Home screen"</span> বা{' '}
                  <span className="font-bold text-emerald-400">"Install app"</span> চাপুন।
                </p>
                <p>
                  <strong className="text-amber-400">iPhone (Safari):</strong> নিচের{' '}
                  <span className="font-bold text-white">Share</span> বাটনে ক্লিক করে{' '}
                  <span className="font-bold text-emerald-400">"Add to Home Screen"</span> সিলেক্ট করুন।
                </p>
                <p className="text-[11px] text-emerald-300/90 bg-emerald-500/10 border border-emerald-500/20 p-2 rounded-lg">
                  🔒 এটি অফিশিয়াল ওয়েব-অ্যাপ শর্টকাট—কোনো বাড়তি APK ফাইল বা ফোনের পার্সোনাল পারমিশন নেয় না।
                </p>
              </div>
              <button
                type="button"
                onClick={() => setShowInstallGuide(false)}
                className="w-full bg-emerald-500 text-slate-950 font-extrabold py-2.5 rounded-xl text-sm"
              >
                বুঝেছি
              </button>
            </div>
          </div>
        )}
      </header>

      {/* MAIN BODY */}
      <main className="max-w-7xl mx-auto px-4 py-8">
        {loading ? (
          <div className="text-center py-20 text-amber-400 font-semibold">Loading Espanol Furious EFC...</div>
        ) : (
          <>
            {/* 1. PREMIER STANDINGS TABLE */}
            {activeTab === 'standings' && (
              <div className="bg-[#12131f] border border-amber-500/20 rounded-2xl overflow-hidden shadow-2xl">
                <div className="px-6 py-4 bg-gradient-to-r from-red-950/60 to-amber-950/40 border-b border-amber-500/20 flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <Users className="w-5 h-5 text-amber-400" />
                    <h2 className="text-lg font-extrabold tracking-wide text-white">
                      LEAGUE STANDINGS ({standings.length} PLAYERS)
                    </h2>
                  </div>
                  <div className="flex flex-wrap items-center gap-3 text-xs">
                    <span className="text-slate-300 flex items-center gap-1.5">
                      Form:
                      <span className="inline-flex items-center gap-1">
                        <span className="w-2.5 h-2.5 rounded-full bg-emerald-500 inline-block" /> W
                        <span className="w-2.5 h-2.5 rounded-full bg-slate-200 inline-block ml-1" /> D
                        <span className="w-2.5 h-2.5 rounded-full bg-rose-500 inline-block ml-1" /> L
                      </span>
                    </span>
                    <span className="text-emerald-400 font-semibold">
                      ● Tap a player to view match history
                    </span>
                  </div>
                </div>

                <div className="overflow-x-auto">
                  <table className="w-full text-left border-collapse">
                    <thead>
                      <tr className="bg-black/50 text-amber-400/90 text-xs uppercase border-b border-slate-800">
                        <th className="py-3.5 px-4">Pos</th>
                        <th className="py-3.5 px-4">Player & Last 5</th>
                        <th className="py-3.5 px-3 text-center">MP</th>
                        <th className="py-3.5 px-3 text-center">W</th>
                        <th className="py-3.5 px-3 text-center">D</th>
                        <th className="py-3.5 px-3 text-center">L</th>
                        <th className="py-3.5 px-3 text-center">Win %</th>
                        <th className="py-3.5 px-3 text-center">GF</th>
                        <th className="py-3.5 px-3 text-center">GA</th>
                        <th className="py-3.5 px-3 text-center">GD</th>
                        <th className="py-3.5 px-4 text-center text-amber-400">Pts</th>
                        <th className="py-3.5 px-4 text-center text-emerald-400">Title Win %</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-800/70 text-sm">
                      {standings.map((row, index) => (
                        <tr
                          key={row.id}
                          className={`hover:bg-white/5 transition ${
                            index < 4 ? 'border-l-4 border-l-emerald-500 bg-emerald-500/[0.03]' : ''
                          }`}
                        >
                          <td className="py-3.5 px-4 font-extrabold text-amber-400">{index + 1}</td>
                          <td className="py-3.5 px-4">
                            <button
                              type="button"
                              onClick={() => setSelectedHistoryPlayerId(row.id)}
                              className="flex items-center gap-3 text-left group"
                              title="Click to see who this player played against"
                            >
                              <PlayerAvatar name={row.name} url={row.avatarUrl} />
                              <div>
                                <div className="font-bold text-white group-hover:text-amber-400 transition flex items-center gap-1.5">
                                  <span>{row.name}</span>
                                  <History className="w-3.5 h-3.5 text-slate-400 group-hover:text-amber-400" />
                                </div>
                                <div className="text-[11px] text-slate-400">ID: {row.efootballId}</div>
                                {/* LAST 5 MATCHES FORM DOTS */}
                                <div className="flex items-center gap-1.5 mt-1.5">
                                  {row.last5Form.length === 0 ? (
                                    <span className="text-[10px] text-slate-500">No matches yet</span>
                                  ) : (
                                    row.last5Form.map((f, fIdx) => {
                                      const dotColor =
                                        f.result === 'W'
                                          ? 'bg-emerald-500 shadow-sm shadow-emerald-500/50'
                                          : f.result === 'L'
                                          ? 'bg-rose-500 shadow-sm shadow-rose-500/50'
                                          : 'bg-slate-200 shadow-sm shadow-white/30';
                                      return (
                                        <span
                                          key={fIdx}
                                          title={f.summary}
                                          className={`w-2.5 h-2.5 rounded-full inline-block ${dotColor}`}
                                        />
                                      );
                                    })
                                  )}
                                </div>
                              </div>
                            </button>
                          </td>
                          <td className="py-3.5 px-3 text-center font-semibold">{row.mp}</td>
                          <td className="py-3.5 px-3 text-center text-emerald-400 font-bold">{row.w}</td>
                          <td className="py-3.5 px-3 text-center text-slate-400">{row.d}</td>
                          <td className="py-3.5 px-3 text-center text-rose-400">{row.l}</td>
                          <td className="py-3.5 px-3 text-center font-bold text-cyan-400">{row.winRatio}%</td>
                          <td className="py-3.5 px-3 text-center">{row.gf}</td>
                          <td className="py-3.5 px-3 text-center">{row.ga}</td>
                          <td className="py-3.5 px-3 text-center font-bold">
                            {row.gd > 0 ? `+${row.gd}` : row.gd}
                          </td>
                          <td className="py-3.5 px-4 text-center font-extrabold text-lg text-amber-400">
                            {row.pts}
                          </td>
                          <td className="py-3.5 px-4">
                            <div className="w-28 mx-auto">
                              <div className="flex items-center justify-between text-xs font-extrabold text-emerald-400 mb-1">
                                <span>{row.winPossibility}%</span>
                              </div>
                              <div className="w-full h-2 bg-slate-800 rounded-full overflow-hidden">
                                <div
                                  className="h-full bg-gradient-to-r from-emerald-500 to-amber-400 rounded-full transition-all duration-300"
                                  style={{ width: `${Math.min(100, Math.max(4, row.winPossibility))}%` }}
                                />
                              </div>
                            </div>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            )}

            {/* INDIVIDUAL PLAYER MATCH HISTORY MODAL */}
            {selectedPlayerHistory && (
              <div className="fixed inset-0 z-50 bg-black/85 flex items-center justify-center p-4">
                <div className="bg-[#12131f] border border-amber-500/40 rounded-2xl max-w-2xl w-full p-5 sm:p-6 space-y-5 shadow-2xl max-h-[90vh] overflow-y-auto">
                  <div className="flex items-center justify-between border-b border-slate-800 pb-4">
                    <div className="flex items-center gap-3">
                      <PlayerAvatar
                        name={selectedPlayerHistory.player.full_name}
                        url={selectedPlayerHistory.player.avatar_url}
                        size="w-12 h-12 text-lg"
                      />
                      <div>
                        <h3 className="text-lg sm:text-xl font-extrabold text-amber-400">
                          {selectedPlayerHistory.player.full_name} — Match History
                        </h3>
                        <p className="text-xs text-slate-400">
                          Total Matches: {selectedPlayerHistory.playerMatches.length} • Opponents Faced:{' '}
                          {selectedPlayerHistory.opponentBreakdown.length}
                        </p>
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={() => setSelectedHistoryPlayerId(null)}
                      className="text-slate-400 hover:text-white text-sm font-bold bg-white/5 px-3 py-1.5 rounded-lg"
                    >
                      ✕ Close
                    </button>
                  </div>

                  {/* OPPONENT-BY-OPPONENT BREAKDOWN */}
                  <div>
                    <h4 className="text-xs font-bold uppercase tracking-wider text-emerald-400 mb-2.5">
                      Opponents Played Against ({selectedPlayerHistory.opponentBreakdown.length})
                    </h4>
                    {selectedPlayerHistory.opponentBreakdown.length === 0 ? (
                      <p className="text-sm text-slate-400 bg-black/40 p-4 rounded-xl">
                        No approved matches played yet.
                      </p>
                    ) : (
                      <div className="grid sm:grid-cols-2 gap-2.5">
                        {selectedPlayerHistory.opponentBreakdown.map((opp) => (
                          <div
                            key={opp.opponentId}
                            className="bg-black/50 border border-slate-800 rounded-xl p-3 flex items-center justify-between gap-2"
                          >
                            <div className="flex items-center gap-2.5 min-w-0">
                              <PlayerAvatar name={opp.opponentName} url={opp.opponentAvatar} size="w-8 h-8" />
                              <div className="truncate">
                                <p className="font-bold text-sm text-white truncate">{opp.opponentName}</p>
                                <p className="text-[11px] text-slate-400">
                                  Played: <span className="text-cyan-400 font-bold">{opp.played}/5</span> • Goals:{' '}
                                  {opp.gf}-{opp.ga}
                                </p>
                              </div>
                            </div>
                            <div className="text-right shrink-0 text-xs font-extrabold">
                              <span className="text-emerald-400">{opp.wins}W</span>{' '}
                              <span className="text-slate-300">{opp.draws}D</span>{' '}
                              <span className="text-rose-400">{opp.losses}L</span>
                            </div>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>

                  {/* FULL CHRONOLOGICAL MATCH LOG */}
                  {selectedPlayerHistory.playerMatches.length > 0 && (
                    <div>
                      <h4 className="text-xs font-bold uppercase tracking-wider text-amber-400 mb-2.5">
                        All Played Matches ({selectedPlayerHistory.playerMatches.length})
                      </h4>
                      <div className="space-y-2">
                        {selectedPlayerHistory.playerMatches.map((m) => {
                          const isP1 = m.player1_id === selectedPlayerHistory.player.id;
                          const myGoals = isP1 ? m.player1_score : m.player2_score;
                          const oppGoals = isP1 ? m.player2_score : m.player1_score;
                          const oppName = getPlayerName(isP1 ? m.player2_id : m.player1_id);

                          const badge =
                            myGoals > oppGoals
                              ? { label: 'WIN', cls: 'bg-emerald-500/20 text-emerald-400 border-emerald-500/40' }
                              : myGoals < oppGoals
                              ? { label: 'LOSS', cls: 'bg-rose-500/20 text-rose-400 border-rose-500/40' }
                              : { label: 'DRAW', cls: 'bg-slate-200/20 text-slate-200 border-slate-400/40' };

                          return (
                            <div
                              key={m.id}
                              className="bg-black/40 border border-slate-800 rounded-xl p-3 flex items-center justify-between gap-2 text-xs sm:text-sm"
                            >
                              <div className="flex items-center gap-2.5">
                                <span className={`px-2 py-0.5 rounded text-[10px] font-extrabold border ${badge.cls}`}>
                                  {badge.label}
                                </span>
                                <span className="font-bold text-white">vs {oppName}</span>
                              </div>
                              <div className="flex items-center gap-3">
                                <span className="text-[11px] text-slate-400 hidden sm:inline">
                                  {m.competition || 'League'}
                                </span>
                                <span className="bg-black border border-amber-500/40 px-3 py-1 rounded-lg font-extrabold text-amber-400">
                                  {myGoals} - {oppGoals}
                                </span>
                              </div>
                            </div>
                          );
                        })}
                      </div>
                    </div>
                  )}
                </div>
              </div>
            )}

            {/* 2. TOP GOAL SCORERS & TOP PERFORMERS */}
            {activeTab === 'leaders' && (
              <div className="grid md:grid-cols-2 gap-6">
                <div className="bg-[#12131f] border border-amber-500/30 rounded-2xl p-6">
                  <h2 className="text-xl font-extrabold text-amber-400 mb-4 flex items-center gap-2">
                    <Target className="w-6 h-6" /> Top Goal Scorers (Golden Boot)
                  </h2>
                  <div className="space-y-3">
                    {topScorers.slice(0, 10).map((p, idx) => (
                      <div
                        key={p.id}
                        className="bg-black/40 border border-slate-800 rounded-xl p-3.5 flex items-center justify-between"
                      >
                        <div className="flex items-center gap-3">
                          <span className="font-extrabold text-amber-400 w-6">#{idx + 1}</span>
                          <PlayerAvatar name={p.name} url={p.avatarUrl} />
                          <div>
                            <p className="font-bold text-white">{p.name}</p>
                            <p className="text-xs text-slate-400">
                              {p.mp} Matches • {p.mp > 0 ? (p.gf / p.mp).toFixed(2) : '0.00'} Goals/Match
                            </p>
                          </div>
                        </div>
                        <div className="text-right">
                          <span className="text-2xl font-extrabold text-amber-400">{p.gf}</span>
                          <p className="text-[10px] uppercase text-slate-400">Goals</p>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                <div className="bg-[#12131f] border border-red-500/30 rounded-2xl p-6">
                  <h2 className="text-xl font-extrabold text-rose-400 mb-4 flex items-center gap-2">
                    <Star className="w-6 h-6" /> Top Performers (MVP & Win Ratio)
                  </h2>
                  <div className="space-y-3">
                    {topPerformers.slice(0, 10).map((p, idx) => (
                      <div
                        key={p.id}
                        className="bg-black/40 border border-slate-800 rounded-xl p-3.5 flex items-center justify-between"
                      >
                        <div className="flex items-center gap-3">
                          <span className="font-extrabold text-rose-400 w-6">#{idx + 1}</span>
                          <PlayerAvatar name={p.name} url={p.avatarUrl} />
                          <div>
                            <p className="font-bold text-white">{p.name}</p>
                            <p className="text-xs text-cyan-400 font-semibold">
                              Win Ratio: {p.winRatio}% ({p.w}W - {p.d}D - {p.l}L)
                            </p>
                          </div>
                        </div>
                        <div className="text-right">
                          <span className="text-xl font-extrabold text-emerald-400">{p.perfScore}</span>
                          <p className="text-[10px] uppercase text-slate-400">Rating</p>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            )}

            {/* 3. HEAD-TO-HEAD (H2H) COMPARISON */}
            {activeTab === 'h2h' && (
              <div className="max-w-3xl mx-auto bg-[#12131f] border border-amber-500/30 rounded-2xl p-6">
                <h2 className="text-xl font-extrabold text-amber-400 mb-4 flex items-center gap-2">
                  <Scale className="w-6 h-6" /> Head-to-Head (H2H) Battle Stats
                </h2>
                <div className="grid sm:grid-cols-2 gap-4 mb-6">
                  <select
                    value={h2hPlayerA}
                    onChange={(e) => setH2hPlayerA(e.target.value)}
                    className="bg-black/60 border border-slate-700 rounded-xl px-4 py-3 text-white font-semibold"
                  >
                    <option value="">-- Select Player 1 --</option>
                    {profiles.map((p) => (
                      <option key={p.id} value={p.id}>
                        {p.full_name}
                      </option>
                    ))}
                  </select>
                  <select
                    value={h2hPlayerB}
                    onChange={(e) => setH2hPlayerB(e.target.value)}
                    className="bg-black/60 border border-slate-700 rounded-xl px-4 py-3 text-white font-semibold"
                  >
                    <option value="">-- Select Player 2 --</option>
                    {profiles.map((p) => (
                      <option key={p.id} value={p.id}>
                        {p.full_name}
                      </option>
                    ))}
                  </select>
                </div>

                {h2hStats ? (
                  <div className="space-y-6">
                    <div className="grid grid-cols-3 gap-3 text-center bg-black/50 p-5 rounded-2xl border border-slate-800">
                      <div>
                        <p className="text-3xl font-extrabold text-emerald-400">{h2hStats.winsA}</p>
                        <p className="text-xs text-slate-400 mt-1">{getPlayerName(h2hPlayerA)} Wins</p>
                        <p className="text-xs text-amber-400 font-bold mt-1">Goals: {h2hStats.goalsA}</p>
                      </div>
                      <div>
                        <p className="text-3xl font-extrabold text-slate-300">{h2hStats.draws}</p>
                        <p className="text-xs text-slate-400 mt-1">Draws</p>
                        <p className="text-xs text-cyan-400 font-bold mt-1">
                          Played: {h2hStats.directMatches.length}/5
                        </p>
                      </div>
                      <div>
                        <p className="text-3xl font-extrabold text-rose-400">{h2hStats.winsB}</p>
                        <p className="text-xs text-slate-400 mt-1">{getPlayerName(h2hPlayerB)} Wins</p>
                        <p className="text-xs text-amber-400 font-bold mt-1">Goals: {h2hStats.goalsB}</p>
                      </div>
                    </div>

                    <div className="space-y-2">
                      {h2hStats.directMatches.map((m) => (
                        <div
                          key={m.id}
                          className="bg-black/40 border border-slate-800 rounded-xl p-3 flex items-center justify-between text-sm"
                        >
                          <span className="font-bold">{getPlayerName(m.player1_id)}</span>
                          <span className="bg-amber-500/20 text-amber-400 font-extrabold px-3 py-1 rounded-lg">
                            {m.player1_score} - {m.player2_score}
                          </span>
                          <span className="font-bold">{getPlayerName(m.player2_id)}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                ) : (
                  <p className="text-center text-slate-400 py-6">
                    Select two different players above to see their Head-to-Head record.
                  </p>
                )}
              </div>
            )}

            {/* 4. TOURNAMENTS (UCL / KNOCKOUT / GROUP STAGE) */}
            {activeTab === 'tournaments' && (
              <div className="space-y-6">
                {currentProfile?.is_admin && (
                  <form
                    onSubmit={handleCreateTournament}
                    className="bg-[#12131f] border border-emerald-500/30 rounded-2xl p-6 grid sm:grid-cols-4 gap-3"
                  >
                    <input
                      type="text"
                      required
                      placeholder="Tournament Name (e.g. Furious UCL S1)"
                      value={tourneyTitle}
                      onChange={(e) => setTourneyTitle(e.target.value)}
                      className="bg-black/60 border border-slate-700 rounded-xl px-4 py-2.5 text-white text-sm"
                    />
                    <select
                      value={tourneyFormat}
                      onChange={(e) => setTourneyFormat(e.target.value)}
                      className="bg-black/60 border border-slate-700 rounded-xl px-4 py-2.5 text-white text-sm"
                    >
                      <option>UCL (Group + Knockout)</option>
                      <option>EPL League Format</option>
                      <option>Direct Knockout Cup</option>
                    </select>
                    <select
                      value={tourneyRound}
                      onChange={(e) => setTourneyRound(e.target.value)}
                      className="bg-black/60 border border-slate-700 rounded-xl px-4 py-2.5 text-white text-sm"
                    >
                      <option>Group Stage</option>
                      <option>Round of 16</option>
                      <option>Quarter Finals</option>
                      <option>Semi Finals</option>
                      <option>Grand Final</option>
                    </select>
                    <button
                      type="submit"
                      className="bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-extrabold rounded-xl px-4 py-2.5 text-sm"
                    >
                      + Launch Tournament
                    </button>
                  </form>
                )}

                <div className="grid md:grid-cols-2 gap-4">
                  {tournaments.length === 0 ? (
                    <div className="col-span-2 bg-[#12131f] border border-slate-800 rounded-2xl p-8 text-center text-slate-400">
                      No special tournaments launched yet. Admin can launch UCL / Knockout Cups here!
                    </div>
                  ) : (
                    tournaments.map((t) => (
                      <div
                        key={t.id}
                        className="bg-gradient-to-br from-[#191a2e] to-[#12131f] border border-amber-500/30 rounded-2xl p-6"
                      >
                        <div className="flex items-center justify-between mb-2">
                          <span className="bg-amber-500/20 text-amber-400 text-xs font-bold px-3 py-1 rounded-full">
                            {t.format}
                          </span>
                          <span className="text-xs text-emerald-400 font-bold">● {t.status}</span>
                        </div>
                        <h3 className="text-xl font-extrabold text-white mb-2">{t.title}</h3>
                        <p className="text-sm text-amber-300 font-semibold mb-4">
                          Current Stage: <span className="underline">{t.round_name}</span>
                        </p>

                        {currentProfile?.is_admin && (
                          <div className="flex items-center gap-2 pt-3 border-t border-slate-800">
                            <span className="text-xs text-slate-400">Change Stage:</span>
                            <select
                              value={t.round_name}
                              onChange={(e) => handleUpdateTournamentRound(t.id, e.target.value)}
                              className="bg-black/60 border border-slate-700 rounded-lg px-2.5 py-1 text-xs text-white"
                            >
                              <option>Group Stage</option>
                              <option>Round of 16</option>
                              <option>Quarter Finals</option>
                              <option>Semi Finals</option>
                              <option>Grand Final</option>
                              <option>Completed</option>
                            </select>
                          </div>
                        )}
                      </div>
                    ))
                  )}
                </div>
              </div>
            )}

            {/* 5. APPROVED MATCHES */}
            {activeTab === 'matches' && (
              <div className="space-y-3">
                {approvedMatches.map((m) => {
                  const name1 = getPlayerName(m.player1_id).toLowerCase();
                  const name2 = getPlayerName(m.player2_id).toLowerCase();
                  const isFatherSonMatch =
                    (name1.includes('niyon') && (name2.includes('arafat') || name2.includes('yeasin'))) ||
                    (name2.includes('niyon') && (name1.includes('arafat') || name1.includes('yeasin')));

                  const hasWinner = m.player1_score !== m.player2_score;
                  const isDominationWin =
                    (m.player1_score > m.player2_score && m.player1_score >= 4) ||
                    (m.player2_score > m.player1_score && m.player2_score >= 4);

                  const canMakePoster = isDominationWin || (isFatherSonMatch && hasWinner);

                  return (
                    <div
                      key={m.id}
                      className="bg-[#12131f] border border-slate-800 rounded-xl p-4 flex flex-wrap items-center justify-between gap-3"
                    >
                      <div className="flex-1 text-right font-bold pr-2">{getPlayerName(m.player1_id)}</div>
                      <div className="text-center">
                        <div className="bg-black border border-amber-500/40 px-4 py-1.5 rounded-lg font-extrabold text-amber-400">
                          {m.player1_score} - {m.player2_score}
                        </div>
                        <span className="text-[10px] text-slate-400 uppercase">{m.competition || 'League'}</span>
                      </div>
                      <div className="flex-1 text-left font-bold pl-2 flex items-center justify-between gap-2">
                        <span>{getPlayerName(m.player2_id)}</span>
                        {canMakePoster && (
                          <button
                            type="button"
                            onClick={() => generateMatchPoster(m)}
                            className="bg-gradient-to-r from-amber-500 to-red-600 hover:from-amber-400 hover:to-red-500 text-white text-xs font-extrabold px-3 py-1.5 rounded-lg shadow-md transition shrink-0"
                          >
                            {isFatherSonMatch ? '👑 Pita-Putro Poster' : '🔥 Make Poster'}
                          </button>
                        )}
                      </div>
                    </div>
                  );
                })}

                {/* POSTER PREVIEW MODAL */}
                {posterMatch && posterDataUrl && (
                  <div className="fixed inset-0 z-50 bg-black/85 flex items-center justify-center p-4">
                    <div className="bg-[#12131f] border border-amber-500/40 rounded-2xl max-w-lg w-full p-5 space-y-4 shadow-2xl max-h-[92vh] overflow-y-auto">
                      <div className="flex items-center justify-between">
                        <h3 className="text-lg font-extrabold text-amber-400">🔥 Match Domination Poster</h3>
                        <button
                          type="button"
                          onClick={() => {
                            setPosterMatch(null);
                            setPosterDataUrl('');
                          }}
                          className="text-slate-400 hover:text-white text-sm font-bold"
                        >
                          ✕ Close
                        </button>
                      </div>

                      <img
                        src={posterDataUrl}
                        alt="Match Poster"
                        className="w-full rounded-xl border border-amber-500/30 shadow-lg"
                      />

                      <div>
                        <label className="block text-xs text-slate-400 mb-1">
                          Edit Poster Caption (নিজের মতো মজার লাইন লিখতে পারো):
                        </label>
                        <div className="flex gap-2">
                          <input
                            type="text"
                            value={posterCaption}
                            onChange={(e) => setPosterCaption(e.target.value)}
                            className="flex-1 bg-black/60 border border-slate-700 rounded-xl px-3 py-2 text-xs text-white"
                          />
                          <button
                            type="button"
                            onClick={() => generateMatchPoster(posterMatch, posterCaption)}
                            className="bg-slate-800 hover:bg-slate-700 text-amber-300 text-xs font-bold px-3 py-2 rounded-xl"
                          >
                            Update
                          </button>
                        </div>
                      </div>

                      <a
                        href={posterDataUrl}
                        download={`EFC-Poster-${getPlayerName(posterMatch.player1_id)}-vs-${getPlayerName(posterMatch.player2_id)}.png`}
                        className="block w-full text-center bg-gradient-to-r from-emerald-500 to-teal-400 text-slate-950 font-extrabold py-3 rounded-xl shadow-lg"
                      >
                        ⬇ Download Poster (PNG)
                      </a>
                    </div>
                  </div>
                )}
              </div>
            )}

            {/* 6. SUBMIT MATCH SCORE */}
            {activeTab === 'submit' && (
              <div className="max-w-md mx-auto bg-[#12131f] border border-amber-500/30 rounded-2xl p-6">
                <h2 className="text-xl font-extrabold text-amber-400 mb-1">Submit Match Score</h2>
                <p className="text-xs text-slate-400 mb-5">
                  Max 5 matches allowed per opponent. Send screenshot proof in group for Admin approval.
                </p>

                {!user ? (
                  <button
                    onClick={() => setActiveTab('auth')}
                    className="w-full bg-amber-500 text-slate-950 font-bold py-3 rounded-xl"
                  >
                    Sign In to Submit Score
                  </button>
                ) : (
                  <form onSubmit={handleScoreSubmit} className="space-y-4">
                    <div>
                      <label className="block text-xs text-slate-400 mb-1">Competition</label>
                      <select
                        value={competition}
                        onChange={(e) => setCompetition(e.target.value)}
                        className="w-full bg-black/60 border border-slate-700 rounded-xl px-4 py-2.5 text-white"
                      >
                        {tournaments.map((t) => (
                          <option key={t.id} value={t.title}>
                            {t.title} ({t.round_name})
                          </option>
                        ))}
                        <option value="League">Premier League (Regular)</option>
                      </select>
                    </div>

                    <div>
                      <label className="block text-xs text-slate-400 mb-1">Select Opponent</label>
                      <select
                        required
                        value={opponentId}
                        onChange={(e) => setOpponentId(e.target.value)}
                        className="w-full bg-black/60 border border-slate-700 rounded-xl px-4 py-2.5 text-white"
                      >
                        <option value="">-- Choose Opponent --</option>
                        {profiles
                          .filter((p) => p.id !== user.id)
                          .map((p) => (
                            <option key={p.id} value={p.id}>
                              {p.full_name}
                            </option>
                          ))}
                      </select>
                    </div>

                    <div className="grid grid-cols-2 gap-4">
                      <div>
                        <label className="block text-xs text-slate-400 mb-1">Your Goals</label>
                        <input
                          type="number"
                          min="0"
                          max="30"
                          required
                          value={myScore}
                          onChange={(e) => setMyScore(e.target.value)}
                          className="w-full bg-black/60 border border-slate-700 rounded-xl px-4 py-2.5 text-center text-xl font-bold text-amber-400"
                        />
                      </div>
                      <div>
                        <label className="block text-xs text-slate-400 mb-1">Opponent Goals</label>
                        <input
                          type="number"
                          min="0"
                          max="30"
                          required
                          value={opponentScore}
                          onChange={(e) => setOpponentScore(e.target.value)}
                          className="w-full bg-black/60 border border-slate-700 rounded-xl px-4 py-2.5 text-center text-xl font-bold text-amber-400"
                        />
                      </div>
                    </div>

                    {submitMessage && (
                      <p className="text-sm text-amber-300 bg-amber-500/10 border border-amber-500/30 p-3 rounded-xl">
                        {submitMessage}
                      </p>
                    )}

                    <button
                      type="submit"
                      className="w-full bg-gradient-to-r from-red-600 to-amber-500 text-white font-extrabold py-3 rounded-xl"
                    >
                      Submit Score for Approval
                    </button>
                  </form>
                )}
              </div>
            )}

            {/* 7. PLAYER PROFILE PHOTO UPLOAD */}
            {activeTab === 'profile' && currentProfile && (
              <div className="max-w-md mx-auto bg-[#12131f] border border-amber-500/30 rounded-2xl p-6 text-center space-y-4">
                <div className="flex justify-center">
                  <PlayerAvatar
                    name={currentProfile.full_name}
                    url={currentProfile.avatar_url}
                    size="w-24 h-24 text-3xl"
                  />
                </div>
                <h2 className="text-xl font-extrabold text-white">{currentProfile.full_name}</h2>
                <label className="inline-flex items-center gap-2 bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold px-5 py-2.5 rounded-xl cursor-pointer">
                  <Camera className="w-4 h-4" /> Upload Profile Picture
                  <input type="file" accept="image/*" onChange={handleAvatarUpload} className="hidden" />
                </label>
                {photoMsg && <p className="text-sm text-emerald-400">{photoMsg}</p>}
              </div>
            )}

            {/* 8. AUTH (SIGN IN / REGISTER / FORGOT PASSWORD + GMAIL OTP) */}
            {activeTab === 'auth' && (
              <div className="max-w-md mx-auto bg-[#12131f] border border-amber-500/30 rounded-2xl p-6">
                {!showForgotPassword ? (
                  <>
                    <div className="flex gap-2 mb-6 bg-black/60 p-1 rounded-xl">
                      <button
                        type="button"
                        onClick={() => {
                          setIsSignUp(false);
                          setAuthMessage('');
                        }}
                        className={`flex-1 py-2 rounded-lg text-sm font-bold ${
                          !isSignUp ? 'bg-amber-500 text-slate-950' : 'text-slate-400'
                        }`}
                      >
                        Sign In
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          setIsSignUp(true);
                          setAuthMessage('');
                        }}
                        className={`flex-1 py-2 rounded-lg text-sm font-bold ${
                          isSignUp ? 'bg-amber-500 text-slate-950' : 'text-slate-400'
                        }`}
                      >
                        Player Registration
                      </button>
                    </div>

                    <form onSubmit={handleAuth} className="space-y-4">
                      {isSignUp && (
                        <>
                          <input
                            type="text"
                            required
                            placeholder="Player Name (e.g. Mahin Ibad)"
                            value={fullName}
                            onChange={(e) => setFullName(e.target.value)}
                            className="w-full bg-black/60 border border-slate-700 rounded-xl px-4 py-2.5 text-white"
                          />
                          <input
                            type="text"
                            placeholder="eFootball Owner ID (Optional)"
                            value={efootballId}
                            onChange={(e) => setEfootballId(e.target.value)}
                            className="w-full bg-black/60 border border-slate-700 rounded-xl px-4 py-2.5 text-white"
                          />
                        </>
                      )}
                      <input
                        type="email"
                        required
                        placeholder="Email Address"
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        className="w-full bg-black/60 border border-slate-700 rounded-xl px-4 py-2.5 text-white"
                      />
                      <input
                        type="password"
                        required
                        minLength={6}
                        placeholder="Password (min 6 characters)"
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                        className="w-full bg-black/60 border border-slate-700 rounded-xl px-4 py-2.5 text-white"
                      />

                      {!isSignUp && (
                        <div className="flex justify-end">
                          <button
                            type="button"
                            onClick={() => {
                              setShowForgotPassword(true);
                              setResetStep('email');
                              setResetEmail(email);
                              setResetMessage('');
                            }}
                            className="text-xs font-semibold text-amber-400 hover:text-amber-300 underline"
                          >
                            Forgot Password?
                          </button>
                        </div>
                      )}

                      {authMessage && <p className="text-sm text-rose-400">{authMessage}</p>}
                      <button
                        type="submit"
                        className="w-full bg-amber-500 text-slate-950 font-extrabold py-3 rounded-xl flex items-center justify-center gap-2"
                      >
                        {isSignUp ? <UserPlus className="w-4 h-4" /> : <LogIn className="w-4 h-4" />}
                        {isSignUp ? 'Create Player Account' : 'Sign In'}
                      </button>
                    </form>
                  </>
                ) : (
                  <div className="space-y-4">
                    <div className="flex items-center justify-between border-b border-slate-800 pb-3">
                      <h2 className="text-lg font-extrabold text-amber-400">
                        Reset Password (Gmail Code)
                      </h2>
                      <button
                        type="button"
                        onClick={() => {
                          setShowForgotPassword(false);
                          setResetStep('email');
                          setResetMessage('');
                        }}
                        className="text-xs text-slate-400 hover:text-white underline"
                      >
                        Back to Sign In
                      </button>
                    </div>

                    {resetStep === 'email' ? (
                      <form onSubmit={handleSendResetCode} className="space-y-4">
                        <p className="text-xs text-slate-400">
                          Enter your registered Gmail address to receive a verification code.
                        </p>
                        <input
                          type="email"
                          required
                          placeholder="Enter your Gmail address"
                          value={resetEmail}
                          onChange={(e) => setResetEmail(e.target.value)}
                          className="w-full bg-black/60 border border-slate-700 rounded-xl px-4 py-2.5 text-white"
                        />
                        {resetMessage && (
                          <p className="text-xs text-amber-300 bg-amber-500/10 border border-amber-500/30 p-3 rounded-xl">
                            {resetMessage}
                          </p>
                        )}
                        <button
                          type="submit"
                          disabled={resetLoading}
                          className="w-full bg-amber-500 hover:bg-amber-400 text-slate-950 font-extrabold py-3 rounded-xl disabled:opacity-60"
                        >
                          {resetLoading ? 'Sending Code...' : 'Send Verification Code'}
                        </button>
                      </form>
                    ) : (
                      <form onSubmit={handleVerifyOtpAndResetPassword} className="space-y-4">
                        <p className="text-xs text-slate-400">
                          Code sent to <span className="text-amber-400 font-semibold">{resetEmail}</span>. Enter the code and your new password.
                        </p>
                        <input
                          type="text"
                          required
                          placeholder="Enter Gmail Verification Code"
                          value={otpCode}
                          onChange={(e) => setOtpCode(e.target.value)}
                          className="w-full bg-black/60 border border-slate-700 rounded-xl px-4 py-2.5 text-white tracking-widest font-bold"
                        />
                        <input
                          type="password"
                          required
                          minLength={6}
                          placeholder="New Password (min 6 characters)"
                          value={newPassword}
                          onChange={(e) => setNewPassword(e.target.value)}
                          className="w-full bg-black/60 border border-slate-700 rounded-xl px-4 py-2.5 text-white"
                        />
                        {resetMessage && (
                          <p className="text-xs text-amber-300 bg-amber-500/10 border border-amber-500/30 p-3 rounded-xl">
                            {resetMessage}
                          </p>
                        )}
                        <button
                          type="submit"
                          disabled={resetLoading}
                          className="w-full bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-extrabold py-3 rounded-xl disabled:opacity-60"
                        >
                          {resetLoading ? 'Verifying & Updating...' : 'Verify Code & Reset Password'}
                        </button>
                        <button
                          type="button"
                          onClick={() => setResetStep('email')}
                          className="w-full text-xs text-slate-400 hover:text-amber-300 underline"
                        >
                          Change Email / Resend Code
                        </button>
                      </form>
                    )}
                  </div>
                )}
              </div>
            )}

            {/* 9. ADMIN PANEL (SCORE APPROVAL & MANAGE APPROVED) */}
            {activeTab === 'admin' && currentProfile?.is_admin && (
              <div className="space-y-6">
                <div className="bg-[#12131f] border border-amber-500/40 rounded-2xl p-6">
                  <h2 className="text-xl font-bold text-amber-400 mb-3 flex items-center gap-2">
                    <Clock className="w-6 h-6" /> Pending Approvals ({pendingMatches.length})
                  </h2>
                  {pendingMatches.length === 0 ? (
                    <p className="text-sm text-slate-400">No pending scores right now.</p>
                  ) : (
                    <div className="space-y-3">
                      {pendingMatches.map((m) => (
                        <div
                          key={m.id}
                          className="bg-black/50 border border-amber-500/30 rounded-xl p-4 flex flex-wrap items-center justify-between gap-3"
                        >
                          <div className="font-bold">
                            {getPlayerName(m.player1_id)}{' '}
                            <span className="text-amber-400 mx-2">
                              {m.player1_score} - {m.player2_score}
                            </span>{' '}
                            {getPlayerName(m.player2_id)}{' '}
                            <span className="text-xs text-slate-400">({m.competition})</span>
                          </div>
                          <div className="flex gap-2">
                            <button
                              onClick={() => handleApproveMatch(m.id)}
                              className="bg-emerald-500 text-slate-950 font-bold px-3.5 py-2 rounded-lg text-xs flex items-center gap-1"
                            >
                              <CheckCircle className="w-4 h-4" /> Approve
                            </button>
                            <button
                              onClick={() => handleDeleteMatch(m.id)}
                              className="bg-rose-600/20 text-rose-400 font-bold px-3.5 py-2 rounded-lg text-xs flex items-center gap-1"
                            >
                              <XCircle className="w-4 h-4" /> Reject
                            </button>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>

                {/* MANAGE APPROVED MATCHES */}
                <div className="bg-[#12131f] border border-rose-500/30 rounded-2xl p-6">
                  <h2 className="text-xl font-bold text-rose-400 mb-3 flex items-center gap-2">
                    <Trash2 className="w-6 h-6" /> Manage Approved Matches ({approvedMatches.length})
                  </h2>
                  {approvedMatches.length === 0 ? (
                    <p className="text-sm text-slate-400">No approved matches yet.</p>
                  ) : (
                    <div className="space-y-2.5">
                      {approvedMatches.map((m) => (
                        <div
                          key={m.id}
                          className="bg-black/50 border border-slate-800 rounded-xl p-3.5 flex flex-wrap items-center justify-between gap-3"
                        >
                          <div className="font-bold text-sm">
                            {getPlayerName(m.player1_id)}{' '}
                            <span className="text-amber-400 mx-2">
                              {m.player1_score} - {m.player2_score}
                            </span>{' '}
                            {getPlayerName(m.player2_id)}{' '}
                            <span className="text-xs text-slate-400">({m.competition})</span>
                          </div>
                          <button
                            onClick={() => {
                              if (window.confirm('Are you sure you want to delete this approved match?')) {
                                handleDeleteMatch(m.id);
                              }
                            }}
                            className="bg-rose-600/20 hover:bg-rose-600 text-rose-400 hover:text-white font-bold px-3 py-1.5 rounded-lg text-xs flex items-center gap-1 transition"
                          >
                            <Trash2 className="w-3.5 h-3.5" /> Delete Match
                          </button>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            )}
          </>
        )}
      </main>
    </div>
  );
}