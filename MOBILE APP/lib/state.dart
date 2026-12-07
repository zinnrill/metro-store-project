import 'dart:async';
import 'dart:convert';
import 'package:flutter/foundation.dart';
import 'package:shared_preferences/shared_preferences.dart';
import 'api.dart';
import 'data.dart';
import 'rules.dart';

/// Sesi, profil, dan favorit disimpan di HP. Chat dan iklan baru masih di memori.
class AppState extends ChangeNotifier {
  User? user;
  String? token;
  List<Listing> listings = _initialListings();
  List<NeedRequest> needs = _initialNeeds();
  final conversations = <Conversation>[];
  final notices = <Notice>[];
  final saved = <String>{};
  bool loading = false;
  String? loadError;

  static List<Listing> _initialListings() => Api.enabled ? <Listing>[] : seedListings();
  static List<NeedRequest> _initialNeeds() => Api.enabled ? <NeedRequest>[] : seedNeeds();

  int get unread => notices.where((n) => !n.read).length;

  /// Dipanggil sekali saat aplikasi dibuka.
  Future<void> restore() async {
    final prefs = await SharedPreferences.getInstance();
    final raw = prefs.getString('user');
    if (raw == null || !(prefs.getBool('loggedIn') ?? false)) return;
    user = User.fromJson(jsonDecode(raw) as Map<String, dynamic>);
    token = prefs.getString('token');
    saved.addAll(prefs.getStringList('saved') ?? []);
  }

  Future<void> signIn(User u, {required bool isNew}) async {
    if (Api.enabled) token = await Api.authenticate(u, isNew: isNew);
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
    refresh();
  }

  Future<void> signOut() async {
    final prefs = await SharedPreferences.getInstance();
    await prefs.setBool('loggedIn', false);
    await prefs.remove('token');
    if (Api.enabled && token != null) {
      try {
        await Api.logout(token!);
      } catch (_) {
        // Sesi lokal tetap dihapus walau server tidak terjangkau.
      }
    }
    token = null;
    user = null;
    conversations.clear();
    notices.clear();
    saved.clear();
    listings = _initialListings();
    needs = _initialNeeds();
    loadError = null;
    notifyListeners();
  }

  Future<void> refresh() async {
    if (!Api.enabled) return;
    loading = true;
    loadError = null;
    notifyListeners();
    try {
      final newListings = await Api.listings(token);
      final newNeeds = await Api.needs(token);
      listings = [...listings.where((l) => l.mine), ...newListings];
      needs = [...needs.where((n) => n.mine), ...newNeeds];
    } catch (_) {
      loadError = 'Gagal memuat data. Periksa koneksi lalu coba lagi.';
    }
    loading = false;
    notifyListeners();
  }

  /// Dipanggil setelah profil diedit.
  void changed() {
    final data = jsonEncode(user!.toJson());
    SharedPreferences.getInstance().then((p) => p.setString('user', data));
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
  }

  void addNeed(NeedRequest n) {
    needs.insert(0, n);
    notify('Permintaan Dipublikasikan', 'Kebutuhan ${n.title} sudah tayang di Need It.');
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
