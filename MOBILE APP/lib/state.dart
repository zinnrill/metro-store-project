import 'dart:async';
import 'dart:convert';
import 'dart:typed_data';
import 'package:flutter/foundation.dart';
import 'package:shared_preferences/shared_preferences.dart';
import 'api.dart';
import 'data.dart';
import 'rules.dart';

/// Sesi, profil, favorit, iklan, chat, dan jadwal COD disimpan di HP. Foto iklan yang diunggah tidak ikut disimpan.
/// Bila dijalankan dengan --dart-define=API_URL, akun, iklan, kebutuhan, dan favorit juga dikirim ke server (lihat api.dart).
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
        'conversations': [for (final c in conversations) c.toJson()],
        'notices': [for (final n in notices) n.toJson()],
      };

  void _loadSnapshot(Map<String, dynamic> j) {
    final ls = [for (final x in j['listings'] as List) Listing.fromJson(x as Map<String, dynamic>)];
    final ns = [for (final x in j['needs'] as List) NeedRequest.fromJson(x as Map<String, dynamic>)];
    final cs = <Conversation>[];
    for (final x in j['conversations'] as List) {
      final m = x as Map<String, dynamic>;
      final listingId = m['listingId'] as String?, needId = m['needId'] as String?;
      cs.add(Conversation.fromJson(m,
          listing: listingId == null ? null : ls.firstWhere((l) => l.id == listingId),
          need: needId == null ? null : ns.firstWhere((n) => n.id == needId)));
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
    if (Api.enabled) {
      token = isNew ? await Api.register(u, password ?? '', ktm: ktm) : await Api.login(u.email, password ?? '');
    }
    final prefs = await SharedPreferences.getInstance();
    final raw = prefs.getString('user');
    final old = raw == null ? null : User.fromJson(jsonDecode(raw) as Map<String, dynamic>);
    final sameAccount = old?.nim == u.nim;
    // Login ulang dengan NIM yang sama memakai profil lengkap saat daftar.
    user = (!isNew && sameAccount) ? old : u;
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

  /// Ambil iklan, kebutuhan, dan favorit dari server. Tanpa server tidak melakukan apa-apa.
  Future<void> refresh() async {
    final t = token;
    if (!Api.enabled || t == null || user == null) return;
    try {
      final mineListings = await Api.listings(t, mine: true);
      final allListings = await Api.listings(t);
      final mineNeeds = await Api.needs(t, mine: true);
      final allNeeds = await Api.needs(t);
      final favorites = await Api.favorites(t);
      if (user == null) return; // logout terjadi selagi memuat
      final mineListingIds = {for (final l in mineListings) l.id};
      final mineNeedIds = {for (final n in mineNeeds) n.id};
      listings = [...mineListings, ...allListings.where((l) => !mineListingIds.contains(l.id))];
      needs = [...mineNeeds, ...allNeeds.where((n) => !mineNeedIds.contains(n.id))];
      saved
        ..clear()
        ..addAll(favorites);
      notifyListeners();
    } catch (_) {
      notify('Gagal Memuat Data', 'Server tidak terjangkau. Periksa koneksi lalu coba lagi.');
    }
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
    final t = token;
    if (Api.enabled && t != null && id.startsWith('api-l')) {
      final request = saved.contains(id) ? Api.addFavorite(id, t) : Api.removeFavorite(id, t);
      request.catchError((_) {});
    }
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
    }
    final c = create();
    conversations.insert(0, c);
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

  void sendOffer(Conversation c, int price) {
    if (!canOffer(closed: c.closed)) return;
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
    final offer = pendingFromPeer(c);
    offer?.status = MsgStatus.accepted;
    _agree(c, offer?.price ?? c.basePrice);
  }

  void rejectOffer(Conversation c) {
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
    m.status = MsgStatus.rejected;
    notifyListeners();
  }
}
