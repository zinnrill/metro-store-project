import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { getAuthToken, onUnauthorized, setAuthToken } from './api/client';
import * as authApi from './api/auth';
import * as chatApi from './api/chat';
import * as listingsApi from './api/listings';
import * as needsApi from './api/needs';
import * as referenceApi from './api/reference';
import { Navbar } from './components/Navbar';
import { Footer } from './components/Footer';
import { PostPicker } from './components/PostPicker';
import { CodModal } from './components/CodModal';
import { OfferModal } from './components/OfferModal';
import { LoadNotice, Notice } from './components/Notice';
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
import { formatRupiah } from './lib/format';
import { buildHash, PAGE_TITLES, parseHash } from './lib/routes';
import { readJson, writeJson } from './lib/storage';

const CATALOG_POLL_MS = 30000;
const CHAT_POLL_OPEN_MS = 5000;
const CHAT_POLL_IDLE_MS = 15000;

const favoritesKey = (userId) => `metro_store_fav:${userId}`;
const notificationsKey = (userId) => `metro_store_notif:${userId}`;

function currentMonthKey() {
  const wib = new Date(Date.now() + 7 * 60 * 60 * 1000);
  return `${wib.getUTCFullYear()}-${String(wib.getUTCMonth() + 1).padStart(2, '0')}`;
}

function newId() {
  return `n-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
}

/** Pesan baru dari server menjadi notifikasi lokal (sama dengan aplikasi mobile). */
function announcementsFor(thread, added, viewing) {
  const items = [];
  added.forEach((m) => {
    if (m.type === 'text' && m.sender === 'peer' && !viewing) {
      items.push(['Pesan Chat Baru', `${thread.peerName} mengirim pesan tentang ${thread.itemTitle}.`]);
    } else if (m.type === 'offer' && m.sender === 'peer' && !viewing) {
      items.push([
        'Penawaran Baru',
        `${thread.peerName} menawar ${formatRupiah(m.amount)} untuk ${thread.itemTitle}.`,
      ]);
    } else if (m.type === 'cod' && m.sender === 'peer' && !viewing) {
      items.push([
        'Usulan Lokasi COD',
        `${thread.peerName} mengajukan jadwal COD untuk ${thread.itemTitle}.`,
      ]);
    } else if (m.type === 'system') {
      if (m.text.includes('Harga disepakati')) {
        items.push(['Harga Disepakati', `${thread.itemTitle}: ${m.text}`]);
      } else if (m.text.includes('COD')) {
        items.push([
          'Jadwal COD Disepakati',
          `${thread.itemTitle}: jadwal COD dengan ${thread.peerName} masuk kalender.`,
        ]);
      }
    }
  });
  if (items.length > 3) {
    return [
      [
        'Pesan Chat Baru',
        `${items.length} pembaruan baru dari ${thread.peerName} tentang ${thread.itemTitle}.`,
      ],
    ];
  }
  return items;
}

const pendingFromPeer = (thread) =>
  [...(thread?.messages || [])]
    .reverse()
    .find((m) => m.type === 'offer' && m.sender === 'peer' && m.status === 'pending');

const pendingFromMe = (thread) =>
  [...(thread?.messages || [])]
    .reverse()
    .find((m) => m.type === 'offer' && m.sender === 'me' && m.status === 'pending');

export default function App() {
  // ------------------------------------------------------------ layar & halaman
  // booting | boot-error | landing | login | register | app
  const [screen, setScreen] = useState(() => {
    if (getAuthToken()) return 'booting';
    const initial = parseHash(window.location.hash);
    return initial?.screen === 'login' || initial?.screen === 'register' ? initial.screen : 'landing';
  });
  const [bootError, setBootError] = useState('');
  const [page, setPage] = useState('home');
  const [selectedItemId, setSelectedItemId] = useState(null);
  const [selectedNeedId, setSelectedNeedId] = useState(null);
  const [activeThreadId, setActiveThreadId] = useState(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [loginNotice, setLoginNotice] = useState('');

  // ---------------------------------------------------------------- data server
  const [profile, setProfile] = useState(null);
  const [listings, setListings] = useState([]);
  const [needs, setNeeds] = useState([]);
  const [threads, setThreads] = useState([]);
  const [schedules, setSchedules] = useState({});
  const [dataState, setDataState] = useState({ loading: false, error: '' });
  const [reference, setReference] = useState({
    faculties: referenceApi.FALLBACK_FACULTIES,
    organizations: referenceApi.FALLBACK_ORGANIZATIONS,
    categories: referenceApi.FALLBACK_CATEGORIES,
    fromServer: false,
  });

  // ------------------------------------------------------- data tetap di perangkat
  const [favorites, setFavorites] = useState([]);
  const [notifications, setNotifications] = useState([]);

  // -------------------------------------------------------------- jendela kecil
  const [notice, setNotice] = useState(null);
  const [codModalThread, setCodModalThread] = useState(null);
  const [offerTarget, setOfferTarget] = useState(null); // { kind: 'need' | 'listing', item }
  const [postPickerOpen, setPostPickerOpen] = useState(false);

  // Nilai terbaru untuk fungsi yang berjalan di timer (supaya tidak memakai data usang).
  const profileRef = useRef(null);
  const threadsRef = useRef([]);
  const favoritesRef = useRef([]);
  const notificationsRef = useRef([]);
  const viewingIdRef = useRef(null);
  const calendarMonthRef = useRef(currentMonthKey());
  const chatsLoadedRef = useRef(false);
  const syncRunningRef = useRef(null);
  const forceRef = useRef(new Set());
  const hashWrittenRef = useRef(null);
  const bootedRef = useRef(false);

  const showNotice = useCallback((text, kind = 'info') => {
    setNotice({ id: Date.now(), kind, text });
  }, []);

  const closeNotice = useCallback(() => setNotice(null), []);

  // --------------------------------------------------------------- notifikasi lokal
  const updateNotifications = useCallback((updater) => {
    const next = updater(notificationsRef.current);
    notificationsRef.current = next;
    setNotifications(next);
    if (profileRef.current) writeJson(notificationsKey(profileRef.current.id), next);
  }, []);

  const pushNotifications = useCallback(
    (entries) => {
      if (!entries.length) return;
      updateNotifications((prev) =>
        [
          ...entries.map(([title, message]) => ({
            id: newId(),
            title,
            message,
            read: false,
            createdAt: Date.now(),
          })),
          ...prev,
        ].slice(0, 60)
      );
    },
    [updateNotifications]
  );

  const updateFavorites = useCallback((updater) => {
    const next = updater(favoritesRef.current);
    favoritesRef.current = next;
    setFavorites(next);
    if (profileRef.current) writeJson(favoritesKey(profileRef.current.id), next);
  }, []);

  // ---------------------------------------------------------------- muat data
  const refreshCatalog = useCallback(async () => {
    const me = profileRef.current;
    if (!me) return { ok: false, message: '' };
    try {
      const [nextListings, nextNeeds] = await Promise.all([
        listingsApi.fetchListings(me.id),
        needsApi.fetchNeeds(me.id),
      ]);
      if (profileRef.current?.id !== me.id) return { ok: false, message: '' };
      setListings(nextListings);
      setNeeds(nextNeeds);
      return { ok: true, message: '' };
    } catch (error) {
      return { ok: false, message: error.message };
    }
  }, []);

  const loadSchedules = useCallback(async (monthKey) => {
    if (!profileRef.current) return;
    try {
      const rows = await chatApi.fetchCodSchedules(monthKey);
      setSchedules((prev) => ({ ...prev, [monthKey]: rows }));
    } catch {
      // Jadwal dimuat ulang pada kesempatan berikutnya.
    }
  }, []);

  const syncRound = useCallback(
    async (force) => {
      const me = profileRef.current;
      if (!me) return;
      const rows = await chatApi.fetchConversations();
      if (profileRef.current?.id !== me.id) return;

      const announce = chatsLoadedRef.current; // putaran pertama hanya memuat, tanpa notifikasi
      const previous = new Map(threadsRef.current.map((t) => [t.id, t]));
      const next = [];
      const entries = [];
      let dealChanged = false;

      for (const row of rows) {
        const old = previous.get(row.id);
        let thread = {
          ...row,
          messages: old?.messages || [],
          loaded: old?.loaded || false,
          syncMark: old?.syncMark,
        };
        const viewing = row.id === viewingIdRef.current;
        const mustLoad =
          !thread.loaded || thread.syncMark !== row.mark || force.has(row.id) || viewing;

        if (mustLoad) {
          const fresh = await chatApi.fetchMessages(row.id, me.id);
          if (profileRef.current?.id !== me.id) return;
          const known = new Set(thread.messages.map((m) => m.id));
          const added = fresh.filter((m) => !known.has(m.id));
          if (announce) entries.push(...announcementsFor(thread, added, viewing));
          thread = { ...thread, messages: fresh, loaded: true, syncMark: row.mark };
        }
        if (old && old.closed !== row.closed) dealChanged = true;
        next.push(thread);
      }

      threadsRef.current = next;
      setThreads(next);
      chatsLoadedRef.current = true;
      pushNotifications(entries);

      if (dealChanged) {
        void refreshCatalog();
        void loadSchedules(calendarMonthRef.current);
      }

      // Percakapan yang sedang dibuka langsung ditandai dibaca.
      const open = next.find((t) => t.id === viewingIdRef.current);
      if (open && open.unread > 0) {
        chatApi
          .markRead(open.id)
          .then(() => {
            const cleared = threadsRef.current.map((t) =>
              t.id === open.id ? { ...t, unread: 0 } : t
            );
            threadsRef.current = cleared;
            setThreads(cleared);
          })
          .catch(() => {});
      }
    },
    [loadSchedules, pushNotifications, refreshCatalog]
  );

  /** Muat ulang percakapan. `force`: nomor percakapan yang pesannya harus dimuat ulang. */
  const syncChats = useCallback(
    async (force = []) => {
      force.forEach((id) => forceRef.current.add(id));
      if (!profileRef.current) return;
      while (syncRunningRef.current) {
        await syncRunningRef.current;
        if (forceRef.current.size === 0) return;
      }
      const run = (async () => {
        try {
          for (let round = 0; round < 3; round += 1) {
            const ids = new Set(forceRef.current);
            forceRef.current.clear();
            await syncRound(ids);
            if (forceRef.current.size === 0) break;
          }
        } catch {
          // Gagal sementara (jaringan): diulang pada putaran berikutnya.
        }
      })();
      syncRunningRef.current = run;
      await run;
      syncRunningRef.current = null;
    },
    [syncRound]
  );

  const loadEverything = useCallback(async () => {
    setDataState({ loading: true, error: '' });
    const result = await refreshCatalog();
    setDataState({
      loading: false,
      error: result.ok ? '' : result.message || 'Gagal memuat data. Coba lagi.',
    });
    await syncChats();
    await loadSchedules(calendarMonthRef.current);
  }, [loadSchedules, refreshCatalog, syncChats]);

  const loadReference = useCallback(
    () =>
      Promise.allSettled([
        referenceApi.fetchFaculties(),
        referenceApi.fetchOrganizations(),
        referenceApi.fetchCategories(),
      ]).then(([faculties, organizations, categories]) => {
        setReference((prev) => ({
          faculties:
            faculties.status === 'fulfilled' && faculties.value.length
              ? faculties.value
              : prev.faculties,
          organizations:
            organizations.status === 'fulfilled' && organizations.value.length
              ? organizations.value
              : prev.organizations,
          categories:
            categories.status === 'fulfilled' &&
            categories.value.goods.length &&
            categories.value.service.length
              ? categories.value
              : prev.categories,
          fromServer: faculties.status === 'fulfilled' && organizations.status === 'fulfilled',
        }));
      }),
    []
  );

  // ---------------------------------------------------------------- sesi
  const resetSession = useCallback(() => {
    profileRef.current = null;
    threadsRef.current = [];
    favoritesRef.current = [];
    notificationsRef.current = [];
    viewingIdRef.current = null;
    chatsLoadedRef.current = false;
    forceRef.current.clear();
    setProfile(null);
    setListings([]);
    setNeeds([]);
    setThreads([]);
    setSchedules({});
    setFavorites([]);
    setNotifications([]);
    setActiveThreadId(null);
    setSelectedItemId(null);
    setSelectedNeedId(null);
    setCodModalThread(null);
    setOfferTarget(null);
    setDataState({ loading: false, error: '' });
    setPage('home');
  }, []);

  const enterApp = useCallback(
    (me, route) => {
      profileRef.current = me;
      setProfile(me);

      const savedFavorites = readJson(favoritesKey(me.id), []);
      favoritesRef.current = Array.isArray(savedFavorites) ? savedFavorites : [];
      setFavorites(favoritesRef.current);
      const savedNotifications = readJson(notificationsKey(me.id), []);
      notificationsRef.current = Array.isArray(savedNotifications) ? savedNotifications : [];
      setNotifications(notificationsRef.current);

      chatsLoadedRef.current = false;
      void loadReference();
      const target = route && route.screen === 'app' ? route : { page: 'home', id: null };
      setPage(target.page);
      setSelectedItemId(target.page === 'product-detail' ? target.id : null);
      setSelectedNeedId(target.page === 'need-detail' ? target.id : null);
      setActiveThreadId(target.page === 'chat' ? target.id : null);
      setScreen('app');
      void loadEverything();
    },
    [loadEverything, loadReference]
  );

  // Buka aplikasi: cek sesi yang tersimpan di browser.
  useEffect(() => {
    if (bootedRef.current) return;
    bootedRef.current = true;

    void loadReference();

    // Tanpa sesi tersimpan, layar awal (landing, masuk, atau daftar) sudah ditentukan di useState.
    if (!getAuthToken()) return;
    const initial = parseHash(window.location.hash);
    authApi
      .fetchMe()
      .then((me) => enterApp(me, initial))
      .catch((error) => {
        if (error.status === 401) {
          setAuthToken('');
          setLoginNotice('Sesi berakhir. Masuk lagi untuk melanjutkan.');
          setScreen('login');
        } else {
          setBootError(error.message);
          setScreen('boot-error');
        }
      });
  }, [enterApp, loadReference]);

  // Halaman daftar membutuhkan daftar fakultas dan organisasi dari server; coba lagi bila tadi gagal.
  useEffect(() => {
    if (screen === 'register' && !reference.fromServer) void loadReference();
  }, [screen, reference.fromServer, loadReference]);

  // Server menolak token (sesi berakhir atau dicabut).
  useEffect(() => {
    onUnauthorized(() => {
      setAuthToken('');
      resetSession();
      setLoginNotice('Sesi berakhir. Masuk lagi untuk melanjutkan.');
      setScreen('login');
    });
    return () => onUnauthorized(null);
  }, [resetSession]);

  // Perubahan hash dari tombol back/forward browser.
  useEffect(() => {
    const onHashChange = () => {
      if (hashWrittenRef.current === window.location.hash) {
        hashWrittenRef.current = null;
        return;
      }
      const parsed = parseHash(window.location.hash);
      if (!parsed) return;
      if (!profileRef.current) {
        setScreen((current) => {
          if (current === 'booting' || current === 'boot-error') return current;
          return parsed.screen === 'app' ? 'login' : parsed.screen;
        });
        return;
      }
      if (parsed.screen !== 'app') {
        setScreen('app');
        setPage('home');
        return;
      }
      setPage(parsed.page);
      if (parsed.page === 'product-detail') setSelectedItemId(parsed.id);
      if (parsed.page === 'need-detail') setSelectedNeedId(parsed.id);
      if (parsed.page === 'chat') setActiveThreadId(parsed.id);
    };
    window.addEventListener('hashchange', onHashChange);
    return () => window.removeEventListener('hashchange', onHashChange);
  }, []);

  // Tulis hash sesuai layar saat ini.
  useEffect(() => {
    if (screen === 'booting' || screen === 'boot-error') return;
    const target = buildHash({
      screen,
      page,
      itemId: selectedItemId,
      needId: selectedNeedId,
      threadId: activeThreadId,
    });
    if (window.location.hash !== target) {
      hashWrittenRef.current = target;
      window.location.hash = target;
    }
  }, [screen, page, selectedItemId, selectedNeedId, activeThreadId]);

  // Percakapan yang sedang dilihat (chat terbuka).
  const effectiveThreadId = activeThreadId ?? threads[0]?.id ?? null;
  useEffect(() => {
    viewingIdRef.current = screen === 'app' && page === 'chat' ? effectiveThreadId : null;
    if (viewingIdRef.current) void syncChats([viewingIdRef.current]);
  }, [screen, page, effectiveThreadId, syncChats]);

  useEffect(() => {
    threadsRef.current = threads;
  }, [threads]);

  // Muat ulang berkala: iklan dan kebutuhan tiap 30 detik, chat tiap 5 detik saat chat terbuka.
  useEffect(() => {
    if (screen !== 'app') return undefined;
    const catalogTimer = setInterval(() => {
      if (!document.hidden) void refreshCatalog();
    }, CATALOG_POLL_MS);
    const chatTimer = setInterval(
      () => {
        if (!document.hidden) void syncChats();
      },
      page === 'chat' ? CHAT_POLL_OPEN_MS : CHAT_POLL_IDLE_MS
    );
    return () => {
      clearInterval(catalogTimer);
      clearInterval(chatTimer);
    };
  }, [screen, page, refreshCatalog, syncChats]);

  // Judul tab browser.
  useEffect(() => {
    if (screen === 'landing') {
      document.title = 'Metro Store — Marketplace Mahasiswa Unand';
    } else if (screen === 'login') {
      document.title = 'Masuk — Metro Store';
    } else if (screen === 'register') {
      document.title = 'Daftar Akun — Metro Store';
    } else if (screen === 'app') {
      const item = listings.find((l) => l.id === selectedItemId);
      const need = needs.find((n) => n.id === selectedNeedId);
      if (page === 'product-detail' && item) document.title = `${item.title} — Metro Store`;
      else if (page === 'need-detail' && need) document.title = `${need.title} — Metro Store`;
      else document.title = `${PAGE_TITLES[page] || 'Beranda'} — Metro Store`;
    }
  }, [screen, page, selectedItemId, selectedNeedId, listings, needs]);

  // Kembali ke atas setiap ganti layar atau halaman.
  useEffect(() => {
    window.scrollTo({ top: 0, left: 0, behavior: 'auto' });
  }, [screen, page, selectedItemId, selectedNeedId]);

  // ------------------------------------------------------------- akun
  const handleLogin = useCallback(
    async (email, password) => {
      try {
        const me = await authApi.login(email, password);
        setLoginNotice('');
        enterApp(me, null);
        return { ok: true };
      } catch (error) {
        return { ok: false, message: error.message };
      }
    },
    [enterApp]
  );

  const handleRegister = useCallback(
    async (payload) => {
      try {
        const me = await authApi.register(payload);
        setLoginNotice('');
        enterApp(me, null);
        return { ok: true };
      } catch (error) {
        return { ok: false, message: error.message };
      }
    },
    [enterApp]
  );

  const handleLogout = useCallback(async () => {
    await authApi.logout();
    resetSession();
    setLoginNotice('');
    setScreen('landing');
  }, [resetSession]);

  const handleUpdateProfile = useCallback(
    async (values) => {
      const current = profileRef.current;
      if (!current) return { ok: false, message: 'Belum masuk.' };
      try {
        const me = await authApi.updateMe({
          name: current.name,
          faculty: current.faculty,
          program: current.major,
          organizations: current.organizations,
          experiences: current.experiences,
          note: current.note,
          ...values,
        });
        profileRef.current = me;
        setProfile(me);
        return { ok: true };
      } catch (error) {
        return { ok: false, message: error.message };
      }
    },
    []
  );

  // ------------------------------------------------------------- navigasi
  // Pindah halaman. Untuk 'chat', argumen kedua boleh berisi id percakapan yang ingin dibuka.
  const navigate = useCallback((nextPage, argument) => {
    // 'post' membuka pilihan jenis iklan (MARKET atau NEED), seperti di aplikasi mobile.
    if (nextPage === 'post') {
      setPostPickerOpen(true);
      return;
    }
    if (nextPage === 'chat' && Number.isInteger(argument)) setActiveThreadId(argument);
    setPage(nextPage);
  }, []);

  const handleSelectItem = useCallback((item) => {
    setSelectedItemId(item.id);
    setPage('product-detail');
  }, []);

  const handleSelectNeed = useCallback((need) => {
    setSelectedNeedId(need.id);
    setPage('need-detail');
  }, []);

  const handleToggleFavorite = useCallback(
    (itemId) => {
      updateFavorites((prev) =>
        prev.includes(itemId) ? prev.filter((id) => id !== itemId) : [...prev, itemId]
      );
    },
    [updateFavorites]
  );

  // ------------------------------------------------------------- iklan & kebutuhan
  const handlePublishListing = useCallback(
    async (values) => {
      const me = profileRef.current;
      if (!me) return { ok: false, message: 'Belum masuk.' };
      try {
        const created = await listingsApi.createListing(values, me.id);
        setListings((prev) => [created, ...prev.filter((l) => l.id !== created.id)]);
        pushNotifications([
          ['Iklan Berhasil Dipublikasikan', `Iklan ${created.title} sudah tayang di Marketplace.`],
        ]);
        setPage('marketplace');
        void refreshCatalog();
        return { ok: true };
      } catch (error) {
        return { ok: false, message: error.message };
      }
    },
    [pushNotifications, refreshCatalog]
  );

  const handlePublishNeed = useCallback(
    async (values) => {
      const me = profileRef.current;
      if (!me) return { ok: false, message: 'Belum masuk.' };
      try {
        const created = await needsApi.createNeed(values, me.id);
        setNeeds((prev) => [created, ...prev.filter((n) => n.id !== created.id)]);
        pushNotifications([
          ['Permintaan Dipublikasikan', `Kebutuhan ${created.title} sudah tayang di Need It.`],
        ]);
        setPage('need-it');
        void refreshCatalog();
        return { ok: true };
      } catch (error) {
        return { ok: false, message: error.message };
      }
    },
    [pushNotifications, refreshCatalog]
  );

  const handleDeleteListing = useCallback(
    async (id) => {
      try {
        await listingsApi.deleteListing(id);
        setListings((prev) => prev.filter((l) => l.id !== id));
        updateFavorites((prev) => prev.filter((x) => x !== id));
        showNotice('Iklan sudah dihapus.');
        setPage((current) => (current === 'product-detail' ? 'marketplace' : current));
      } catch (error) {
        showNotice(error.message, 'error');
      }
    },
    [showNotice, updateFavorites]
  );

  const handleDeleteNeed = useCallback(
    async (id) => {
      try {
        await needsApi.deleteNeed(id);
        setNeeds((prev) => prev.filter((n) => n.id !== id));
        showNotice('Permintaan sudah dihapus.');
        setPage((current) => (current === 'need-detail' ? 'need-it' : current));
      } catch (error) {
        showNotice(error.message, 'error');
      }
    },
    [showNotice]
  );

  // ------------------------------------------------------------- chat
  const openThread = useCallback(
    async ({ listing, need, offerPrice }) => {
      try {
        const conversation = await chatApi.openConversation(
          listing ? { listingId: listing.id } : { needId: need.id }
        );
        if (offerPrice) await chatApi.sendOffer(conversation.id, offerPrice);
        viewingIdRef.current = conversation.id;
        await syncChats([conversation.id]);
        setActiveThreadId(conversation.id);
        setPage('chat');
        return { ok: true };
      } catch (error) {
        showNotice(error.message, 'error');
        return { ok: false, message: error.message };
      }
    },
    [showNotice, syncChats]
  );

  const runThreadAction = useCallback(
    async (threadId, action, { refresh = false } = {}) => {
      try {
        await action();
      } catch (error) {
        showNotice(error.message || 'Gagal memproses. Coba lagi.', 'error');
        await syncChats([threadId]);
        return { ok: false, message: error.message };
      }
      await syncChats([threadId]);
      if (refresh) {
        void refreshCatalog();
        void loadSchedules(calendarMonthRef.current);
      }
      return { ok: true };
    },
    [loadSchedules, refreshCatalog, showNotice, syncChats]
  );

  const handleSendText = useCallback(
    (thread, text) => {
      const body = String(text || '').trim();
      if (!body) return Promise.resolve({ ok: false });
      return runThreadAction(thread.id, () => chatApi.sendText(thread.id, body));
    },
    [runThreadAction]
  );

  const handleSendOffer = useCallback(
    (thread, price) => {
      if (thread.closed) {
        showNotice('Transaksi ini sudah selesai.');
        return Promise.resolve({ ok: false });
      }
      return runThreadAction(thread.id, () => chatApi.sendOffer(thread.id, price));
    },
    [runThreadAction, showNotice]
  );

  /**
   * "Harga Pas": menyetujui tawaran lawan. Bila belum ada, app mengirim penawaran di harga awal
   * dan menunggu lawan menyetujuinya (server hanya mencatat harga lewat penawaran yang disetujui).
   */
  const handleAcceptPrice = useCallback(
    (thread) => {
      if (thread.closed) return Promise.resolve({ ok: false });
      const offer = pendingFromPeer(thread);
      if (offer?.offerId) {
        return runThreadAction(thread.id, () => chatApi.acceptOffer(offer.offerId));
      }
      if (thread.basePrice < 1) {
        showNotice('Belum ada tawaran. Ajukan harga lewat tombol Tawar.');
        return Promise.resolve({ ok: false });
      }
      if (pendingFromMe(thread)?.amount === thread.basePrice) {
        showNotice(`Penawaran harga awal sudah terkirim. Menunggu ${thread.peerName}.`);
        return Promise.resolve({ ok: false });
      }
      showNotice(`Penawaran harga awal dikirim. Menunggu ${thread.peerName} menyetujui.`);
      return runThreadAction(thread.id, () => chatApi.sendOffer(thread.id, thread.basePrice));
    },
    [runThreadAction, showNotice]
  );

  const handleRejectOffer = useCallback(
    (thread) => {
      const offer = pendingFromPeer(thread);
      if (!offer?.offerId) {
        showNotice('Belum ada tawaran dari lawan chat.');
        return Promise.resolve({ ok: false });
      }
      return runThreadAction(thread.id, () => chatApi.rejectOffer(offer.offerId));
    },
    [runThreadAction, showNotice]
  );

  const handleProposeCod = useCallback(
    async ({ threadId, place, scheduledAt, note }) => {
      const result = await runThreadAction(threadId, () =>
        chatApi.proposeCod(threadId, { place, scheduledAt, note })
      );
      return result;
    },
    [runThreadAction]
  );

  const handleApproveCod = useCallback(
    (thread, message) =>
      runThreadAction(thread.id, () => chatApi.approveCod(message.codId), { refresh: true }),
    [runThreadAction]
  );

  const handleRejectCod = useCallback(
    (thread, message) => runThreadAction(thread.id, () => chatApi.rejectCod(message.codId)),
    [runThreadAction]
  );

  const handleSubmitOffer = useCallback(
    async (target, price) => {
      const amount = Number(price) || 0;
      if (!target || amount < 1) return;
      setOfferTarget(null);
      if (target.kind === 'listing') {
        await openThread({ listing: target.item, offerPrice: amount });
      } else {
        await openThread({ need: target.item, offerPrice: amount });
      }
    },
    [openThread]
  );

  const handleMonthChange = useCallback(
    (monthKey) => {
      calendarMonthRef.current = monthKey;
      void loadSchedules(monthKey);
    },
    [loadSchedules]
  );

  // ------------------------------------------------------------- turunan
  const selectedItem = useMemo(
    () => listings.find((l) => l.id === selectedItemId) || null,
    [listings, selectedItemId]
  );
  const selectedNeed = useMemo(
    () => needs.find((n) => n.id === selectedNeedId) || null,
    [needs, selectedNeedId]
  );
  const myListings = useMemo(() => listings.filter((l) => l.mine), [listings]);
  const myNeeds = useMemo(() => needs.filter((n) => n.mine), [needs]);
  const favoriteItems = useMemo(
    () => listings.filter((l) => favorites.includes(l.id)),
    [listings, favorites]
  );
  const unreadNotifications = useMemo(
    () => notifications.filter((n) => !n.read).length,
    [notifications]
  );
  const chatUnread = useMemo(
    () => threads.reduce((sum, t) => sum + (t.unread || 0), 0),
    [threads]
  );

  const openCodThread = useMemo(
    () => threads.find((t) => t.id === codModalThread) || null,
    [threads, codModalThread]
  );

  // ------------------------------------------------------------- layar non-aplikasi
  if (screen === 'booting') {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#f2f9f4] text-sm font-semibold text-[#156b34]">
        Menghubungkan ke server…
      </div>
    );
  }

  if (screen === 'boot-error') {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#f2f9f4] px-4">
        <div className="w-full max-w-sm rounded-2xl border border-[#d6e4da] bg-white p-6 text-center shadow-sm">
          <p className="text-sm font-bold text-[#111827]">Server belum bisa dihubungi</p>
          <p className="mt-2 text-xs leading-relaxed text-[#4b5563]">{bootError}</p>
          <div className="mt-4 flex flex-col gap-2">
            <button
              type="button"
              onClick={() => window.location.reload()}
              className="rounded-lg bg-[#156b34] px-4 py-2 text-xs font-bold text-white hover:bg-[#115529]"
            >
              Coba lagi
            </button>
            <button
              type="button"
              onClick={() => {
                setAuthToken('');
                setBootError('');
                setScreen('login');
              }}
              className="rounded-lg border border-[#cbd5e1] bg-white px-4 py-2 text-xs font-bold text-[#111827] hover:bg-[#f9fafb]"
            >
              Masuk dengan akun lain
            </button>
          </div>
        </div>
      </div>
    );
  }

  if (screen === 'landing') {
    return (
      <LandingPage
        onGoRegister={() => setScreen('register')}
        onGoLogin={() => setScreen('login')}
      />
    );
  }

  if (screen === 'login') {
    return (
      <LoginPage
        notice={loginNotice}
        onBackToLanding={() => setScreen('landing')}
        onGoRegister={() => setScreen('register')}
        onLogin={handleLogin}
      />
    );
  }

  if (screen === 'register') {
    return (
      <RegisterPage
        reference={reference}
        onBackToLanding={() => setScreen('landing')}
        onGoLogin={() => setScreen('login')}
        onRegister={handleRegister}
      />
    );
  }

  // ------------------------------------------------------------- aplikasi
  const canDeleteItem = Boolean(selectedItem?.mine);
  const canDeleteNeed = Boolean(selectedNeed?.mine);

  return (
    <div className="min-h-screen overflow-x-clip bg-[#f2f9f4] text-[#111827]">
      <Navbar
        activePage={page}
        onNavigate={navigate}
        unreadCount={unreadNotifications}
        chatUnread={chatUnread}
        currentProfile={profile}
      />

      <Notice notice={notice} onClose={closeNotice} />
      <LoadNotice
        message={dataState.error}
        onRetry={() => {
          void loadEverything();
        }}
      />

      <main className="min-w-0">
        {page === 'home' && (
          <HomePage
            items={listings}
            needs={needs}
            loading={dataState.loading}
            favorites={favorites}
            onToggleFavorite={handleToggleFavorite}
            onSelectItem={handleSelectItem}
            onNavigate={navigate}
            onSearchSubmit={(q) => {
              setSearchQuery(q);
              setPage('marketplace');
            }}
          />
        )}

        {page === 'marketplace' && (
          <MarketplacePage
            items={listings}
            loading={dataState.loading}
            favorites={favorites}
            onToggleFavorite={handleToggleFavorite}
            onSelectItem={handleSelectItem}
            initialQuery={searchQuery}
          />
        )}

        {page === 'product-detail' && (
          <ProductDetailPage
            item={selectedItem}
            loading={dataState.loading}
            isFavorite={selectedItem ? favorites.includes(selectedItem.id) : false}
            canDelete={canDeleteItem}
            onDeleteItem={handleDeleteListing}
            onToggleFavorite={handleToggleFavorite}
            onBack={() => setPage('marketplace')}
            onStartChat={(item) => {
              void openThread({ listing: item });
            }}
            onOpenOffer={(item) => setOfferTarget({ kind: 'listing', item })}
          />
        )}

        {page === 'chat' && (
          <ChatPage
            threads={threads}
            activeThreadId={effectiveThreadId}
            onSelectThread={(id) => setActiveThreadId(id)}
            onSendText={handleSendText}
            onSendOffer={handleSendOffer}
            onAcceptPrice={handleAcceptPrice}
            onRejectOffer={handleRejectOffer}
            onApproveCod={handleApproveCod}
            onRejectCod={handleRejectCod}
            onOpenCod={(thread) => setCodModalThread(thread.id)}
          />
        )}

        {page === 'need-it' && (
          <NeedItPage
            needs={needs}
            loading={dataState.loading}
            onSelectNeed={handleSelectNeed}
            onOpenCreateNeed={() => setPage('post-need')}
          />
        )}

        {page === 'need-detail' && (
          <NeedDetailPage
            need={selectedNeed}
            loading={dataState.loading}
            canDelete={canDeleteNeed}
            onDeleteNeed={handleDeleteNeed}
            onBack={() => setPage('need-it')}
            onContactRequester={(need) => {
              void openThread({ need });
            }}
            onOpenOfferModal={(need) => setOfferTarget({ kind: 'need', item: need })}
          />
        )}

        {page === 'post-market' && (
          <PostMarketPage
            categories={reference.categories}
            onCancel={() => setPage('marketplace')}
            onPublish={handlePublishListing}
          />
        )}

        {page === 'post-need' && (
          <PostNeedPage
            categories={reference.categories}
            onCancel={() => setPage('need-it')}
            onPublish={handlePublishNeed}
          />
        )}

        {page === 'calendar' && (
          <CalendarPage
            schedulesByMonth={schedules}
            onMonthChange={handleMonthChange}
            onNavigate={navigate}
          />
        )}

        {page === 'notifications' && (
          <NotificationsPage
            notifications={notifications}
            onMarkAllRead={() =>
              updateNotifications((prev) => prev.map((n) => ({ ...n, read: true })))
            }
            onMarkOneRead={(id) =>
              updateNotifications((prev) =>
                prev.map((n) => (n.id === id ? { ...n, read: true } : n))
              )
            }
          />
        )}

        {page === 'profile' && (
          <ProfilePage
            profile={profile}
            organizations={reference.organizations}
            onUpdateProfile={handleUpdateProfile}
            onLogout={() => {
              void handleLogout();
            }}
            myMarketItems={myListings}
            myNeedItems={myNeeds}
            favoriteItems={favoriteItems}
            onSelectMarketItem={handleSelectItem}
            onSelectNeedItem={handleSelectNeed}
          />
        )}
      </main>

      <Footer />

      <CodModal
        key={openCodThread?.id ?? 'cod-closed'}
        thread={openCodThread}
        onClose={() => setCodModalThread(null)}
        onSubmitCod={handleProposeCod}
      />

      <PostPicker
        open={postPickerOpen}
        onClose={() => setPostPickerOpen(false)}
        onChoose={(nextPage) => {
          setPostPickerOpen(false);
          setPage(nextPage);
        }}
      />

      <OfferModal
        key={offerTarget ? `${offerTarget.kind}-${offerTarget.item.id}` : 'offer-closed'}
        target={offerTarget}
        onClose={() => setOfferTarget(null)}
        onSubmitOffer={handleSubmitOffer}
      />
    </div>
  );
}
