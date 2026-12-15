import 'dart:convert';
import 'dart:typed_data';
import 'package:http/http.dart' as http;
import 'data.dart';

/// Sambungan ke Back-End. Aktif hanya bila dijalankan dengan
///   flutter run -d chrome --dart-define=API_URL=https://alamat-server/api
/// Tanpa API_URL, app memakai data lokal seperti biasa.
///
/// DAFTAR ENDPOINT (usulan dari mobile, prefix /api, token Sanctum):
///   Akun       POST /register  POST /login  POST /logout  GET /me  PUT /me
///   Referensi  GET /faculties  GET /organizations  GET /categories?type=
///   MARKET     GET /listings  GET /listings/{id}  POST /listings  GET /me/listings
///              PUT /listings/{id}  DELETE /listings/{id}
///   NEED       GET /need-requests  GET /need-requests/{id}  POST /need-requests
///              GET /me/need-requests  PUT /need-requests/{id}  DELETE /need-requests/{id}
///   Favorit    GET /favorites  POST /favorites  DELETE /favorites/{listing_id}
///   Chat       GET /conversations  POST /conversations
///              GET /conversations/{id}/messages  POST /conversations/{id}/messages
///   Penawaran  POST /conversations/{id}/offers  POST /offers/{id}/accept  POST /offers/{id}/reject
///   COD        POST /conversations/{id}/cod-proposals  POST /cod-proposals/{id}/approve
///              POST /cod-proposals/{id}/reject  GET /me/cod-schedules?month=
///   Notifikasi GET /notifications  POST /notifications/read-all
///
/// Yang sudah dipakai layar: akun, daftar dan buat iklan/kebutuhan, favorit.
/// Chat, penawaran, COD, dan notifikasi sudah punya fungsi di bawah, tetapi layarnya
/// masih lokal sampai tim memutuskan K1 (penawaran) dan K2 (jadwal COD).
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

  static String _errorText(int status, String body) {
    try {
      final j = jsonDecode(body);
      if (j is Map && j['message'] is String) return j['message'] as String;
    } catch (_) {}
    return 'Server menjawab $status';
  }

  static Map<String, dynamic> _map(dynamic result) {
    final data = result is Map && result['data'] is Map ? result['data'] : result;
    return (data as Map).cast<String, dynamic>();
  }

  static List<Map<String, dynamic>> _rows(dynamic result) {
    final data = result is Map ? result['data'] : result;
    return (data as List).cast<Map<String, dynamic>>();
  }

  static String? _token(dynamic result) {
    if (result is! Map) return null;
    final direct = result['token'];
    if (direct is String) return direct;
    final data = result['data'];
    return data is Map && data['token'] is String ? data['token'] as String : null;
  }

  /// "api-l12" atau "api-n7" menjadi "12" atau "7".
  static String serverId(String id) => id.replaceFirst(RegExp(r'^api-[ln]'), '');

  // ----------------------------------------------------------------- akun

  static Future<String?> register(User u, String password, {Uint8List? ktm}) async {
    final fields = <String, String>{
      'name': u.name,
      'nim': u.nim,
      'email': u.email,
      'password': password,
      'faculty': u.faculty,
      'program': u.program,
      'note': u.note,
      if (u.termsAcceptedAt != null) 'terms_accepted_at': u.termsAcceptedAt!.toIso8601String(),
      for (var i = 0; i < u.organizations.length; i++) 'organizations[$i]': u.organizations[i],
      for (var i = 0; i < u.experiences.length; i++) 'experiences[$i]': u.experiences[i],
    };
    return _token(await _form('POST', '/register', fields, fileField: 'ktm_photo', bytes: ktm, filename: 'ktm.jpg'));
  }

  static Future<String?> login(String email, String password) async =>
      _token(await _send('POST', '/login', body: {'email': email, 'password': password}));

  static Future<void> logout(String token) => _send('POST', '/logout', token: token);

  static Future<Map<String, dynamic>> me(String token) async => _map(await _send('GET', '/me', token: token));

  static Future<void> updateMe(User u, String token) => _send('PUT', '/me', token: token, body: {
        'name': u.name,
        'faculty': u.faculty,
        'program': u.program,
        'organizations': u.organizations,
        'experiences': u.experiences,
        'note': u.note,
      });

  // ------------------------------------------------------------ referensi

  static Future<dynamic> faculties(String token) => _send('GET', '/faculties', token: token);
  static Future<dynamic> organizations(String token) => _send('GET', '/organizations', token: token);
  static Future<dynamic> categories(String token, {String? type}) =>
      _send('GET', '/categories', token: token, query: {if (type != null) 'type': type});

  // --------------------------------------------------------------- MARKET

  static Future<List<Listing>> listings(String token,
      {bool mine = false, String? search, String? type, String? condition, int? minPrice, int? maxPrice, String? sort}) async {
    final rows = _rows(await _send('GET', mine ? '/me/listings' : '/listings', token: token, query: {
      if (search != null && search.isNotEmpty) 'search': search,
      if (type != null) 'type': type,
      if (condition != null) 'condition': condition,
      if (minPrice != null) 'min_price': '$minPrice',
      if (maxPrice != null) 'max_price': '$maxPrice',
      if (sort != null) 'sort': sort,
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
      if (search != null && search.isNotEmpty) 'search': search,
      if (type != null) 'type': type,
    }));
    return [for (final j in rows) needFromJson(j, mine: mine)];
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
          'deadline': n.deadline.toIso8601String(),
          'description': n.description,
          if (n.serviceType != null) 'service_type': n.serviceType!,
          if (n.duration != null) 'duration': n.duration!,
          if (n.neededAt != null) 'needed_at': n.neededAt!.toIso8601String(),
        },
        token: token,
        fileField: 'photo',
        bytes: n.photo);
    return needFromJson(_map(json), mine: true, photo: n.photo, image: n.image);
  }

  static Future<void> deleteNeed(String id, String token) => _send('DELETE', '/need-requests/${serverId(id)}', token: token);

  // -------------------------------------------------------------- favorit

  /// Mengembalikan id iklan (format app, misalnya "api-l12") yang disimpan.
  static Future<Set<String>> favorites(String token) async {
    final rows = _rows(await _send('GET', '/favorites', token: token));
    return {for (final j in rows) 'api-l${j['listing_id'] ?? j['id']}'};
  }

  static Future<void> addFavorite(String listingId, String token) =>
      _send('POST', '/favorites', token: token, body: {'listing_id': serverId(listingId)});

  static Future<void> removeFavorite(String listingId, String token) =>
      _send('DELETE', '/favorites/${serverId(listingId)}', token: token);

  // ----------------------------------------------- chat (layar masih lokal)

  static Future<dynamic> conversations(String token) => _send('GET', '/conversations', token: token);

  static Future<dynamic> openConversation(String token, {String? listingId, String? needId}) => _send('POST', '/conversations',
      token: token, body: {if (listingId != null) 'listing_id': serverId(listingId), if (needId != null) 'need_request_id': serverId(needId)});

  static Future<dynamic> messages(String token, String conversationId) =>
      _send('GET', '/conversations/$conversationId/messages', token: token);

  static Future<dynamic> sendMessage(String token, String conversationId, String body) =>
      _send('POST', '/conversations/$conversationId/messages', token: token, body: {'body': body});

  // ----------------------------------------- penawaran (menunggu keputusan K1)

  static Future<dynamic> sendOffer(String token, String conversationId, int price, {String? message}) =>
      _send('POST', '/conversations/$conversationId/offers',
          token: token, body: {'price': price, if (message != null) 'message': message});

  static Future<dynamic> acceptOffer(String token, String offerId) => _send('POST', '/offers/$offerId/accept', token: token);

  static Future<dynamic> rejectOffer(String token, String offerId) => _send('POST', '/offers/$offerId/reject', token: token);

  // ------------------------------------------------- COD (menunggu keputusan K2)

  static Future<dynamic> proposeCod(String token, String conversationId, Cod cod) =>
      _send('POST', '/conversations/$conversationId/cod-proposals',
          token: token, body: {'place': cod.place, 'scheduled_at': cod.at.toIso8601String(), 'note': cod.note});

  static Future<dynamic> approveCod(String token, String proposalId) => _send('POST', '/cod-proposals/$proposalId/approve', token: token);

  static Future<dynamic> rejectCod(String token, String proposalId) => _send('POST', '/cod-proposals/$proposalId/reject', token: token);

  static Future<dynamic> codSchedules(String token, String month) =>
      _send('GET', '/me/cod-schedules', token: token, query: {'month': month});

  // ----------------------------------------------------------- notifikasi

  static Future<dynamic> notifications(String token) => _send('GET', '/notifications', token: token);

  static Future<void> readAllNotifications(String token) => _send('POST', '/notifications/read-all', token: token);

  // ------------------------------------------------------- JSON menjadi model

  static int _money(dynamic value) => num.tryParse('${value ?? 0}')?.round() ?? 0;

  static String _categoryName(dynamic category) => category is Map ? '${category['name'] ?? 'Lainnya'}' : '${category ?? 'Lainnya'}';

  static bool _isService(Map<String, dynamic> j) {
    final category = j['category'];
    final type = '${j['type'] ?? (category is Map ? category['type'] : '')}';
    return type == 'service' || type == 'jasa';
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
      condition: j['condition'] as String?,
      serviceTerms: j['service_terms'] as String?,
      photo: photo,
      image: image,
      mine: mine,
    )
      ..sold = j['status'] == 'completed' || j['status'] == 'sold'
      ..posted = DateTime.tryParse('${j['created_at']}') ?? DateTime.now();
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
      deadline: DateTime.tryParse('${j['deadline']}') ?? DateTime.now().add(const Duration(days: 30)),
      neededAt: DateTime.tryParse('${j['needed_at']}'),
      serviceType: j['service_type'] as String?,
      duration: j['duration'] as String?,
      photo: photo,
      image: image,
      mine: mine,
    )
      ..fulfilled = j['status'] == 'fulfilled' || j['status'] == 'completed'
      ..offerCount = (j['offer_count'] as num?)?.toInt() ?? 0;
  }
}
