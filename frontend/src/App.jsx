import { useEffect, useMemo, useRef, useState } from 'react';
import { MARKET_ITEMS, formatRupiah } from './data/mockData';
import { resolveInitialItemImage } from './data/imageOverrides';
import { getAuthToken, setAuthToken } from './api/client';
import { getMe, logout as logoutApi } from './api/auth';
import { createListing, deleteListing, fetchListings } from './api/listings';
import { createNeed, deleteNeed, fetchNeeds } from './api/needs';
import {
  createConversation,
  fetchConversations,
  fetchConversationMessages,
  markConversationRead,
  sendConversationMessage,
} from './api/chat';
import {
  acceptOffer,
  createConversationOffer,
  rejectOffer,
} from './api/offers';
import { createCodProposal, fetchMyCodSchedules } from './api/cod';
import { Navbar } from './components/Navbar';
import { Footer } from './components/Footer';
import { CodModal } from './components/CodModal';
import { OfferModal } from './components/OfferModal';
import { LandingPage } from './pages/LandingPage';
import { RegisterPage } from './pages/RegisterPage';
import { LoginPage } from './pages/LoginPage';
import { HomePage } from './pages/HomePage';
import { MarketplacePage } from './pages/MarketplacePage';
import { ProductDetailPage } from './pages/ProductDetailPage';
import { ChatPage } from './pages/ChatPage';
import { NeedItPage } from './pages/NeedItPage';
import { NeedDetailPage } from './pages/NeedDetailPage';
import { PostMarketPage } from './pages/PostMarketPage';
import { PostNeedPage } from './pages/PostNeedPage';
import { CalendarPage } from './pages/CalendarPage';
import { NotificationsPage } from './pages/NotificationsPage';
import { ProfilePage } from './pages/ProfilePage';

const USERS_STORAGE_KEY = 'metro_store_registered_users_v1';
const STORAGE_PREFIX = 'metro_store_account_v1:';
const LAST_ACCOUNT_KEY = 'metro_store_last_account_v1';

const VALID_APP_PAGES = [
  'home',
  'marketplace',
  'product-detail',
  'chat',
  'need-it',
  'need-detail',
  'post-market',
  'post-need',
  'calendar',
  'notifications',
  'profile',
];

const PAGE_TITLES = {
  home: 'Beranda',
  marketplace: 'Marketplace',
  'product-detail': 'Detail Produk',
  chat: 'Chat & Nego',
  'need-it': 'Need It',
  'need-detail': 'Detail Permintaan',
  'post-market': 'Pasang Iklan',
  'post-need': 'Buat Permintaan',
  calendar: 'Kalender COD',
  notifications: 'Notifikasi',
  profile: 'Profil Saya',
};

const DEFAULT_PROFILE = {
  name: 'Andi Pratama',
  initials: 'AP',
  nim: '2110322017',
  email: 'andi.pratama@student.unand.ac.id',
  faculty: 'Fakultas Hukum (FH)',
  major: 'Hukum',
  organization: '-',
  experience: '-',
  note: '-',
  termsVersion: 'v1.0',
  termsAcceptedAt: '5/12/2026, 14.32.50',
};

const INITIAL_NEEDS = [
  {
    id: 'n1',
    type: 'Barang',
    title: 'Printer Bekas (Canon G2010)',
    category: 'Elektronik',
    requester: 'Citra Lestari',
    major: 'S1 Manajemen',
    budget: 800000,
    deadline: '15 Desember 2026',
    offersCount: 0,
    urgent: true,
    description: 'Mencari printer tinta bekas yang masih normal.',
    image: '/images/printer canon.jpeg',
  },
  {
    id: 'n2',
    type: 'Jasa',
    title: 'Editor Video untuk Vlog Wisuda',
    category: 'Editing',
    requester: 'Rara Isabela',
    major: 'S1 Arsitektur',
    budget: 400000,
    deadline: '20 Desember 2026',
    offersCount: 0,
    urgent: false,
    description: 'Butuh editor untuk vlog wisuda durasi 5 menit.',
    image: '/images/editor.jpeg',
  },
  {
    id: 'n3',
    type: 'Barang',
    title: 'Laptop untuk Kuliah',
    category: 'Laptop',
    requester: 'Ahmad F.',
    major: 'S1 Teknik Mesin',
    budget: 5000000,
    deadline: '30 Desember 2026',
    offersCount: 0,
    urgent: false,
    description: 'Laptop RAM minimal 8GB untuk kuliah dan coding.',
    image: '/images/laptop asus.jpeg',
  },
];

function hydrateMessage(m) {
  const txt = m.text ?? m.message ?? '';
  return {
    ...m,
    sender: m.sender || (m.type === 'system' ? 'system' : 'me'),
    text: txt,
    message: txt,
  };
}

function hydrateThread(t) {
  const peer = t.peerName || t.partnerName || t.name || 'Pengguna Unand';
  const role = t.roleLabel || t.roleBadge || 'Penjual';
  const ctx = t.context || t.contextBadge || 'NEED';
  const title = t.itemTitle || t.title || 'Permintaan';
  const base = Number(t.basePrice ?? t.budget ?? 0);
  const agreed =
    t.agreedPrice === null || t.agreedPrice === undefined
      ? null
      : Number(t.agreedPrice);

  return {
    ...t,
    peerName: peer,
    partnerName: peer,
    name: peer,
    roleLabel: role,
    roleBadge: role,
    context: ctx,
    contextBadge: ctx,
    itemTitle: title,
    title,
    basePrice: base,
    budget: base,
    agreedPrice: agreed,
    messages: Array.isArray(t.messages) ? t.messages.map(hydrateMessage) : [],
  };
}

const INITIAL_THREADS = [
  hydrateThread({
    id: 't1',
    peerName: 'Dimas A.',
    roleLabel: 'Pembeli',
    context: 'MARKET',
    itemTitle: 'Laptop Asus Vivobook',
    basePrice: 4500000,
    agreedPrice: 4500000,
    messages: [
      {
        id: 'msg-1',
        sender: 'peer',
        text: 'Baik, Kak. Ditunggu kabarnya ya.',
        time: '14:38',
      },
      {
        id: 'msg-2',
        sender: 'me',
        type: 'offer',
        amount: 450000,
        status: 'Ditolak',
        note: 'Maaf, harganya terlalu jauh dari harapan.',
        time: '14:39',
      },
      {
        id: 'msg-3',
        sender: 'me',
        type: 'offer',
        amount: 4500000,
        status: 'Diterima',
        note: '',
        time: '14:39',
      },
      {
        id: 'msg-4',
        sender: 'system',
        type: 'system',
        text: 'Harga disepakati Rp 4.500.000. Silakan atur lokasi dan jadwal COD.',
      },
    ],
  }),
  hydrateThread({
    id: 't2',
    peerName: 'Citra Lestari',
    roleLabel: 'Penjual',
    context: 'NEED',
    itemTitle: 'Printer Bekas (Canon G2010)',
    basePrice: 800000,
    agreedPrice: 800000,
    messages: [
      {
        id: 'nmsg-1',
        sender: 'me',
        type: 'offer',
        amount: 800000,
        status: 'Diterima',
        note: '',
        time: '14:41',
      },
      {
        id: 'nmsg-2',
        sender: 'system',
        type: 'system',
        text: 'Harga disepakati Rp 800.000. Silakan atur lokasi dan jadwal COD.',
      },
    ],
  }),
];

const INITIAL_NOTIFICATIONS = [
  { id: 'notif-1', message: 'Respons baru dari Citra Lestari', read: false, createdAt: 0 },
  {
    id: 'notif-2',
    message: 'Harga Rp 800.000 disepakati dengan Citra Lestari',
    read: false,
    createdAt: 0,
  },
  { id: 'notif-3', message: 'Respons baru dari Dimas A.', read: false, createdAt: 0 },
  {
    id: 'notif-4',
    message: 'Harga Rp 4.500.000 disepakati dengan Dimas A.',
    read: false,
    createdAt: 0,
  },
  { id: 'notif-5', message: 'Respons baru dari Dimas A.', read: false, createdAt: 0 },
  { id: 'notif-6', message: 'Pesan baru dari Dimas A.', read: false, createdAt: 0 },
];

function isLocalThreadId(id) {
  return /^(t-|t1$|t2$|t-need-|t-need-chat-)/i.test(String(id || ''));
}

function normalizeMarketList(list) {
  return (Array.isArray(list) ? list : []).map((item) => ({
    ...item,
    image: resolveInitialItemImage(item, item.image),
  }));
}

function buildHashFromState(authScreen, activePage) {
  if (authScreen === 'login') return '#/login';
  if (authScreen === 'register') return '#/register';
  if (authScreen === 'app') {
    const safePage = VALID_APP_PAGES.includes(activePage) ? activePage : 'home';
    return `#/${safePage}`;
  }
  return '#/';
}

function parseHashRoute(hashStr) {
  const clean = String(hashStr || '')
    .replace(/^#/, '')
    .replace(/^\/+/, '')
    .split('?')[0]
    .trim()
    .toLowerCase();

  if (!clean || clean === 'landing') {
    return { authScreen: 'landing', activePage: 'home' };
  }
  if (clean === 'login') {
    return { authScreen: 'login', activePage: 'home' };
  }
  if (clean === 'register' || clean === 'daftar') {
    return { authScreen: 'register', activePage: 'home' };
  }
  if (VALID_APP_PAGES.includes(clean)) {
    return { authScreen: 'app', activePage: clean };
  }
  return null;
}

function readRegisteredUsers() {
  if (typeof window === 'undefined') return [];
  try {
    const raw = window.localStorage.getItem(USERS_STORAGE_KEY);
    const parsed = raw ? JSON.parse(raw) : [];
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

function writeRegisteredUsers(users) {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(USERS_STORAGE_KEY, JSON.stringify(users));
  } catch {
    // Abaikan jika penyimpanan penuh
  }
}

function getAccountKey(prof) {
  const rawId =
    String(prof?.email || '').trim().toLowerCase() ||
    String(prof?.nim || '').trim().toLowerCase() ||
    'default_account';
  return `${STORAGE_PREFIX}${rawId}`;
}

function readAccountData(key) {
  if (typeof window === 'undefined' || !key) return null;
  try {
    const raw = window.localStorage.getItem(key);
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
}

function writeAccountData(key, payload) {
  if (typeof window === 'undefined' || !key) return;
  try {
    window.localStorage.setItem(key, JSON.stringify(payload));
  } catch {
    try {
      const compactPayload = {
        ...payload,
        marketItems: (payload.marketItems || []).map((it) =>
          String(it.image || '').startsWith('data:') ? { ...it, image: '' } : it
        ),
        needs: (payload.needs || []).map((nd) =>
          String(nd.image || '').startsWith('data:') ? { ...nd, image: '' } : nd
        ),
      };
      window.localStorage.setItem(key, JSON.stringify(compactPayload));
    } catch {
      // Abaikan jika penyimpanan browser penuh
    }
  }
}

function computeInitials(nameStr) {
  return (
    String(nameStr || '')
      .split(' ')
      .filter(Boolean)
      .slice(0, 2)
      .map((w) => w[0].toUpperCase())
      .join('') || 'AP'
  );
}

function normalizeProfile(rawUser = {}, fallback = DEFAULT_PROFILE) {
  const merged = {
    ...fallback,
    ...rawUser,
    major: rawUser?.major ?? rawUser?.program ?? fallback?.major ?? '-',
    organization:
      rawUser?.organization ??
      (Array.isArray(rawUser?.organizations) && rawUser.organizations.length > 0
        ? rawUser.organizations.join(', ')
        : fallback?.organization ?? '-'),
    experience:
      rawUser?.experience ??
      (Array.isArray(rawUser?.experiences) && rawUser.experiences.length > 0
        ? rawUser.experiences.join(', ')
        : fallback?.experience ?? '-'),
    termsAcceptedAt:
      rawUser?.termsAcceptedAt ??
      rawUser?.terms_accepted_at ??
      fallback?.termsAcceptedAt ??
      '',
  };
  merged.initials = rawUser?.initials || computeInitials(merged.name);
  return merged;
}

function loadInitialState() {
  if (typeof window === 'undefined') {
    return {
      authScreen: 'landing',
      activePage: 'home',
      profile: DEFAULT_PROFILE,
      marketItems: normalizeMarketList(MARKET_ITEMS),
      myMarketIds: [],
      needs: INITIAL_NEEDS,
      myNeedIds: [],
      favorites: [],
      selectedItem: null,
      selectedNeed: null,
      searchQuery: '',
      threads: INITIAL_THREADS,
      activeThreadId: 't1',
      codSchedules: [],
      notifications: INITIAL_NOTIFICATIONS,
    };
  }

  let savedKey = '';
  try {
    savedKey = window.localStorage.getItem(LAST_ACCOUNT_KEY) || '';
  } catch {
    savedKey = '';
  }

  const saved = savedKey ? readAccountData(savedKey) : null;
  const mergedProfile = normalizeProfile(saved?.profile || {}, DEFAULT_PROFILE);

  const loadedThreads =
    Array.isArray(saved?.threads) && saved.threads.length > 0
      ? saved.threads.map(hydrateThread)
      : INITIAL_THREADS;

  const hasApiToken = Boolean(getAuthToken());
  const hasActiveSession = Boolean(
    (saved && saved.authScreen === 'app') || hasApiToken
  );
  const hashRoute = parseHashRoute(window.location.hash);

  let initialAuthScreen = hasActiveSession ? 'app' : 'landing';
  let initialActivePage = saved?.activePage || 'home';

  if (hashRoute) {
    if (hashRoute.authScreen === 'login' || hashRoute.authScreen === 'register') {
      initialAuthScreen = hashRoute.authScreen;
    } else if (hashRoute.authScreen === 'landing') {
      initialAuthScreen = 'landing';
    } else if (hashRoute.authScreen === 'app') {
      if (hasActiveSession) {
        initialAuthScreen = 'app';
        initialActivePage = hashRoute.activePage;
      } else {
        initialAuthScreen = 'login';
      }
    }
  }

  return {
    authScreen: initialAuthScreen,
    activePage: initialActivePage,
    profile: mergedProfile,
    marketItems:
      Array.isArray(saved?.marketItems) && saved.marketItems.length > 0
        ? normalizeMarketList(saved.marketItems)
        : normalizeMarketList(MARKET_ITEMS),
    myMarketIds: Array.isArray(saved?.myMarketIds) ? saved.myMarketIds : [],
    needs:
      Array.isArray(saved?.needs) && saved.needs.length > 0
        ? saved.needs
        : INITIAL_NEEDS,
    myNeedIds: Array.isArray(saved?.myNeedIds) ? saved.myNeedIds : [],
    favorites: Array.isArray(saved?.favorites) ? saved.favorites : [],
    selectedItem: saved?.selectedItem || null,
    selectedNeed: saved?.selectedNeed || null,
    searchQuery: saved?.searchQuery || '',
    threads: loadedThreads,
    activeThreadId: saved?.activeThreadId || loadedThreads[0]?.id || 't1',
    codSchedules: Array.isArray(saved?.codSchedules) ? saved.codSchedules : [],
    notifications: Array.isArray(saved?.notifications)
      ? saved.notifications
      : INITIAL_NOTIFICATIONS,
  };
}

export default function App() {
  const boot = useMemo(() => loadInitialState(), []);

  const [registeredUsers, setRegisteredUsers] = useState(() =>
    readRegisteredUsers()
  );

  // 'landing' | 'register' | 'login' | 'app'
  const [authScreen, setAuthScreen] = useState(boot.authScreen);
  const [activePage, setActivePage] = useState(boot.activePage);

  const [profile, setProfile] = useState(boot.profile);

  const [marketItems, setMarketItems] = useState(boot.marketItems);
  const [myMarketIds, setMyMarketIds] = useState(boot.myMarketIds);
  const [needs, setNeeds] = useState(boot.needs);
  const [myNeedIds, setMyNeedIds] = useState(boot.myNeedIds);
  const [favorites, setFavorites] = useState(boot.favorites);

  const [selectedItem, setSelectedItem] = useState(boot.selectedItem);
  const [selectedNeed, setSelectedNeed] = useState(boot.selectedNeed);
  const [searchQuery, setSearchQuery] = useState(boot.searchQuery);

  const [threads, setThreads] = useState(boot.threads);
  const [activeThreadId, setActiveThreadId] = useState(boot.activeThreadId);
  const [codModalThread, setCodModalThread] = useState(null);
  const [offerModalNeed, setOfferModalNeed] = useState(null);
  const [offerModalItem, setOfferModalItem] = useState(null);
  const [codSchedules, setCodSchedules] = useState(boot.codSchedules);
  const [notifications, setNotifications] = useState(boot.notifications);

  const isSyncingFromHashRef = useRef(false);

  // Sync profil & validasi token Sanctum saat masuk app
  useEffect(() => {
    if (authScreen !== 'app' || !getAuthToken()) return;
    let active = true;

    getMe()
      .then((res) => {
        if (!active) return;
        const meData = res?.user || res?.data || res;
        if (meData && typeof meData === 'object' && (meData.email || meData.id)) {
          setProfile((prev) => normalizeProfile(meData, prev));
        }
      })
      .catch((err) => {
        if (!active) return;
        if (err?.status === 401) {
          setAuthToken('');
          setAuthScreen('login');
        }
      });

    return () => {
      active = false;
    };
  }, [authScreen]);

  // Fetch katalog MARKET, NEED, CHAT, & jadwal COD dari API Laravel (dengan fallback lokal)
  useEffect(() => {
    if (authScreen !== 'app') return;
    let active = true;

    fetchListings({ sort: 'newest' })
      .then((list) => {
        if (!active || list.length === 0) return;
        setMarketItems(normalizeMarketList(list));
      })
      .catch(() => {});

    fetchNeeds()
      .then((list) => {
        if (!active || list.length === 0) return;
        setNeeds(list);
      })
      .catch(() => {});

    fetchConversations()
      .then((list) => {
        if (!active || list.length === 0) return;
        const hydrated = list.map(hydrateThread);
        setThreads(hydrated);
        setActiveThreadId((prev) => {
          const exists = hydrated.some((t) => String(t.id) === String(prev));
          return exists ? prev : hydrated[0]?.id || 't1';
        });
      })
      .catch(() => {});

    fetchMyCodSchedules()
      .then((list) => {
        if (!active || list.length === 0) return;
        setCodSchedules(list);
      })
      .catch(() => {});

    return () => {
      active = false;
    };
  }, [authScreen]);

  // Sinkronkan pesan & status baca saat membuka thread aktif di halaman Chat
  useEffect(() => {
    if (authScreen !== 'app' || activePage !== 'chat' || !activeThreadId) return;
    if (!getAuthToken() || isLocalThreadId(activeThreadId)) return;
    let active = true;

    markConversationRead(activeThreadId).catch(() => {});

    fetchConversationMessages(activeThreadId)
      .then((msgs) => {
        if (!active || !Array.isArray(msgs) || msgs.length === 0) return;
        setThreads((prev) =>
          prev.map((t) =>
            String(t.id) === String(activeThreadId)
              ? hydrateThread({ ...t, messages: msgs })
              : hydrateThread(t)
          )
        );
      })
      .catch(() => {});

    return () => {
      active = false;
    };
  }, [authScreen, activePage, activeThreadId]);

  useEffect(() => {
    if (typeof window === 'undefined') return;
    const targetHash = buildHashFromState(authScreen, activePage);
    if (window.location.hash !== targetHash) {
      isSyncingFromHashRef.current = true;
      window.location.hash = targetHash;
    }
  }, [authScreen, activePage]);

  useEffect(() => {
    if (typeof window === 'undefined') return;

    const handleHashChange = () => {
      if (isSyncingFromHashRef.current) {
        isSyncingFromHashRef.current = false;
        return;
      }

      const parsed = parseHashRoute(window.location.hash);
      if (!parsed) return;

      if (parsed.authScreen === 'app' && authScreen !== 'app') {
        setAuthScreen('login');
        return;
      }

      setAuthScreen(parsed.authScreen);
      if (parsed.authScreen === 'app') {
        setActivePage(parsed.activePage);
      }
    };

    window.addEventListener('hashchange', handleHashChange);
    return () => window.removeEventListener('hashchange', handleHashChange);
  }, [authScreen]);

  useEffect(() => {
    if (typeof document === 'undefined') return;

    if (authScreen === 'landing') {
      document.title = 'Metro Store — Marketplace Mahasiswa Unand';
      return;
    }
    if (authScreen === 'login') {
      document.title = 'Masuk — Metro Store';
      return;
    }
    if (authScreen === 'register') {
      document.title = 'Daftar Akun — Metro Store';
      return;
    }

    if (activePage === 'product-detail' && selectedItem?.title) {
      document.title = `${selectedItem.title} — Metro Store`;
      return;
    }
    if (activePage === 'need-detail' && selectedNeed?.title) {
      document.title = `${selectedNeed.title} — Metro Store`;
      return;
    }

    const pageLabel = PAGE_TITLES[activePage] || 'Beranda';
    document.title = `${pageLabel} — Metro Store`;
  }, [authScreen, activePage, selectedItem, selectedNeed]);

  // Reset scroll ke paling atas setiap ganti layar, halaman, atau item detail
  useEffect(() => {
    if (typeof window === 'undefined') return;
    window.scrollTo({ top: 0, left: 0, behavior: 'auto' });
  }, [authScreen, activePage, selectedItem?.id, selectedNeed?.id]);

  useEffect(() => {
    writeRegisteredUsers(registeredUsers);
  }, [registeredUsers]);

  const currentAccountKey = useMemo(() => getAccountKey(profile), [profile]);
  const prevAccountKeyRef = useRef(currentAccountKey);

  useEffect(() => {
    if (prevAccountKeyRef.current === currentAccountKey) return;
    prevAccountKeyRef.current = currentAccountKey;

    const accountSaved = readAccountData(currentAccountKey);
    if (accountSaved) {
      setMarketItems(
        Array.isArray(accountSaved.marketItems) &&
          accountSaved.marketItems.length > 0
          ? normalizeMarketList(accountSaved.marketItems)
          : normalizeMarketList(MARKET_ITEMS)
      );
      setMyMarketIds(
        Array.isArray(accountSaved.myMarketIds) ? accountSaved.myMarketIds : []
      );
      setNeeds(
        Array.isArray(accountSaved.needs) && accountSaved.needs.length > 0
          ? accountSaved.needs
          : INITIAL_NEEDS
      );
      setMyNeedIds(
        Array.isArray(accountSaved.myNeedIds) ? accountSaved.myNeedIds : []
      );
      setFavorites(
        Array.isArray(accountSaved.favorites) ? accountSaved.favorites : []
      );
      setSelectedItem(accountSaved.selectedItem || null);
      setSelectedNeed(accountSaved.selectedNeed || null);
      setSearchQuery(accountSaved.searchQuery || '');

      const nextThreads =
        Array.isArray(accountSaved.threads) && accountSaved.threads.length > 0
          ? accountSaved.threads.map(hydrateThread)
          : INITIAL_THREADS;
      setThreads(nextThreads);
      setActiveThreadId(
        accountSaved.activeThreadId || nextThreads[0]?.id || 't1'
      );
      setCodSchedules(
        Array.isArray(accountSaved.codSchedules) ? accountSaved.codSchedules : []
      );
      setNotifications(
        Array.isArray(accountSaved.notifications)
          ? accountSaved.notifications
          : INITIAL_NOTIFICATIONS
      );
      setActivePage(accountSaved.activePage || 'home');
    } else {
      setMarketItems(normalizeMarketList(MARKET_ITEMS));
      setMyMarketIds([]);
      setNeeds(INITIAL_NEEDS);
      setMyNeedIds([]);
      setFavorites([]);
      setSelectedItem(null);
      setSelectedNeed(null);
      setSearchQuery('');
      setThreads(INITIAL_THREADS);
      setActiveThreadId(INITIAL_THREADS[0]?.id || 't1');
      setCodSchedules([]);
      setNotifications(INITIAL_NOTIFICATIONS);
      setActivePage('home');
    }
  }, [currentAccountKey]);

  useEffect(() => {
    if (authScreen !== 'app') return;

    try {
      window.localStorage.setItem(LAST_ACCOUNT_KEY, currentAccountKey);
    } catch {
      // Abaikan error storage
    }

    writeAccountData(currentAccountKey, {
      authScreen: 'app',
      activePage,
      profile,
      marketItems,
      myMarketIds,
      needs,
      myNeedIds,
      favorites,
      selectedItem,
      selectedNeed,
      searchQuery,
      threads,
      activeThreadId,
      codSchedules,
      notifications,
    });
  }, [
    currentAccountKey,
    authScreen,
    activePage,
    profile,
    marketItems,
    myMarketIds,
    needs,
    myNeedIds,
    favorites,
    selectedItem,
    selectedNeed,
    searchQuery,
    threads,
    activeThreadId,
    codSchedules,
    notifications,
  ]);

  const handleRegisterUser = (registered) => {
    const cleanName = String(registered?.name || '').trim();
    const cleanNim = String(registered?.nim || '').trim();
    const cleanEmail = String(registered?.email || '').trim();
    const emailNorm = cleanEmail.toLowerCase();

    if (!cleanName || !cleanNim || !cleanEmail) {
      return {
        ok: false,
        message: 'Nama lengkap, NIM, dan email mahasiswa wajib diisi.',
      };
    }

    const alreadyExists = registeredUsers.some(
      (u) =>
        String(u.email || '').trim().toLowerCase() === emailNorm ||
        String(u.nim || '').trim() === cleanNim
    );

    if (alreadyExists) {
      return {
        ok: false,
        message:
          'Email atau NIM sudah terdaftar. Silakan masuk menggunakan akun tersebut.',
      };
    }

    const newUser = normalizeProfile(
      {
        ...registered,
        name: cleanName,
        nim: cleanNim,
        email: cleanEmail,
      },
      DEFAULT_PROFILE
    );

    setRegisteredUsers((prev) => [...prev, newUser]);
    setProfile(newUser);
    setAuthScreen('app');
    setActivePage('home');
    return { ok: true };
  };

  const handleLoginUser = (credentials) => {
    const hasAuthenticatedPayload = Boolean(
      credentials?.token || credentials?.id || credentials?.authenticated
    );
    const cleanEmail = String(credentials?.email || '').trim().toLowerCase();
    const cleanNim = String(credentials?.nim || '').trim();

    if (hasAuthenticatedPayload && (cleanEmail || cleanNim)) {
      const existing = registeredUsers.find((u) => {
        const matchEmail =
          cleanEmail && String(u.email || '').trim().toLowerCase() === cleanEmail;
        const matchNim = cleanNim && String(u.nim || '').trim() === cleanNim;
        return matchEmail || matchNim;
      });

      const mergedUser = normalizeProfile(
        {
          ...existing,
          ...credentials,
          email: credentials.email || existing?.email || '',
          nim: credentials.nim || existing?.nim || '',
          name: credentials.name || existing?.name || 'Mahasiswa Unand',
        },
        DEFAULT_PROFILE
      );

      if (credentials.token) {
        setAuthToken(credentials.token);
      }

      setRegisteredUsers((prev) => {
        const idx = prev.findIndex(
          (u) =>
            (cleanEmail &&
              String(u.email || '').trim().toLowerCase() === cleanEmail) ||
            (cleanNim && String(u.nim || '').trim() === cleanNim)
        );
        if (idx === -1) return [mergedUser, ...prev];
        const copy = [...prev];
        copy[idx] = { ...copy[idx], ...mergedUser };
        return copy;
      });

      setProfile(mergedUser);
      setAuthScreen('app');
      setActivePage('home');
      return { ok: true };
    }

    const cleanName = String(credentials?.name || '').trim().toLowerCase();
    if (!cleanNim && !cleanEmail) {
      return {
        ok: false,
        message: 'Masukkan NIM atau Email mahasiswa yang sudah terdaftar.',
      };
    }

    const foundUser = registeredUsers.find((u) => {
      const matchEmail =
        cleanEmail && String(u.email || '').trim().toLowerCase() === cleanEmail;
      const matchNim = cleanNim && String(u.nim || '').trim() === cleanNim;
      return matchEmail || matchNim;
    });

    if (!foundUser) {
      return {
        ok: false,
        message: 'Akun belum terdaftar. Silakan daftar akun terlebih dahulu.',
      };
    }

    if (
      cleanName &&
      String(foundUser.name || '').trim().toLowerCase() !== cleanName
    ) {
      return {
        ok: false,
        message: `Nama lengkap tidak sesuai dengan akun terdaftar (${foundUser.name}).`,
      };
    }

    setProfile(normalizeProfile(foundUser, DEFAULT_PROFILE));
    setAuthScreen('app');
    setActivePage('home');
    return { ok: true };
  };

  const handleLogoutUser = async () => {
    try {
      await logoutApi();
    } catch {
      setAuthToken('');
    }

    try {
      window.localStorage.removeItem(LAST_ACCOUNT_KEY);
    } catch {
      // Abaikan error storage
    }
    setAuthScreen('landing');
  };

  const hydratedThreads = useMemo(
    () => threads.map(hydrateThread),
    [threads]
  );

  const unreadCount = useMemo(
    () => notifications.filter((n) => !n.read).length,
    [notifications]
  );

  const pushNotification = (message) => {
    const cleanMsg = String(message || '').trim();
    if (!cleanMsg) return;

    setNotifications((prev) => {
      const top = prev[0];
      if (
        top &&
        !top.read &&
        top.message === cleanMsg &&
        Date.now() - Number(top.createdAt || 0) < 1000
      ) {
        return prev;
      }
      return [
        {
          id: `notif-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
          message: cleanMsg,
          read: false,
          createdAt: Date.now(),
        },
        ...prev,
      ];
    });
  };

  const handleToggleFavorite = (itemId) => {
    setFavorites((prev) =>
      prev.includes(itemId)
        ? prev.filter((id) => id !== itemId)
        : [...prev, itemId]
    );
  };

  const handleSelectItem = (item) => {
    setSelectedItem({
      ...item,
      image: resolveInitialItemImage(item, item.image),
    });
    setActivePage('product-detail');
  };

  const handleSelectNeed = (need) => {
    setSelectedNeed(need);
    setActivePage('need-detail');
  };

  const handleDeleteMarketItem = async (itemId) => {
    if (!itemId) return;
    try {
      await deleteListing(itemId);
    } catch {
      // Tetap hapus dari state lokal jika endpoint belum mengizinkan/offline
    }
    setMarketItems((prev) => prev.filter((item) => item.id !== itemId));
    setMyMarketIds((prev) => prev.filter((id) => id !== itemId));
    setFavorites((prev) => prev.filter((id) => id !== itemId));

    if (selectedItem?.id === itemId) {
      setSelectedItem(null);
      if (activePage === 'product-detail') {
        setActivePage('marketplace');
      }
    }
  };

  const handleDeleteNeedItem = async (needId) => {
    if (!needId) return;
    try {
      await deleteNeed(needId);
    } catch {
      // Tetap hapus dari state lokal jika endpoint belum mengizinkan/offline
    }
    setNeeds((prev) => prev.filter((need) => need.id !== needId));
    setMyNeedIds((prev) => prev.filter((id) => id !== needId));

    if (selectedNeed?.id === needId) {
      setSelectedNeed(null);
      if (activePage === 'need-detail') {
        setActivePage('need-it');
      }
    }
  };

  const handleStartChatWithItem = async (item, initialOfferAmount = null) => {
    const existing = hydratedThreads.find((t) => t.itemTitle === item.title);
    const nowTime = new Date().toTimeString().slice(0, 5);

    if (existing) {
      setActiveThreadId(existing.id);
      if (initialOfferAmount) {
        setThreads((prev) =>
          prev.map((t) =>
            t.id === existing.id
              ? hydrateThread({
                  ...t,
                  messages: [
                    ...(t.messages || []),
                    {
                      id: `msg-${Date.now()}`,
                      sender: 'me',
                      type: 'offer',
                      amount: initialOfferAmount,
                      status: null,
                      note: '',
                      time: nowTime,
                    },
                  ],
                })
              : hydrateThread(t)
          )
        );
        if (getAuthToken() && !isLocalThreadId(existing.id)) {
          createConversationOffer(existing.id, {
            amount: initialOfferAmount,
          }).catch(() => {});
        }
      }
      setActivePage('chat');
      return;
    }

    const tempThreadId = `t-${Date.now()}`;
    const messages = initialOfferAmount
      ? [
          {
            id: `msg-${Date.now()}`,
            sender: 'me',
            type: 'offer',
            amount: initialOfferAmount,
            status: null,
            note: '',
            time: nowTime,
          },
        ]
      : [
          {
            id: `msg-${Date.now()}`,
            sender: 'me',
            text: `Halo ${item.seller}, apakah ${item.title} masih tersedia?`,
            time: nowTime,
          },
        ];

    // Optimistic: langsung buat thread & pindah ke Chat tanpa menunggu API
    setThreads((prev) => [
      hydrateThread({
        id: tempThreadId,
        peerName: item.seller,
        roleLabel: 'Pembeli',
        context: 'MARKET',
        itemTitle: item.title,
        basePrice: item.price,
        agreedPrice: null,
        messages,
      }),
      ...prev,
    ]);
    setActiveThreadId(tempThreadId);
    setActivePage('chat');

    if (getAuthToken() && item?.id) {
      try {
        const createdConv = await createConversation({
          context: 'MARKET',
          listing_id: item.id,
        });
        const realId = createdConv?.id;
        if (realId) {
          setThreads((prev) =>
            prev.map((t) =>
              t.id === tempThreadId
                ? hydrateThread({ ...t, id: realId })
                : hydrateThread(t)
            )
          );
          setActiveThreadId((prev) => (prev === tempThreadId ? realId : prev));

          if (initialOfferAmount) {
            createConversationOffer(realId, { amount: initialOfferAmount }).catch(
              () => {}
            );
          } else {
            sendConversationMessage(
              realId,
              `Halo ${item.seller}, apakah ${item.title} masih tersedia?`
            ).catch(() => {});
          }
        }
      } catch {
        // Fallback ke thread lokal
      }
    }
  };

  const handleContactNeedRequester = async (need) => {
    if (!need) return;
    const requesterName = need.requester || 'Pemohon';
    const needTitle = need.title || 'Permintaan Need It';
    const nowTime = new Date().toTimeString().slice(0, 5);

    const existing = hydratedThreads.find(
      (t) =>
        t.peerName.toLowerCase() === requesterName.toLowerCase() &&
        t.itemTitle.toLowerCase() === needTitle.toLowerCase()
    );

    if (existing) {
      setActiveThreadId(existing.id);
      setActivePage('chat');
      return;
    }

    let threadId = `t-need-chat-${Date.now()}`;
    if (getAuthToken() && need?.id) {
      try {
        const createdConv = await createConversation({
          context: 'NEED',
          need_request_id: need.id,
        });
        if (createdConv?.id) threadId = createdConv.id;
      } catch {
        // Fallback ke thread lokal
      }
    }

    setThreads((prev) => [
      hydrateThread({
        id: threadId,
        peerName: requesterName,
        roleLabel: 'Penjual',
        context: 'NEED',
        itemTitle: needTitle,
        basePrice: need.budget || 0,
        agreedPrice: null,
        messages: [
          {
            id: `msg-${Date.now()}`,
            sender: 'me',
            text: `Halo ${requesterName}, saya ingin menanyakan detail kebutuhan "${needTitle}".`,
            time: nowTime,
          },
        ],
      }),
      ...prev,
    ]);
    setActiveThreadId(threadId);
    setActivePage('chat');
  };

  const handleSendMessage = (arg1, arg2) => {
    const targetThreadId = arg2 !== undefined ? arg1 : activeThreadId;
    const rawText = arg2 !== undefined ? arg2 : arg1;
    const cleanText = String(rawText ?? '').trim();
    if (!targetThreadId || !cleanText) return;

    const nowTime = new Date().toTimeString().slice(0, 5);
    setThreads((prev) =>
      prev.map((t) =>
        t.id === targetThreadId
          ? hydrateThread({
              ...t,
              messages: [
                ...(t.messages || []),
                {
                  id: `msg-${Date.now()}-${Math.random()}`,
                  sender: 'me',
                  text: cleanText,
                  message: cleanText,
                  time: nowTime,
                },
              ],
            })
          : hydrateThread(t)
      )
    );

    if (getAuthToken() && !isLocalThreadId(targetThreadId)) {
      sendConversationMessage(targetThreadId, cleanText).catch(() => {});
    }
  };

  const handleSendOffer = (arg1, arg2) => {
    const targetThreadId = arg2 !== undefined ? arg1 : activeThreadId;
    const amount = Number(
      String(arg2 !== undefined ? arg2 : arg1).replace(/\D/g, '')
    );
    if (!targetThreadId || !amount) return;

    const nowTime = new Date().toTimeString().slice(0, 5);
    setThreads((prev) =>
      prev.map((t) =>
        t.id === targetThreadId
          ? hydrateThread({
              ...t,
              agreedPrice: null,
              messages: [
                ...(t.messages || []),
                {
                  id: `msg-${Date.now()}`,
                  sender: 'me',
                  type: 'offer',
                  amount,
                  status: null,
                  note: '',
                  time: nowTime,
                },
              ],
            })
          : hydrateThread(t)
      )
    );

    if (getAuthToken() && !isLocalThreadId(targetThreadId)) {
      createConversationOffer(targetThreadId, { amount }).catch(() => {});
    }
  };

  const handleRespondOffer = (threadId, offerMsgId, decision) => {
    const targetThread = hydratedThreads.find((t) => t.id === threadId);
    const targetOfferMsg = (targetThread?.messages || []).find(
      (m) => m.id === offerMsgId && m.type === 'offer'
    );
    const decidedAmount = Number(targetOfferMsg?.amount || 0);
    const rejectionNote = 'Maaf, harganya terlalu jauh dari harapan.';

    setThreads((prev) =>
      prev.map((t) => {
        if (t.id !== threadId) return hydrateThread(t);

        const updatedMessages = (t.messages || []).map((m) => {
          if (m.id === offerMsgId) {
            return {
              ...m,
              status: decision,
              note: decision === 'Ditolak' ? rejectionNote : '',
            };
          }
          return m;
        });

        if (decision === 'Diterima' && decidedAmount > 0) {
          updatedMessages.push({
            id: `sys-${Date.now()}`,
            sender: 'system',
            type: 'system',
            text: `Harga disepakati ${formatRupiah(
              decidedAmount
            )}. Silakan atur lokasi dan jadwal COD.`,
          });
        }

        const nextAgreedPrice =
          decision === 'Diterima' && decidedAmount > 0 ? decidedAmount : null;

        return hydrateThread({
          ...t,
          agreedPrice: nextAgreedPrice,
          messages: updatedMessages,
        });
      })
    );

    if (getAuthToken() && offerMsgId && !isLocalThreadId(offerMsgId)) {
      if (decision === 'Diterima') {
        acceptOffer(offerMsgId).catch(() => {});
      } else if (decision === 'Ditolak') {
        rejectOffer(offerMsgId, rejectionNote).catch(() => {});
      }
    }

    if (decision === 'Diterima' && decidedAmount > 0 && targetThread) {
      pushNotification(
        `Harga ${formatRupiah(decidedAmount)} disepakati dengan ${
          targetThread.peerName || targetThread.partnerName
        }.`
      );
    }
  };

  const handleSubmitCod = (codPayload) => {
    const newSchedule = {
      id: `cod-${Date.now()}`,
      threadId: codPayload.threadId,
      itemTitle: codPayload.itemTitle,
      partnerName: codPayload.partnerName,
      location: codPayload.location,
      date: codPayload.date,
      time: codPayload.time,
      note: codPayload.note || '',
    };

    setCodSchedules((prev) => [...prev, newSchedule]);

    setThreads((prev) =>
      prev.map((t) =>
        t.id === codPayload.threadId
          ? hydrateThread({
              ...t,
              messages: [
                ...(t.messages || []),
                {
                  id: `sys-cod-${Date.now()}`,
                  sender: 'system',
                  type: 'system',
                  text: `Usulan COD di ${codPayload.location} pada ${codPayload.date} pukul ${codPayload.time} WIB telah ditambahkan ke Kalender.`,
                },
              ],
            })
          : hydrateThread(t)
      )
    );

    if (getAuthToken() && !isLocalThreadId(codPayload.threadId)) {
      createCodProposal(codPayload.threadId, {
        location: codPayload.location,
        date: codPayload.date,
        time: codPayload.time,
        note: codPayload.note || '',
      }).catch(() => {});
    }

    pushNotification(
      `Jadwal COD ${codPayload.itemTitle} di ${codPayload.location} (${codPayload.date}).`
    );
    setCodModalThread(null);
  };

  const handleSubmitNeedOffer = async (needArg, offerPriceArg) => {
    const targetNeed = needArg?.need ? needArg.need : needArg;
    const rawOffer =
      offerPriceArg !== undefined ? offerPriceArg : needArg?.amount;
    const numericOffer = Number(String(rawOffer ?? '').replace(/\D/g, ''));

    if (!targetNeed || !numericOffer || numericOffer <= 0) return;

    const requesterName = targetNeed.requester || 'Pemohon';
    const needTitle = targetNeed.title || 'Permintaan Need It';
    const nowTime = new Date().toTimeString().slice(0, 5);
    const offerMessage = {
      id: `msg-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      sender: 'me',
      type: 'offer',
      amount: numericOffer,
      status: null,
      note: '',
      time: nowTime,
    };

    if (targetNeed.id) {
      setNeeds((prev) =>
        prev.map((n) =>
          n.id === targetNeed.id
            ? { ...n, offersCount: (n.offersCount || 0) + 1 }
            : n
        )
      );
    }

    const existing = hydratedThreads.find(
      (t) =>
        String(t.peerName || '').toLowerCase() === requesterName.toLowerCase() &&
        String(t.itemTitle || '').toLowerCase() === needTitle.toLowerCase()
    );

    let targetThreadId = existing ? existing.id : `t-need-${Date.now()}`;
    if (!existing && getAuthToken() && targetNeed.id) {
      try {
        const createdConv = await createConversation({
          context: 'NEED',
          need_request_id: targetNeed.id,
        });
        if (createdConv?.id) targetThreadId = createdConv.id;
      } catch {
        // Fallback ke thread lokal
      }
    }

    setThreads((prev) => {
      const hydratedPrev = prev.map(hydrateThread);
      const matchIdx = hydratedPrev.findIndex(
        (t) =>
          t.id === targetThreadId ||
          (String(t.peerName || '').toLowerCase() ===
            requesterName.toLowerCase() &&
            String(t.itemTitle || '').toLowerCase() ===
              needTitle.toLowerCase())
      );

      if (matchIdx !== -1) {
        const current = hydratedPrev[matchIdx];
        const updated = hydrateThread({
          ...current,
          agreedPrice: null,
          messages: [...(current.messages || []), offerMessage],
        });
        const copy = [...hydratedPrev];
        copy.splice(matchIdx, 1);
        return [updated, ...copy];
      }

      return [
        hydrateThread({
          id: targetThreadId,
          peerName: requesterName,
          roleLabel: 'Penjual',
          context: 'NEED',
          itemTitle: needTitle,
          basePrice: Number(targetNeed.budget || 0),
          agreedPrice: null,
          messages: [offerMessage],
        }),
        ...hydratedPrev,
      ];
    });

    if (getAuthToken() && !isLocalThreadId(targetThreadId)) {
      createConversationOffer(targetThreadId, {
        amount: numericOffer,
        need_request_id: targetNeed.id,
      }).catch(() => {});
    }

    setActiveThreadId(targetThreadId);
    pushNotification(`Penawaran baru dikirim untuk ${needTitle}.`);
    setOfferModalNeed(null);
    setActivePage('chat');
  };

  const handlePublishMarket = async (newItem) => {
    let savedItem = {
      ...newItem,
      image: resolveInitialItemImage(newItem, newItem.image),
    };
    try {
      const created = await createListing(newItem);
      if (created?.id) {
        savedItem = {
          ...created,
          image: resolveInitialItemImage(created, created.image || newItem.image),
        };
      }
    } catch {
      // Tetap simpan ke state lokal jika request gagal
    }
    setMarketItems((prev) => [savedItem, ...prev]);
    setMyMarketIds((prev) => [savedItem.id, ...prev]);
    setSelectedItem(savedItem);
    setActivePage('product-detail');
  };

  const handlePublishNeed = async (newNeed) => {
    let savedNeed = newNeed;
    try {
      const created = await createNeed(newNeed);
      if (created?.id) savedNeed = created;
    } catch {
      // Tetap simpan ke state lokal jika request gagal
    }
    setNeeds((prev) => [savedNeed, ...prev]);
    setMyNeedIds((prev) => [savedNeed.id, ...prev]);
    setSelectedNeed(savedNeed);
    setActivePage('need-detail');
  };

  if (authScreen === 'landing') {
    return (
      <LandingPage
        onGoRegister={() => setAuthScreen('register')}
        onGoLogin={() => setAuthScreen('login')}
      />
    );
  }

  if (authScreen === 'register') {
    return (
      <RegisterPage
        initialData={profile}
        onBackToLanding={() => setAuthScreen('landing')}
        onGoLogin={() => setAuthScreen('login')}
        onCompleteRegister={handleRegisterUser}
      />
    );
  }

  if (authScreen === 'login') {
    return (
      <LoginPage
        registeredUsers={registeredUsers}
        currentProfile={profile}
        onBackToLanding={() => setAuthScreen('landing')}
        onGoRegister={() => setAuthScreen('register')}
        onLoginSuccess={handleLoginUser}
      />
    );
  }

  const favoriteItems = marketItems.filter((item) => favorites.includes(item.id));
  const myMarketItems = marketItems.filter((item) =>
    myMarketIds.includes(item.id)
  );
  const myNeedItems = needs.filter((need) => myNeedIds.includes(need.id));

  const activeProduct = selectedItem || marketItems[0];
  const canDeleteActiveProduct = Boolean(
    activeProduct &&
      (myMarketIds.includes(activeProduct.id) ||
        String(activeProduct.seller || '').toLowerCase() ===
          String(profile.name || '').toLowerCase())
  );

  const activeNeed = selectedNeed || needs[0];
  const canDeleteActiveNeed = Boolean(
    activeNeed &&
      (myNeedIds.includes(activeNeed.id) ||
        String(activeNeed.requester || '').toLowerCase() ===
          String(profile.name || '').toLowerCase())
  );

  return (
    <div className="min-h-screen overflow-x-clip bg-[#f2f9f4] text-[#111827]">
      <Navbar
        activePage={activePage}
        onNavigate={(page) => setActivePage(page)}
        unreadCount={unreadCount}
        currentProfile={profile}
        onLogout={() => {
          void handleLogoutUser();
        }}
      />

      <main className="min-w-0">
        {activePage === 'home' && (
          <HomePage
            items={marketItems}
            favorites={favorites}
            onToggleFavorite={handleToggleFavorite}
            onSelectItem={handleSelectItem}
            onNavigate={(page) => setActivePage(page)}
            onSearchSubmit={(q) => {
              setSearchQuery(q);
              setActivePage('marketplace');
            }}
          />
        )}

        {activePage === 'marketplace' && (
          <MarketplacePage
            items={marketItems}
            favorites={favorites}
            onToggleFavorite={handleToggleFavorite}
            onSelectItem={handleSelectItem}
            initialQuery={searchQuery}
          />
        )}

        {activePage === 'product-detail' && activeProduct && (
          <ProductDetailPage
            item={activeProduct}
            isFavorite={favorites.includes(activeProduct.id)}
            canDelete={canDeleteActiveProduct}
            onDeleteItem={handleDeleteMarketItem}
            onToggleFavorite={handleToggleFavorite}
            onBack={() => setActivePage('marketplace')}
            onStartChat={(item) => {
              void handleStartChatWithItem(item);
            }}
            onOpenOffer={(item) => setOfferModalItem(item)}
          />
        )}

        {activePage === 'chat' && (
          <ChatPage
            threads={hydratedThreads}
            activeThreadId={activeThreadId}
            onSelectThread={(id) => setActiveThreadId(id)}
            onUpdateThreads={setThreads}
            onSendMessage={handleSendMessage}
            onSendOffer={handleSendOffer}
            onRespondOffer={handleRespondOffer}
            onOpenCod={(thread) => setCodModalThread(thread)}
          />
        )}

        {activePage === 'need-it' && (
          <NeedItPage
            requests={needs}
            needs={needs}
            currentProfile={profile}
            myNeedIds={myNeedIds}
            onDeleteNeed={handleDeleteNeedItem}
            onSelectNeed={handleSelectNeed}
            onOpenCreateNeed={() => setActivePage('post-need')}
            onPublish={handlePublishNeed}
            onCreateNeed={handlePublishNeed}
            onContactRequester={(need) => {
              void handleContactNeedRequester(need);
            }}
            onOpenOfferModal={(need) => setOfferModalNeed(need)}
          />
        )}

        {activePage === 'need-detail' && activeNeed && (
          <NeedDetailPage
            need={activeNeed}
            canDelete={canDeleteActiveNeed}
            onDeleteNeed={handleDeleteNeedItem}
            onBack={() => setActivePage('need-it')}
            onContactRequester={(need) => {
              void handleContactNeedRequester(need);
            }}
            onOpenOfferModal={(need) => setOfferModalNeed(need)}
          />
        )}

        {activePage === 'post-market' && (
          <PostMarketPage
            currentProfile={profile}
            onCancel={() => setActivePage('marketplace')}
            onPublish={handlePublishMarket}
          />
        )}

        {activePage === 'post-need' && (
          <PostNeedPage
            currentProfile={profile}
            onCancel={() => setActivePage('need-it')}
            onPublish={handlePublishNeed}
          />
        )}

        {activePage === 'calendar' && (
          <CalendarPage
            codSchedules={codSchedules}
            threads={hydratedThreads}
            onNavigate={(page) => setActivePage(page)}
          />
        )}

        {activePage === 'notifications' && (
          <NotificationsPage
            notifications={notifications}
            onMarkAllRead={() =>
              setNotifications((prev) => prev.map((n) => ({ ...n, read: true })))
            }
            onMarkOneRead={(id) =>
              setNotifications((prev) =>
                prev.map((n) => (n.id === id ? { ...n, read: true } : n))
              )
            }
          />
        )}

        {activePage === 'profile' && (
          <ProfilePage
            profile={profile}
            onUpdateProfile={(updates) => {
              setProfile((prev) => {
                const updated = { ...prev, ...updates };
                setRegisteredUsers((users) =>
                  users.map((u) =>
                    String(u.email || '').toLowerCase() ===
                    String(prev.email || '').toLowerCase()
                      ? { ...u, ...updated }
                      : u
                  )
                );
                return updated;
              });
            }}
            myMarketItems={myMarketItems}
            myNeedItems={myNeedItems}
            favoriteItems={favoriteItems}
            onDeleteMarketItem={handleDeleteMarketItem}
            onDeleteNeedItem={handleDeleteNeedItem}
            onSelectMarketItem={handleSelectItem}
            onSelectNeedItem={handleSelectNeed}
          />
        )}
      </main>

      <Footer />

      <CodModal
        thread={codModalThread}
        onClose={() => setCodModalThread(null)}
        onSubmitCod={handleSubmitCod}
      />

      <OfferModal
        need={offerModalNeed}
        onClose={() => setOfferModalNeed(null)}
        onSubmitOffer={(needArg, offerPriceArg) => {
          void handleSubmitNeedOffer(needArg, offerPriceArg);
        }}
      />

      <OfferModal
        need={
          offerModalItem
            ? {
                ...offerModalItem,
                budget: offerModalItem.price,
                requester: offerModalItem.seller,
              }
            : null
        }
        onClose={() => setOfferModalItem(null)}
        onSubmitOffer={(_, offerPriceArg) => {
          const itemToOffer = offerModalItem;
          const numericOffer = Number(
            String(offerPriceArg ?? '').replace(/\D/g, '')
          );
          setOfferModalItem(null);
          if (itemToOffer && numericOffer > 0) {
            void handleStartChatWithItem(itemToOffer, numericOffer);
          }
        }}
      />
    </div>
  );
}