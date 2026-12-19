import 'dart:convert';
import 'dart:typed_data';
import 'package:http/http.dart' as http;
import 'data.dart';
import 'unand_data.dart' as local;

/// Sambungan ke Back-End. Aktif hanya bila dijalankan dengan
///   flutter run -d chrome --dart-define=API_URL=https://alamat-server/api
/// Tanpa API_URL, app memakai data lokal seperti biasa.
///
/// DAFTAR ENDPOINT (Kontrak API Final backend, 32 endpoint, prefix /api, token Sanctum):
///   Akun       POST /register  POST /login  POST /logout  GET /me  PUT /me
///   Referensi  GET /faculties  GET /organizations  GET /categories?type=
///   MARKET     GET /listings  GET /listings/{id}  POST /listings  GET /me/listings
///              PUT /listings/{id}  DELETE /listings/{id}
///   NEED       GET /need-requests  GET /need-requests/{id}  POST /need-requests
///              GET /me/need-requests  PUT /need-requests/{id}  DELETE /need-requests/{id}
///   Chat       GET /conversations  POST /conversations
///              GET /conversations/{id}/messages  POST /conversations/{id}/messages
///              POST /conversations/{id}/read
///   Penawaran  POST /conversations/{id}/offers  POST /offers/{id}/accept  POST /offers/{id}/reject
///   COD        POST /conversations/{id}/cod-proposals  POST /cod-proposals/{id}/approve
///              POST /cod-proposals/{id}/reject  GET /me/cod-schedules?month=YYYY-MM
///
/// STATUS per 19 Des: backend sudah memuat semua endpoint di atas (dicocokkan dari kodenya,
/// belum diuji lewat app). Favorit dan notifikasi TIDAK ada di kontrak backend, jadi keduanya
/// hanya disimpan di HP (tidak memanggil server) dan fiturnya tetap jalan.
/// Data referensi (fakultas, organisasi, kategori) dibaca dari server lewat class Reference di
/// bawah, dengan daftar lokal sebagai cadangan. Foto iklan dan kebutuhan dibaca dari photo_url.
/// Yang sudah dipakai layar: akun (profil dari jawaban login/daftar), daftar dan buat iklan/kebutuhan,
/// serta chat, penawaran, dan jadwal COD (lihat state.dart: dimuat dari server tiap 5 detik).
/// Jadwal COD yang disetujui diambil dari pesan chat; GET /me/cod-schedules tersedia di codSchedules().
class ApiException implements Exception {
  ApiException(this.status, this.message);
  final int status;
  final String message;
  @override
  String toString() => message;
}

class Api {
  static const baseUrl = String.fromEnvironment('API_URL');
  static bool get enabled => baseUrl.isNotEmpty;
  static const _limit = Duration(seconds: 10);

  // ---------------------------------------------------------------- dasar

  static Map<String, String> _headers(String? token, {bool json = true}) => {
        'Accept': 'application/json',
        if (json) 'Content-Type': 'application/json',
        if (token != null) 'Authorization': 'Bearer $token',
      };

  static Uri _uri(String path, [Map<String, String>? query]) {
    final uri = Uri.parse('$baseUrl$path');
    if (query == null || query.isEmpty) return uri;
    return uri.replace(queryParameters: {...uri.queryParameters, ...query});
  }

  static Future<dynamic> _send(String method, String path,
      {Map<String, dynamic>? body, Map<String, String>? query, String? token}) async {
    final request = http.Request(method, _uri(path, query))..headers.addAll(_headers(token));
    if (body != null) request.body = jsonEncode(body);
    return _finish(await request.send().timeout(_limit));
  }

  /// Kirim formulir dengan foto (multipart). Daftar memakai nama[0], nama[1], dan seterusnya.
  static Future<dynamic> _form(String method, String path, Map<String, String> fields,
      {String? token, String? fileField, Uint8List? bytes, String filename = 'foto.jpg'}) async {
    final request = http.MultipartRequest(method, _uri(path))
      ..headers.addAll(_headers(token, json: false))
      ..fields.addAll(fields);
    if (fileField != null && bytes != null) {
      request.files.add(http.MultipartFile.fromBytes(fileField, bytes, filename: filename));
    }
    return _finish(await request.send().timeout(_limit));
  }

  static Future<dynamic> _finish(http.StreamedResponse stream) async {
    final response = await http.Response.fromStream(stream).timeout(_limit);
    if (response.statusCode >= 300) {
      throw ApiException(response.statusCode, _errorText(response.statusCode, response.body));
    }
    return response.body.isEmpty ? null : jsonDecode(response.body);
  }

  /// Pesan error dari server. Untuk 422, pesan pertama dari "errors" dipakai karena
  /// "message"-nya hanya "Validation failed".
  static String _errorText(int status, String body) {
    try {
      final j = jsonDecode(body);
      if (j is Map) {
        final errors = j['errors'];
        if (errors is Map && errors.isNotEmpty) {
          final first = errors.values.first;
          if (first is List && first.isNotEmpty) return indonesian('${first.first}');
        }
        if (j['message'] is String) return j['message'] as String;
      }
    } catch (_) {}
    return 'Server menjawab $status';
  }

  /// Nama isian dalam pesan validasi Laravel (garis bawah menjadi spasi) dan padanannya di app.
  static const _fieldNames = {
    'nim': 'NIM',
    'email': 'Email',
    'password': 'Password',
    'name': 'Nama',
    'photo': 'Foto',
    'ktm photo': 'Foto KTM',
    'title': 'Judul',
    'price': 'Harga',
    'budget': 'Anggaran',
    'deadline': 'Tenggat',
    'description': 'Deskripsi',
    'category id': 'Kategori',
    'condition': 'Kondisi',
    'service type': 'Jenis jasa',
  };

  /// Pesan validasi server berbahasa Inggris menjadi bahasa Indonesia untuk kasus yang paling sering
  /// muncul (sudah dipakai, wajib diisi, minimal karakter, email salah). Pesan lain dibiarkan apa adanya.
  static String indonesian(String message) {
    String field(String raw) => _fieldNames[raw] ?? raw;
    final taken = RegExp(r'^The (.+) has already been taken\.$').firstMatch(message);
    if (taken != null) return '${field(taken.group(1)!)} sudah dipakai.';
    final needed = RegExp(r'^The (.+) field is required(?: when .+)?\.$').firstMatch(message);
    if (needed != null) return '${field(needed.group(1)!)} wajib diisi.';
    final least = RegExp(r'^The (.+?)(?: field)? must be at least (\d+) characters\.$').firstMatch(message);
    if (least != null) return '${field(least.group(1)!)} minimal ${least.group(2)} karakter.';
    if (message.contains('must be a valid email address')) return 'Format email tidak valid.';
    return message;
  }

  /// Waktu ke format backend: UTC dengan akhiran Z, tanpa pecahan detik (2026-12-20T07:00:00Z).
  static String utc(DateTime t) => t.toUtc().toIso8601String().replaceFirst(RegExp(r'\.\d+'), '');

  /// Waktu dari server (UTC) menjadi waktu lokal HP.
  static DateTime? _time(dynamic value) => DateTime.tryParse('$value')?.toLocal();

  /// Alamat foto dari server dibentuk dari APP_URL backend. Bila APP_URL berbeda dari alamat yang
  /// dipakai app (misalnya app memakai 10.0.2.2), alamat server diganti agar gambar tetap terbuka.
  static String fixUrl(String url, String base) {
    final u = Uri.tryParse(url);
    final b = Uri.tryParse(base);
    if (u == null || b == null || b.host.isEmpty) return url;
    final port = b.hasPort ? ':${b.port}' : '';
    final path = u.path.startsWith('/') ? u.path : '/${u.path}';
    final query = u.hasQuery ? '?${u.query}' : '';
    return '${b.scheme}://${b.host}$port$path$query';
  }

  static String? _photoUrl(dynamic value) =>
      value is String && value.isNotEmpty ? fixUrl(value, baseUrl) : null;

  static Map<String, dynamic> _map(dynamic result) {
    final data = result is Map && result['data'] is Map ? result['data'] : result;
    return (data as Map).cast<String, dynamic>();
  }

  static List<Map<String, dynamic>> _rows(dynamic result) {
    final data = result is Map ? result['data'] : result;
    return (data as List).cast<Map<String, dynamic>>();
  }

  /// Token dari jawaban daftar atau login.
  static String? tokenOf(Map<String, dynamic> data) => data['token'] is String ? data['token'] as String : null;

  /// Profil dari jawaban daftar atau login (data.user); null bila tidak ada.
  static User? userOf(Map<String, dynamic> data) =>
      data['user'] is Map ? userFromJson((data['user'] as Map).cast<String, dynamic>()) : null;

  /// "api-l12" atau "api-n7" menjadi "12" atau "7".
  static String serverId(String id) => id.replaceFirst(RegExp(r'^api-[ln]'), '');

  // ----------------------------------------------------------------- akun

  /// Server hanya menerima organisasi yang ada di daftarnya (aturan "exists"). Isian "lainnya"
  /// dari pengguna tetap tersimpan di HP, tetapi tidak ikut dikirim agar pendaftaran tidak ditolak.
  static List<String> _knownOrgs(List<String> names) {
    final known = Reference.orgs.toSet();
    return [for (final n in names) if (known.contains(n)) n];
  }

  /// Profil dari server (GET /me, atau data.user pada login) menjadi User app.
  static User userFromJson(Map<String, dynamic> j) {
    String text(dynamic v, [String empty = '']) => v is String && v.isNotEmpty ? v : empty;
    List<String> list(dynamic v) => v is List ? [for (final e in v) '$e'] : <String>[];
    return User(
      id: (j['id'] as num?)?.toInt(),
      name: text(j['name']),
      nim: text(j['nim']),
      email: text(j['email']),
      faculty: text(j['faculty'], '-'),
      program: text(j['program'], '-'),
      organizations: list(j['organizations']),
      experiences: list(j['experiences']),
      note: text(j['note']),
      termsAcceptedAt: _time(j['terms_accepted_at']),
    );
  }

  /// Jawaban daftar dan login: {token, user}. Ambil isinya lewat [tokenOf] dan [userOf].
  static Future<Map<String, dynamic>> register(User u, String password, {Uint8List? ktm}) async {
    final orgs = _knownOrgs(u.organizations);
    final fields = <String, String>{
      'name': u.name,
      'nim': u.nim,
      'email': u.email,
      'password': password,
      'faculty': u.faculty,
      'program': u.program,
      'note': u.note,
      if (u.termsAcceptedAt != null) 'terms_accepted_at': utc(u.termsAcceptedAt!),
      for (var i = 0; i < orgs.length; i++) 'organizations[$i]': orgs[i],
      for (var i = 0; i < u.experiences.length; i++) 'experiences[$i]': u.experiences[i],
    };
    return _map(await _form('POST', '/register', fields, fileField: 'ktm_photo', bytes: ktm, filename: 'ktm.jpg'));
  }

  static Future<Map<String, dynamic>> login(String email, String password) async =>
      _map(await _send('POST', '/login', body: {'email': email, 'password': password}));

  static Future<void> logout(String token) => _send('POST', '/logout', token: token);

  static Future<Map<String, dynamic>> me(String token) async => _map(await _send('GET', '/me', token: token));

  static Future<void> updateMe(User u, String token) => _send('PUT', '/me', token: token, body: {
        'name': u.name,
        'faculty': u.faculty,
        'program': u.program,
        'organizations': _knownOrgs(u.organizations),
        'experiences': u.experiences,
        'note': u.note,
      });

  // Data referensi (fakultas, organisasi, kategori): lihat class Reference di bawah.

  // --------------------------------------------------------------- MARKET

  static Future<List<Listing>> listings(String token,
      {bool mine = false, String? search, String? type, String? condition, int? minPrice, int? maxPrice, String? sort}) async {
    final rows = _rows(await _send('GET', mine ? '/me/listings' : '/listings', token: token, query: {
      'per_page': '100', // bawaan server hanya 20, maksimal 100
      if (search != null && search.isNotEmpty) 'search': search,
      'type': ?type,
      'condition': ?condition,
      if (minPrice != null) 'min_price': '$minPrice',
      if (maxPrice != null) 'max_price': '$maxPrice',
      'sort': ?sort,
    }));
    return [for (final j in rows) listingFromJson(j, mine: mine)];
  }

  static Future<Listing> listing(String id, String token) async =>
      listingFromJson(_map(await _send('GET', '/listings/${serverId(id)}', token: token)));

  static Future<Listing> createListing(Listing l, String token) async {
    final json = await _form(
        'POST',
        '/listings',
        {
          'title': l.title,
          'type': l.isService ? 'service' : 'goods',
          'category': l.category,
          if (l.condition != null) 'condition': l.condition!,
          'price': '${l.price}',
          'description': l.description,
          if (l.serviceTerms != null) 'service_terms': l.serviceTerms!,
        },
        token: token,
        fileField: 'photo',
        bytes: l.photo);
    return listingFromJson(_map(json), mine: true, photo: l.photo, image: l.image);
  }

  static Future<void> deleteListing(String id, String token) => _send('DELETE', '/listings/${serverId(id)}', token: token);

  // ----------------------------------------------------------------- NEED

  static Future<List<NeedRequest>> needs(String token, {bool mine = false, String? search, String? type}) async {
    final rows = _rows(await _send('GET', mine ? '/me/need-requests' : '/need-requests', token: token, query: {
      'per_page': '100',
      if (search != null && search.isNotEmpty) 'search': search,
      'type': ?type,
    }));
    // Kebutuhan berstatus "closed" (ditutup pemiliknya) tidak ditampilkan.
    return [for (final j in rows) if (j['status'] != 'closed') needFromJson(j, mine: mine)];
  }

  static Future<NeedRequest> need(String id, String token) async =>
      needFromJson(_map(await _send('GET', '/need-requests/${serverId(id)}', token: token)));

  static Future<NeedRequest> createNeed(NeedRequest n, String token) async {
    final json = await _form(
        'POST',
        '/need-requests',
        {
          'title': n.title,
          'type': n.isService ? 'service' : 'goods',
          'category': n.category,
          'budget': '${n.budget}',
          'deadline': utc(n.deadline),
          'description': n.description,
          if (n.serviceType != null) 'service_type': n.serviceType!,
          if (n.duration != null) 'duration': n.duration!,
          if (n.neededAt != null) 'needed_at': utc(n.neededAt!),
        },
        token: token,
        fileField: 'photo',
        bytes: n.photo);
    return needFromJson(_map(json), mine: true, photo: n.photo, image: n.image);
  }

  static Future<void> deleteNeed(String id, String token) => _send('DELETE', '/need-requests/${serverId(id)}', token: token);

  // Favorit dan notifikasi tidak ada di kontrak backend: keduanya disimpan di HP (lihat AppState).

  // ------------------------------------------------------------------- chat
  //
  // Bentuk jawaban server (di dalam "data"):
  //   GET /conversations            daftar: id, context{type,id,title,price|budget,status},
  //                                 peer{id,name,role}, last_message, unread_count, agreed_price, closed
  //   POST /conversations           201 bila baru, 200 bila sudah ada (satu per iklan atau kebutuhan)
  //   GET .../messages              daftar pesan: id, type (text|offer|cod|system), body, sender,
  //                                 offer{id,price,message,status}, cod{id,place,scheduled_at,note,status}
  //   POST .../messages             201, satu pesan (maksimal 2000 karakter)

  /// Semua percakapan milik akun ini (terbaru di atas), maksimal 100.
  static Future<List<Map<String, dynamic>>> conversationRows(String token) async =>
      _rows(await _send('GET', '/conversations', token: token, query: {'per_page': '100'}));

  static Future<dynamic> openConversation(String token, {String? listingId, String? needId}) => _send('POST', '/conversations',
      token: token, body: {if (listingId != null) 'listing_id': _number(listingId), if (needId != null) 'need_request_id': _number(needId)});

  /// Id iklan atau kebutuhan di app ("api-l12") menjadi angka untuk server (12).
  static Object _number(String id) => int.tryParse(serverId(id)) ?? serverId(id);

  /// Membuka (atau mengambil yang sudah ada) percakapan untuk satu iklan atau kebutuhan.
  static Future<Map<String, dynamic>> openConversationRow(String token, {String? listingId, String? needId}) async =>
      _map(await openConversation(token, listingId: listingId, needId: needId));

  /// Seluruh pesan satu percakapan, dari yang terlama. Dimuat per 200 pesan sampai habis.
  static Future<List<Map<String, dynamic>>> allMessages(String token, int conversationId) async {
    final all = <Map<String, dynamic>>[];
    var after = 0;
    for (var page = 0; page < 20; page++) {
      final rows = _rows(await _send('GET', '/conversations/$conversationId/messages',
          token: token, query: {'after_id': '$after', 'per_page': '200'}));
      all.addAll(rows);
      if (rows.length < 200) break;
      after = (rows.last['id'] as num).toInt();
    }
    return all;
  }

  /// [afterId]: hanya pesan dengan id lebih besar (untuk memuat pesan baru saja).
  static Future<dynamic> messages(String token, String conversationId, {int? afterId}) =>
      _send('GET', '/conversations/$conversationId/messages', token: token, query: {if (afterId != null) 'after_id': '$afterId'});

  static Future<dynamic> sendMessage(String token, String conversationId, String body) =>
      _send('POST', '/conversations/$conversationId/messages', token: token, body: {'body': body});

  /// Menandai percakapan sudah dibaca (unread_count kembali 0).
  static Future<dynamic> markRead(String token, String conversationId) =>
      _send('POST', '/conversations/$conversationId/read', token: token);

  // --------------------------------------------------------------- penawaran
  //
  // Penawaran baru membuat penawaran lama yang masih pending menjadi "countered". Menerima
  // penawaran mengisi agreed_price di percakapan; ditolak/diterima yang sudah diputuskan: 409.

  static Future<dynamic> sendOffer(String token, String conversationId, int price, {String? message}) =>
      _send('POST', '/conversations/$conversationId/offers',
          token: token, body: {'price': price, 'message': ?message});

  /// Jawaban: {offer, agreed_price}.
  static Future<dynamic> acceptOffer(String token, String offerId) => _send('POST', '/offers/$offerId/accept', token: token);

  static Future<dynamic> rejectOffer(String token, String offerId) => _send('POST', '/offers/$offerId/reject', token: token);

  // --------------------------------------------------------------------- COD
  //
  // Usulan COD baru hanya bisa dibuat setelah harga disepakati (kalau belum: 409), dan jadwalnya
  // harus di masa depan. Saat usulan disetujui, iklan menjadi "completed" (kebutuhan: "fulfilled").

  static Future<dynamic> proposeCod(String token, String conversationId, Cod cod) =>
      _send('POST', '/conversations/$conversationId/cod-proposals',
          token: token, body: {'place': cod.place, 'scheduled_at': utc(cod.at), 'note': cod.note});

  /// Jawaban: {proposal, context_status}.
  static Future<dynamic> approveCod(String token, String proposalId) => _send('POST', '/cod-proposals/$proposalId/approve', token: token);

  static Future<dynamic> rejectCod(String token, String proposalId) => _send('POST', '/cod-proposals/$proposalId/reject', token: token);

  /// [month] berformat "2026-12".
  static Future<dynamic> codSchedules(String token, String month) =>
      _send('GET', '/me/cod-schedules', token: token, query: {'month': month});

  // ------------------------------------------------------- JSON menjadi model

  static int _money(dynamic value) => num.tryParse('${value ?? 0}')?.round() ?? 0;

  static String _categoryName(dynamic category) => category is Map ? '${category['name'] ?? 'Lainnya'}' : '${category ?? 'Lainnya'}';

  static bool _isService(Map<String, dynamic> j) {
    final category = j['category'];
    final type = '${j['type'] ?? (category is Map ? category['type'] : '')}';
    return type == 'service' || type == 'jasa';
  }

  /// Server hanya mengenal kondisi "Baik" dan "Layak" ("Baru" dihitung "Baik"), sedangkan app
  /// memakai tiga label. Jadi "Baik" ditampilkan sebagai "Bekas · Baik", dan "Layak" sebagai "Bekas · Layak".
  static String? _condition(dynamic value) {
    if (value == 'Baik') return 'Bekas · Baik';
    if (value == 'Layak') return 'Bekas · Layak';
    return value is String ? value : null;
  }

  static Map<String, dynamic> _person(Map<String, dynamic> j, String key) {
    final p = j[key] ?? j['user'];
    return p is Map ? p.cast<String, dynamic>() : const {};
  }

  static Listing listingFromJson(Map<String, dynamic> j, {bool mine = false, Uint8List? photo, String? image}) {
    final seller = _person(j, 'seller');
    return Listing(
      id: 'api-l${j['id']}',
      title: '${j['title']}',
      price: _money(j['price']),
      category: _categoryName(j['category']),
      isService: _isService(j),
      seller: '${seller['name'] ?? '-'}',
      major: '${seller['program'] ?? seller['study_program'] ?? '-'}',
      description: '${j['description'] ?? ''}',
      condition: _condition(j['condition']),
      serviceTerms: j['service_terms'] as String?,
      photo: photo,
      image: image,
      photoUrl: _photoUrl(j['photo_url']),
      mine: mine,
    )
      ..sold = j['status'] == 'completed' || j['status'] == 'sold'
      ..posted = _time(j['created_at']) ?? DateTime.now();
  }

  static NeedRequest needFromJson(Map<String, dynamic> j, {bool mine = false, Uint8List? photo, String? image}) {
    final requester = _person(j, 'requester');
    return NeedRequest(
      id: 'api-n${j['id']}',
      title: '${j['title']}',
      budget: _money(j['budget']),
      category: _categoryName(j['category']),
      isService: _isService(j),
      requester: '${requester['name'] ?? '-'}',
      major: '${requester['program'] ?? requester['study_program'] ?? '-'}',
      description: '${j['description'] ?? ''}',
      deadline: _time(j['deadline']) ?? DateTime.now().add(const Duration(days: 30)),
      neededAt: _time(j['needed_at']),
      serviceType: j['service_type'] as String?,
      duration: j['duration'] as String?,
      photo: photo,
      image: image,
      photoUrl: _photoUrl(j['photo_url']),
      mine: mine,
    )
      ..fulfilled = j['status'] == 'fulfilled' || j['status'] == 'completed'
      ..offerCount = (j['offer_count'] as num?)?.toInt() ?? 0;
  }

  // ------------------------------------------------ chat, penawaran, COD

  static Map<String, dynamic> _obj(dynamic value) => value is Map ? value.cast<String, dynamic>() : <String, dynamic>{};

  static int? _int(dynamic value) => value is num ? value.toInt() : null;

  static MsgStatus _msgStatus(dynamic value) {
    if (value == 'accepted') return MsgStatus.accepted;
    if (value == 'rejected') return MsgStatus.rejected;
    if (value == 'countered') return MsgStatus.countered;
    return MsgStatus.pending;
  }

  /// Satu pesan dari server menjadi Message app. [myId] adalah id akun sendiri (untuk menentukan "mine").
  /// Tipe pesan: text, offer (penawaran), cod (usulan COD), system.
  static Message messageFromJson(Map<String, dynamic> j, int myId) {
    final type = '${j['type']}';
    final id = _int(j['id']);
    final time = _time(j['created_at']) ?? DateTime.now();
    final mine = _int(_obj(j['sender'])['id']) == myId;
    if (type == 'offer') {
      final o = _obj(j['offer']);
      return Message(MsgType.offer,
          price: _money(o['price']), mine: mine, status: _msgStatus(o['status']), time: time, id: id, refId: _int(o['id']));
    }
    if (type == 'cod') {
      final c = _obj(j['cod']);
      return Message(MsgType.cod,
          cod: Cod('${c['place'] ?? ''}', _time(c['scheduled_at']) ?? time, '${c['note'] ?? ''}'),
          mine: _int(c['proposer_id']) == myId,
          status: _msgStatus(c['status']),
          time: time,
          id: id,
          refId: _int(c['id']));
    }
    if (type == 'system') return Message(MsgType.system, text: '${j['body'] ?? ''}', time: time, id: id);
    return Message(MsgType.text, text: '${j['body'] ?? ''}', mine: mine, time: time, id: id);
  }

  /// Penanda perubahan sebuah percakapan: bila berbeda dari yang tersimpan, pesannya dimuat ulang.
  static String changeMark(Map<String, dynamic> j) =>
      '${j['updated_at']}|${_obj(j['last_message'])['id']}|${j['agreed_price']}|${j['closed']}';

  /// Percakapan baru dari server. Iklan atau kebutuhan yang jadi konteksnya dicari di [listings] dan [needs];
  /// bila tidak ada (misalnya sudah terjual dan tidak tampil lagi), dibuatkan versi ringkas dari data konteks.
  static Conversation conversationFromJson(Map<String, dynamic> j,
      {required List<Listing> listings, required List<NeedRequest> needs}) {
    final context = _obj(j['context']);
    final peer = _obj(j['peer']);
    final role = '${peer['role'] ?? ''}';
    final isListing = context['type'] == 'listing';
    final title = '${context['title'] ?? ''}';
    final base = _money(context['price'] ?? context['budget']);
    Listing? listing;
    NeedRequest? need;
    if (isListing) {
      final id = 'api-l${context['id']}';
      for (final l in listings) {
        if (l.id == id) listing = l;
      }
      listing ??= Listing(
          id: id, title: title, price: base, category: '-', isService: false, seller: '-', major: '-', description: '');
    } else {
      final id = 'api-n${context['id']}';
      for (final n in needs) {
        if (n.id == id) need = n;
      }
      need ??= NeedRequest(
          id: id, title: title, budget: base, category: '-', isService: false, requester: '-', major: '-',
          description: '', deadline: DateTime.now());
    }
    final c = Conversation(
      id: 'api-c${j['id']}',
      title: title,
      peer: '${peer['name'] ?? '-'}',
      basePrice: base,
      peerIsSeller: role == 'seller' || role == 'provider',
      listing: listing,
      need: need,
    );
    applyConversation(c, j);
    return c;
  }

  /// Menyalin data terbaru dari server ke percakapan yang sudah ada (objeknya tetap sama agar layar yang
  /// terbuka ikut berubah). Mengembalikan true bila ada yang berubah.
  static bool applyConversation(Conversation c, Map<String, dynamic> j) {
    final context = _obj(j['context']);
    final status = '${context['status'] ?? ''}';
    final agreed = j['agreed_price'] == null ? null : _money(j['agreed_price']);
    final closed = j['closed'] == true;
    final unread = _int(j['unread_count']) ?? 0;
    // Bila jawaban server tidak memuat status konteks, status iklan atau kebutuhan yang sudah ada dipertahankan.
    final sold = status.isEmpty ? (c.listing?.sold ?? false) : status == 'completed';
    final fulfilled = status.isEmpty ? (c.need?.fulfilled ?? false) : status == 'fulfilled';
    final changed = c.serverId != _int(j['id']) ||
        c.agreedPrice != agreed ||
        c.serverClosed != closed ||
        c.unread != unread ||
        (c.listing != null && c.listing!.sold != sold) ||
        (c.need != null && c.need!.fulfilled != fulfilled);
    c.serverId = _int(j['id']);
    c.agreedPrice = agreed;
    c.serverClosed = closed;
    c.unread = unread;
    if (c.listing != null) c.listing!.sold = sold;
    if (c.need != null) c.need!.fulfilled = fulfilled;
    return changed;
  }
}

/// Data referensi untuk formulir: fakultas dan program studi, organisasi, kategori.
/// Mulai dari daftar lokal (sama dengan seeder backend). Bila server menjawab, isinya diganti
/// dengan data server. Endpoint ini tidak perlu login. Kegagalan apa pun membuat daftar lokal tetap dipakai.
class Reference {
  static Map<String, List<String>> facultyPrograms = {for (final e in local.faculties.entries) e.key: [...e.value]};
  static List<String> orgs = [...local.organizations];
  static Map<String, String> orgInfo = {...local.organizationInfo};
  static List<String> goods = [...goodsCategories];
  static List<String> services = [...serviceCategories];

  static Future<void> load() async {
    if (!Api.enabled) return;
    try {
      final rows = Api._rows(await Api._send('GET', '/faculties'));
      final data = <String, List<String>>{
        for (final j in rows) '${j['name']}': [for (final p in (j['programs'] as List? ?? const [])) '${(p as Map)['name']}'],
      };
      if (data.isNotEmpty) facultyPrograms = data;
    } catch (_) {}
    try {
      final rows = Api._rows(await Api._send('GET', '/organizations'));
      final names = [for (final j in rows) '${j['name']}'];
      if (names.isNotEmpty) {
        orgs = names;
        orgInfo = {for (final j in rows) if (j['description'] is String) '${j['name']}': j['description'] as String};
      }
    } catch (_) {}
    try {
      final rows = Api._rows(await Api._send('GET', '/categories'));
      final g = [for (final j in rows) if (j['type'] == 'goods') '${j['name']}'];
      final s = [for (final j in rows) if (j['type'] == 'service') '${j['name']}'];
      if (g.isNotEmpty) goods = g;
      if (s.isNotEmpty) services = s;
    } catch (_) {}
  }
}
