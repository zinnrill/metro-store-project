import 'dart:async';
import 'dart:convert';
import 'package:flutter/foundation.dart';
import 'package:shared_preferences/shared_preferences.dart';
import 'api.dart';
import 'data.dart';
import 'messenger.dart';
import 'rules.dart';

/// Sesi, profil, favorit, iklan, chat, dan jadwal COD disimpan di HP. Foto iklan yang diunggah tidak ikut disimpan.
/// Bila dijalankan dengan --dart-define=API_URL, akun, iklan, kebutuhan, chat, penawaran, dan COD memakai server
/// (lihat api.dart): data diambil dari server, dan chat dimuat ulang tiap beberapa detik. Favorit dan notifikasi tetap di HP.
class AppState extends ChangeNotifier {
  User? user;
  String? token;
  List<Listing> listings = _initialListings();
  List<NeedRequest> needs = _initialNeeds();
  final conversations = <Conversation>[];
  final notices = <Notice>[];
  final saved = <String>{};

  // Dengan server (API_URL diisi) daftar dimulai kosong lalu diisi dari server.
  static List<Listing> _initialListings() => Api.enabled ? <Listing>[] : seedListings();
  static List<NeedRequest> _initialNeeds() => Api.enabled ? <NeedRequest>[] : seedNeeds();

  int get unread => notices.where((n) => !n.read).length;

  static const _dataKey = 'appdata';

  Map<String, dynamic> _snapshot() => {
        'listings': [for (final l in listings) l.toJson()],
        'needs': [for (final n in needs) n.toJson()],
        'conversations': Api.enabled ? <Map<String, dynamic>>[] : [for (final c in conversations) c.toJson()],
        'notices': [for (final n in notices) n.toJson()],
      };

  void _loadSnapshot(Map<String, dynamic> j) {
    final ls = [for (final x in j['listings'] as List) Listing.fromJson(x as Map<String, dynamic>)];
    final ns = [for (final x in j['needs'] as List) NeedRequest.fromJson(x as Map<String, dynamic>)];
    final cs = <Conversation>[];
    if (!Api.enabled) {
      for (final x in j['conversations'] as List) {
        final m = x as Map<String, dynamic>;
        final listingId = m['listingId'] as String?, needId = m['needId'] as String?;
        cs.add(Conversation.fromJson(m,
            listing: listingId == null ? null : ls.firstWhere((l) => l.id == listingId),
            need: needId == null ? null : ns.firstWhere((n) => n.id == needId)));
      }
    }
    final nt = [for (final x in j['notices'] as List) Notice.fromJson(x as Map<String, dynamic>)];
    listings = ls;
    needs = ns;
    conversations
      ..clear()
      ..addAll(cs);
    notices
      ..clear()
      ..addAll(nt);
  }

  /// Setiap perubahan data ikut disimpan ke HP.
  @override
  void notifyListeners() {
    super.notifyListeners();
    _save();
  }

  Future<void> _save() async {
    if (user == null) return;
    try {
      final prefs = await SharedPreferences.getInstance();
      if (user == null) return; // logout terjadi selagi menyimpan
      await prefs.setString(_dataKey, jsonEncode(_snapshot()));
    } catch (_) {
      // Gagal menyimpan tidak boleh mengganggu aplikasi.
    }
  }

  /// Dipanggil sekali saat aplikasi dibuka.
  Future<void> restore() async {
    final prefs = await SharedPreferences.getInstance();
    final raw = prefs.getString('user');
    if (raw == null || !(prefs.getBool('loggedIn') ?? false)) return;
    user = User.fromJson(jsonDecode(raw) as Map<String, dynamic>);
    token = prefs.getString('token');
    if (Api.enabled && token == null) {
      user = null; // sesi dari mode lokal tidak punya token server: login ulang
      return;
    }
    saved.addAll(prefs.getStringList('saved') ?? []);
    final data = prefs.getString(_dataKey);
    if (data != null) {
      try {
        _loadSnapshot(jsonDecode(data) as Map<String, dynamic>);
      } catch (_) {
        // Data lama rusak: pakai data contoh.
      }
    }
  }

  /// Dengan server: daftar atau login ke API dulu (melempar ApiException bila ditolak).
  Future<void> signIn(User u, {required bool isNew, String? password, Uint8List? ktm}) async {
    String? newToken;
    User? fromServer;
    if (Api.enabled) {
      // Jawaban server berisi token dan profil lengkap (nama, NIM, prodi, id akun), jadi profil dipakai dari sana.
      final data = isNew ? await Api.register(u, password ?? '', ktm: ktm) : await Api.login(u.email, password ?? '');
      newToken = Api.tokenOf(data);
      fromServer = Api.userOf(data);
    }
    token = newToken;
    _tokenRejected = false;
    final prefs = await SharedPreferences.getInstance();
    final raw = prefs.getString('user');
    final old = raw == null ? null : User.fromJson(jsonDecode(raw) as Map<String, dynamic>);
    final sameAccount = old?.nim == (fromServer ?? u).nim;
    // Login ulang dengan NIM yang sama memakai profil lengkap saat daftar.
    user = fromServer ?? ((!isNew && sameAccount) ? old : u);
    saved.clear();
    if (sameAccount) {
      saved.addAll(prefs.getStringList('saved') ?? []);
    } else {
      await prefs.remove('saved');
    }
    await prefs.setString('user', jsonEncode(user!.toJson()));
    await prefs.setBool('loggedIn', true);
    if (token == null) {
      await prefs.remove('token');
    } else {
      await prefs.setString('token', token!);
    }
    notifyListeners();
    unawaited(refresh());
  }

  Future<void> signOut() async {
    final prefs = await SharedPreferences.getInstance();
    // user dikosongkan lebih dulu agar penyimpanan otomatis berhenti menulis data lama.
    final oldToken = token;
    token = null;
    user = null;
    _stopPolling();
    _dataLoaded = false;
    loading = false;
    loadError = null;
    conversations.clear();
    notices.clear();
    saved.clear();
    listings = _initialListings();
    needs = _initialNeeds();
    await prefs.setBool('loggedIn', false);
    await prefs.remove('token');
    await prefs.remove(_dataKey);
    notifyListeners();
    if (Api.enabled && oldToken != null) {
      try {
        await Api.logout(oldToken);
      } catch (_) {
        // Sesi lokal tetap dihapus walau server tidak terjangkau.
      }
    }
  }

  bool _refreshing = false;
  bool _dataLoaded = false;

  /// Dengan server: true selama iklan dan kebutuhan pertama kali dimuat (layar menampilkan "Memuat data...").
  bool loading = false;

  /// Dengan server: pesan bila pemuatan data terakhir gagal; null bila berhasil.
  String? loadError;

  /// Ambil iklan, kebutuhan, dan percakapan dari server. Tanpa server tidak melakukan apa-apa.
  /// [quiet]: pembaruan berkala di latar belakang; kegagalannya tidak dibuatkan pemberitahuan.
  Future<void> refresh({bool quiet = false}) async {
    final t = token;
    if (!Api.enabled || t == null || user == null) return;
    _startPolling();
    if (_refreshing) return;
    _refreshing = true;
    if (!_dataLoaded) {
      loading = true;
      notifyListeners();
    }
    try {
      if (user!.id == null) await _fillUserId(t);
      final mineListings = await Api.listings(t, mine: true);
      final allListings = await Api.listings(t);
      final mineNeeds = await Api.needs(t, mine: true);
      final allNeeds = await Api.needs(t);
      if (user == null) return; // logout terjadi selagi memuat
      final mineListingIds = {for (final l in mineListings) l.id};
      final mineNeedIds = {for (final n in mineNeeds) n.id};
      listings = [...mineListings, ...allListings.where((l) => !mineListingIds.contains(l.id))];
      needs = [...mineNeeds, ...allNeeds.where((n) => !mineNeedIds.contains(n.id))];
      _dataLoaded = true;
      loadError = null;
      loading = false;
      notifyListeners();
      await syncChats();
    } catch (e) {
      if (_rejected(e)) return;
      // Pembaruan berkala yang gagal tidak mengganggu layar yang sudah berisi data.
      if (!quiet || !_dataLoaded) loadError = 'Data belum bisa dimuat. Server tidak terjangkau.';
      if (!quiet) notify('Gagal Memuat Data', 'Server tidak terjangkau. Periksa koneksi lalu coba lagi.');
    } finally {
      _refreshing = false;
      if (loading) {
        loading = false;
        notifyListeners();
      }
    }
  }

  /// Sesi yang tersimpan sebelum ada id akun: ambil profil dari server sekali.
  Future<void> _fillUserId(String t) async {
    final me = Api.userFromJson(await Api.me(t));
    if (user == null) return; // logout terjadi selagi memuat
    user = me;
    final data = jsonEncode(me.toJson());
    SharedPreferences.getInstance().then((p) => p.setString('user', data));
  }

  /// Dipanggil setelah profil diedit.
  void changed() {
    final data = jsonEncode(user!.toJson());
    SharedPreferences.getInstance().then((p) => p.setString('user', data));
    final t = token;
    if (Api.enabled && t != null) Api.updateMe(user!, t).catchError((_) {});
    notifyListeners();
  }

  void notify(String title, String body) {
    notices.insert(0, Notice(title, body));
    notifyListeners();
  }

  void readAll() {
    for (final n in notices) {
      n.read = true;
    }
    notifyListeners();
  }

  void toggleSaved(String id) {
    if (!saved.remove(id)) saved.add(id);
    final ids = saved.toList();
    SharedPreferences.getInstance().then((p) => p.setStringList('saved', ids));
    notifyListeners();
  }

  void addListing(Listing l) {
    listings.insert(0, l);
    notify('Iklan Berhasil Dipublikasikan', 'Iklan ${l.title} sudah tayang di Marketplace.');
    _sendListing(l);
  }

  Future<void> _sendListing(Listing l) async {
    final t = token;
    if (!Api.enabled || t == null) return;
    try {
      final created = await Api.createListing(l, t);
      final i = listings.indexOf(l);
      if (i >= 0) listings[i] = created;
      notifyListeners();
    } catch (_) {
      notify('Iklan Belum Terkirim', 'Iklan ${l.title} baru tersimpan di HP karena server tidak terjangkau.');
    }
  }

  void addNeed(NeedRequest n) {
    needs.insert(0, n);
    notify('Permintaan Dipublikasikan', 'Kebutuhan ${n.title} sudah tayang di Need It.');
    _sendNeed(n);
  }

  Future<void> _sendNeed(NeedRequest n) async {
    final t = token;
    if (!Api.enabled || t == null) return;
    try {
      final created = await Api.createNeed(n, t);
      final i = needs.indexOf(n);
      if (i >= 0) needs[i] = created;
      notifyListeners();
    } catch (_) {
      notify('Kebutuhan Belum Terkirim', 'Kebutuhan ${n.title} baru tersimpan di HP karena server tidak terjangkau.');
    }
  }

  Conversation openListing(Listing l) => _open(l.id,
      () => Conversation(id: l.id, title: l.title, peer: l.seller, basePrice: l.price, peerIsSeller: true, listing: l));

  Conversation openNeed(NeedRequest n) => _open(n.id,
      () => Conversation(id: n.id, title: n.title, peer: n.requester, basePrice: n.budget, peerIsSeller: false, need: n));

  Conversation _open(String id, Conversation Function() create) {
    for (final c in conversations) {
      if (c.id == id) return c;
      // Dengan server, percakapan yang dimuat dari server punya id sendiri; cocokkan lewat iklan atau kebutuhannya.
      if (Api.enabled && (c.listing?.id == id || c.need?.id == id)) return c;
    }
    final c = create();
    conversations.insert(0, c);
    if (Api.enabled) c.connecting = _connect(c);
    return c;
  }

  void _later(VoidCallback action) {
    final owner = user;
    Timer(const Duration(milliseconds: 1500), () {
      if (user != owner) return; // sudah logout
      action();
      notifyListeners();
    });
  }

  void sendText(Conversation c, String text) {
    if (text.trim().isEmpty) return;
    if (Api.enabled) {
      final body = text.trim();
      unawaited(_serverAction(c, (t, id) => Api.sendMessage(t, '$id', body)));
      return;
    }
    c.messages.add(Message(MsgType.text, text: text.trim(), mine: true));
    notifyListeners();
    _later(() {
      c.messages.add(Message(MsgType.text, text: 'Baik, Kak. Silakan ajukan penawaran harganya.'));
      notify('Pesan Chat Baru', '${c.peer} membalas tentang ${c.title}.');
    });
  }

  Message? pendingFromPeer(Conversation c) {
    for (final m in c.messages.reversed) {
      if (m.type == MsgType.offer && !m.mine && m.status == MsgStatus.pending) return m;
    }
    return null;
  }

  Message? _pendingFromMe(Conversation c) {
    for (final m in c.messages.reversed) {
      if (m.type == MsgType.offer && m.mine && m.status == MsgStatus.pending) return m;
    }
    return null;
  }

  void sendOffer(Conversation c, int price) {
    if (!canOffer(closed: c.closed)) return;
    if (Api.enabled) {
      unawaited(_serverAction(c, (t, id) => Api.sendOffer(t, '$id', price)));
      return;
    }
    pendingFromPeer(c)?.status = MsgStatus.countered;
    final offer = Message(MsgType.offer, price: price, mine: true);
    c.messages.add(offer);
    c.agreedPrice = null; // tawaran baru membatalkan kesepakatan harga lama
    if (c.need != null) c.need!.offerCount++;
    notifyListeners();
    _later(() {
      if (c.closed || offer.status != MsgStatus.pending) return;
      if (peerAccepts(price, c.basePrice, peerIsSeller: c.peerIsSeller)) {
        offer.status = MsgStatus.accepted;
        _agree(c, price);
      } else {
        offer.status = MsgStatus.countered;
        final counter = counterPrice(price, c.basePrice);
        c.messages.add(Message(MsgType.offer, price: counter));
        notify('Penawaran Tandingan', '${c.peer} menawar ${rupiah(counter)} untuk ${c.title}.');
      }
    });
  }

  /// Tombol "Harga Pas": setuju tawaran lawan, atau harga awal bila belum ada.
  void acceptPrice(Conversation c) {
    if (c.closed) return;
    if (Api.enabled) {
      _acceptOnServer(c);
      return;
    }
    final offer = pendingFromPeer(c);
    offer?.status = MsgStatus.accepted;
    _agree(c, offer?.price ?? c.basePrice);
  }

  /// Server hanya mencatat harga lewat penawaran yang disetujui pihak lain. Jadi "Harga Pas" menyetujui
  /// tawaran lawan; bila belum ada, app mengirim penawaran di harga awal dan menunggu lawan menyetujuinya.
  void _acceptOnServer(Conversation c) {
    final ref = pendingFromPeer(c)?.refId;
    if (ref != null) {
      unawaited(_serverAction(c, (t, id) => Api.acceptOffer(t, '$ref')));
      return;
    }
    if (c.basePrice < 1) {
      tell('Belum ada tawaran. Ajukan harga lewat tombol Tawar.');
      return;
    }
    if (_pendingFromMe(c)?.price == c.basePrice) {
      tell('Penawaran harga awal sudah terkirim. Menunggu ${c.peer}.');
      return;
    }
    unawaited(_serverAction(c, (t, id) => Api.sendOffer(t, '$id', c.basePrice)));
    tell('Penawaran harga awal dikirim. Menunggu ${c.peer} menyetujui.');
  }

  void rejectOffer(Conversation c) {
    if (Api.enabled) {
      final ref = pendingFromPeer(c)?.refId;
      if (ref != null) unawaited(_serverAction(c, (t, id) => Api.rejectOffer(t, '$ref')));
      return;
    }
    pendingFromPeer(c)?.status = MsgStatus.rejected;
    notifyListeners();
  }

  void _agree(Conversation c, int price) {
    c.agreedPrice = price;
    c.messages.add(Message(MsgType.system,
        text: 'Harga disepakati ${rupiah(price)}. Silakan atur lokasi dan jadwal COD.'));
    notify('Harga Disepakati', 'Harga ${c.title} disepakati sebesar ${rupiah(price)}.');
  }

  /// Lawan menyetujui lokasi di daftar kampus; selain itu ia mengajukan alternatif.
  void proposeCod(Conversation c, Cod cod) {
    if (c.closed || c.agreedPrice == null) return;
    if (Api.enabled) {
      unawaited(_serverAction(c, (t, id) => Api.proposeCod(t, '$id', cod)));
      return;
    }
    for (final m in c.messages) {
      if (m.type == MsgType.cod && m.status == MsgStatus.pending) m.status = MsgStatus.countered;
    }
    final proposal = Message(MsgType.cod, cod: cod, mine: true);
    c.messages.add(proposal);
    notifyListeners();
    _later(() {
      if (proposal.status != MsgStatus.pending) return;
      if (campusPlaces.contains(cod.place)) {
        approveCod(c, proposal);
      } else {
        proposal.status = MsgStatus.countered;
        c.messages.add(Message(MsgType.cod, cod: Cod('Perpustakaan Pusat', cod.at, 'Bagaimana kalau bertemu di sini?')));
        notify('Usulan Lokasi COD', '${c.peer} mengajukan lokasi lain.');
      }
    });
  }

  void approveCod(Conversation c, Message m) {
    if (c.closed || m.status != MsgStatus.pending) return;
    if (Api.enabled) {
      final ref = m.refId;
      if (ref != null) unawaited(_serverAction(c, (t, id) => Api.approveCod(t, '$ref')));
      return;
    }
    m.status = MsgStatus.accepted;
    c.agreedCod = m.cod;
    if (shouldClose(priceAgreed: c.agreedPrice != null, codAgreed: true)) {
      c.listing?.sold = true;
      c.need?.fulfilled = true;
      c.messages.add(Message(MsgType.system, text: 'Transaksi selesai. Jadwal COD sudah masuk kalender.'));
      notify('Jadwal COD Disepakati', '${c.title}: bertemu di ${m.cod!.place} dengan ${c.peer}.');
    }
    notifyListeners();
  }

  void rejectCod(Message m) {
    if (Api.enabled) {
      final ref = m.refId;
      for (final c in conversations) {
        if (ref != null && c.messages.contains(m)) {
          unawaited(_serverAction(c, (t, id) => Api.rejectCod(t, '$ref')));
          return;
        }
      }
      return;
    }
    m.status = MsgStatus.rejected;
    notifyListeners();
  }

  // ------------------------------------------------------------------------------------------
  // Chat dengan server (hanya dipakai bila API_URL diisi; tanpa server semua di atas berjalan lokal).
  //
  // Percakapan, pesan, penawaran, dan jadwal COD dibaca dari server dan dimuat ulang tiap 5 detik.
  // Aturan transaksi (harga disepakati, jadwal COD, iklan terjual) dijalankan server. App hanya
  // mengirim aksi, lalu menampilkan hasilnya dari server.
  // ------------------------------------------------------------------------------------------

  Timer? _poll;
  int _ticks = 0;
  bool _syncing = false;
  bool _chatsLoaded = false;
  bool _tokenRejected = false;
  final _forceSync = <int>{};
  Conversation? _viewing;

  /// Chat tiap 5 detik; iklan dan kebutuhan tiap 30 detik.
  void _startPolling() {
    if (_poll != null || _tokenRejected) return;
    _poll = Timer.periodic(const Duration(seconds: 5), (_) {
      if (user == null || token == null) return;
      _ticks++;
      if (_ticks % 6 == 0) {
        unawaited(refresh(quiet: true));
      } else {
        unawaited(syncChats());
      }
    });
  }

  void _stopPolling() {
    _poll?.cancel();
    _poll = null;
    _ticks = 0;
    _chatsLoaded = false;
    _forceSync.clear();
    _viewing = null;
  }

  /// Server menolak token (kedaluwarsa atau akun dinonaktifkan): berhenti memuat dan beri tahu sekali.
  bool _rejected(Object e) {
    if (e is! ApiException || e.status != 401) return false;
    if (!_tokenRejected) {
      _tokenRejected = true;
      _stopPolling();
      tell('Sesi berakhir. Keluar dari Profil lalu masuk lagi.');
    }
    return true;
  }

  /// Layar chat yang sedang terbuka (null saat ditutup): pesannya langsung ditandai dibaca.
  void viewing(Conversation? c) {
    _viewing = c;
    if (c != null && c.unread > 0) unawaited(_markRead(c));
  }

  Future<void> _markRead(Conversation c) async {
    final t = token;
    final id = c.serverId;
    if (!Api.enabled || t == null || id == null || c.unread == 0) return;
    try {
      await Api.markRead(t, '$id');
      c.unread = 0;
      notifyListeners();
    } catch (_) {
      // Tanda baca gagal terkirim: dicoba lagi pada pembaruan berikutnya.
    }
  }

  /// Membuka percakapan di server untuk iklan atau kebutuhan ini (satu per iklan; yang sudah ada dipakai lagi).
  Future<void> _connect(Conversation c) async {
    final t = token;
    final owner = user;
    if (t == null) return;
    try {
      final row = await Api.openConversationRow(t, listingId: c.listing?.id, needId: c.need?.id);
      if (user != owner) return;
      Api.applyConversation(c, row);
      notifyListeners();
      final id = c.serverId;
      if (id != null) unawaited(syncChats(force: {id}));
    } on ApiException catch (e) {
      _failConnect(c, e.status == 401 ? 'Sesi berakhir. Keluar dari Profil lalu masuk lagi.' : e.message);
    } catch (_) {
      _failConnect(c, 'Server tidak terjangkau. Chat belum bisa dibuka.');
    }
  }

  void _failConnect(Conversation c, String message) {
    c.messages.add(Message(MsgType.system, text: message));
    conversations.remove(c);
    tell(message);
    notifyListeners();
  }

  /// Satu aksi chat ke server (kirim pesan, penawaran, COD, dan seterusnya). Menunggu percakapan tersambung,
  /// lalu memuat ulang percakapan itu agar yang tampil sama dengan yang tercatat di server.
  Future<void> _serverAction(Conversation c, Future<dynamic> Function(String token, int id) run) async {
    final t = token;
    final owner = user;
    if (t == null) return;
    try {
      final pending = c.connecting;
      if (pending != null) await pending;
      final id = c.serverId;
      if (id == null) {
        tell('Chat belum tersambung ke server. Coba lagi sebentar.');
        return;
      }
      await run(t, id);
      if (user != owner) return;
      await syncChats(force: {id});
    } on ApiException catch (e) {
      if (_rejected(e)) return;
      tell(e.message);
      final id = c.serverId;
      if (id != null && user == owner) unawaited(syncChats(force: {id})); // samakan tampilan dengan server
    } catch (_) {
      tell('Server tidak terjangkau. Coba lagi.');
    }
  }

  /// Ambil daftar percakapan dari server, lalu muat ulang pesan percakapan yang berubah.
  /// [force]: percakapan (id server) yang pesannya harus dimuat ulang walau tampak tidak berubah,
  /// misalnya setelah aksi sendiri.
  Future<void> syncChats({Set<int> force = const {}}) async {
    _forceSync.addAll(force);
    if (_syncing || !Api.enabled || token == null || user == null) return;
    _syncing = true;
    try {
      // Ulangi bila selagi memuat ada permintaan muat ulang baru dari aksi sendiri.
      for (var round = 0; round < 3; round++) {
        final ids = {..._forceSync};
        _forceSync.clear();
        await _syncRound(ids);
        if (_forceSync.isEmpty) break;
      }
    } catch (e) {
      _rejected(e); // gagal sementara (jaringan) diulang pada putaran berikutnya
    } finally {
      _syncing = false;
    }
  }

  Future<void> _syncRound(Set<int> force) async {
    final t = token;
    final me = user;
    final myId = me?.id;
    if (t == null || me == null || myId == null) return;
    final rows = await Api.conversationRows(t);
    if (user != me) return; // logout terjadi selagi memuat
    final announce = _chatsLoaded; // putaran pertama hanya memuat, tanpa notifikasi
    final ordered = <Conversation>[];
    var changed = false;
    for (final row in rows) {
      final sid = (row['id'] as num).toInt();
      var c = _chatByServerId(sid) ?? _placeholderFor(row);
      if (c == null) {
        c = Api.conversationFromJson(row, listings: listings, needs: needs);
        changed = true;
      } else {
        _relink(c);
        if (Api.applyConversation(c, row)) changed = true;
      }
      ordered.add(c);
      final mark = Api.changeMark(row);
      if (!c.loaded || c.syncToken != mark || force.contains(sid) || identical(c, _viewing)) {
        final raw = await Api.allMessages(t, sid);
        if (user != me) return;
        final fresh = [for (final m in raw) Api.messageFromJson(m, myId)];
        if (_loadMessages(c, fresh, announce: announce)) changed = true;
        c.syncToken = mark;
        c.loaded = true;
      }
    }
    // Percakapan yang baru dibuka dari app dan belum tampil di daftar server tetap di atas.
    final next = [
      for (final c in conversations)
        if (!ordered.contains(c)) c,
      ...ordered,
    ];
    var orderChanged = next.length != conversations.length;
    for (var i = 0; !orderChanged && i < next.length; i++) {
      if (!identical(next[i], conversations[i])) orderChanged = true;
    }
    if (orderChanged) {
      conversations
        ..clear()
        ..addAll(next);
      changed = true;
    }
    _chatsLoaded = true;
    if (changed) notifyListeners();
    final open = _viewing;
    if (open != null && open.unread > 0) unawaited(_markRead(open));
  }

  Conversation? _chatByServerId(int sid) {
    for (final c in conversations) {
      if (c.serverId == sid) return c;
    }
    return null;
  }

  /// Percakapan yang baru dibuka dari app dan belum bertanda server, untuk iklan atau kebutuhan yang sama.
  Conversation? _placeholderFor(Map<String, dynamic> row) {
    final context = row['context'];
    if (context is! Map) return null;
    final key = context['type'] == 'listing' ? 'api-l${context['id']}' : 'api-n${context['id']}';
    for (final c in conversations) {
      if (c.serverId == null && (c.listing?.id == key || c.need?.id == key)) return c;
    }
    return null;
  }

  /// Iklan atau kebutuhan di percakapan diganti dengan data lengkap terbaru bila sudah ada di daftar.
  void _relink(Conversation c) {
    final l = c.listing;
    if (l != null) {
      for (final x in listings) {
        if (x.id == l.id) {
          c.listing = x;
          break;
        }
      }
    }
    final n = c.need;
    if (n != null) {
      for (final x in needs) {
        if (x.id == n.id) {
          c.need = x;
          break;
        }
      }
    }
  }

  /// Mengganti pesan percakapan dengan data dari server. Mengembalikan true bila ada yang berubah.
  /// Pesan baru dari lawan dan kesepakatan baru dibuatkan notifikasi (kecuali chat itu sedang dibuka).
  bool _loadMessages(Conversation c, List<Message> fresh, {required bool announce}) {
    String key(Message m) => '${m.id}:${m.status.index}';
    final before = [for (final m in c.messages) key(m)];
    final after = [for (final m in fresh) key(m)];
    if (c.loaded && listEquals(before, after)) return false;
    final known = {for (final m in c.messages) m.id};
    final added = [for (final m in fresh) if (!known.contains(m.id)) m];
    c.messages
      ..clear()
      ..addAll(fresh);
    Cod? agreed;
    for (final m in fresh) {
      if (m.type == MsgType.cod && m.status == MsgStatus.accepted) agreed = m.cod;
    }
    c.agreedCod = agreed;
    if (announce) _announce(c, added, viewing: identical(c, _viewing));
    return true;
  }

  /// Notifikasi untuk pesan baru. Saat chat-nya sedang dibuka, pesan lawan tidak perlu diumumkan
  /// (sudah terlihat), tetapi kesepakatan harga dan jadwal COD tetap dicatat seperti di mode lokal.
  void _announce(Conversation c, List<Message> added, {required bool viewing}) {
    final items = <(String, String)>[];
    for (final m in added) {
      switch (m.type) {
        case MsgType.text:
          if (!m.mine && !viewing) items.add(('Pesan Chat Baru', '${c.peer} mengirim pesan tentang ${c.title}.'));
        case MsgType.offer:
          if (!m.mine && !viewing) {
            items.add(('Penawaran Baru', '${c.peer} menawar ${rupiah(m.price ?? 0)} untuk ${c.title}.'));
          }
        case MsgType.cod:
          if (!m.mine && !viewing) items.add(('Usulan Lokasi COD', '${c.peer} mengajukan jadwal COD untuk ${c.title}.'));
        case MsgType.system:
          if (m.text.contains('Harga disepakati')) {
            items.add(('Harga Disepakati', '${c.title}: ${m.text}'));
          } else if (m.text.contains('COD')) {
            items.add(('Jadwal COD Disepakati', '${c.title}: jadwal COD dengan ${c.peer} masuk kalender.'));
          }
      }
    }
    if (items.length > 3) {
      notify('Pesan Chat Baru', '${items.length} pembaruan baru dari ${c.peer} tentang ${c.title}.');
      return;
    }
    for (final item in items) {
      notify(item.$1, item.$2);
    }
  }
}
