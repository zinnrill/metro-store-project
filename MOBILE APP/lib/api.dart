import 'dart:convert';
import 'package:http/http.dart' as http;
import 'data.dart';

/// Sambungan ke Back-End. Aktif hanya bila dijalankan dengan
/// --dart-define=API_URL=https://alamat-server/api
/// Nama endpoint dan field di bawah ini DUGAAN dari ERD: cocokkan dengan tim backend.
class Api {
  static const baseUrl = String.fromEnvironment('API_URL');
  static bool get enabled => baseUrl.isNotEmpty;

  static Future<dynamic> _send(String method, String path,
      {Map<String, dynamic>? body, String? token}) async {
    final request = http.Request(method, Uri.parse('$baseUrl$path'))
      ..headers.addAll({
        'Accept': 'application/json',
        'Content-Type': 'application/json',
        if (token != null) 'Authorization': 'Bearer $token',
      });
    if (body != null) request.body = jsonEncode(body);
    const limit = Duration(seconds: 10);
    final stream = await request.send().timeout(limit);
    final response = await http.Response.fromStream(stream).timeout(limit);
    if (response.statusCode >= 300) {
      throw Exception('Server menjawab ${response.statusCode}');
    }
    return response.body.isEmpty ? null : jsonDecode(response.body);
  }

  static Future<String?> authenticate(User user, {required bool isNew}) async {
    final result = await _send('POST', isNew ? '/register' : '/login', body: user.toJson());
    return result is Map ? result['token'] as String? : null;
  }

  static Future<void> logout(String token) => _send('POST', '/logout', token: token);

  static List<Map<String, dynamic>> _rows(dynamic result) {
    final data = result is Map ? result['data'] : result;
    return (data as List).cast<Map<String, dynamic>>();
  }

  static Future<List<Listing>> listings(String? token) async =>
      _rows(await _send('GET', '/listings', token: token)).map(_listing).toList();

  static Future<List<NeedRequest>> needs(String? token) async =>
      _rows(await _send('GET', '/need-requests', token: token)).map(_need).toList();

  static int _money(dynamic value) => num.parse('${value ?? 0}').round();

  static Listing _listing(Map<String, dynamic> j) {
    final category = j['category'] as Map<String, dynamic>? ?? const {};
    final user = j['user'] as Map<String, dynamic>? ?? const {};
    return Listing(
      id: 'api-l${j['id']}',
      title: '${j['title']}',
      price: _money(j['price']),
      category: '${category['name'] ?? 'Lainnya'}',
      isService: category['type'] == 'jasa' || category['type'] == 'service',
      seller: '${user['name'] ?? '-'}',
      major: '${user['study_program'] ?? '-'}',
      description: '${j['description'] ?? ''}',
      condition: j['condition'] as String?,
      imageUrl: j['image_url'] as String?,
    )..sold = j['status'] == 'sold';
  }

  static NeedRequest _need(Map<String, dynamic> j) {
    final category = j['category'] as Map<String, dynamic>? ?? const {};
    final user = j['user'] as Map<String, dynamic>? ?? const {};
    return NeedRequest(
      id: 'api-n${j['id']}',
      title: '${j['title']}',
      budget: _money(j['budget']),
      category: '${category['name'] ?? 'Lainnya'}',
      isService: category['type'] == 'jasa' || category['type'] == 'service',
      requester: '${user['name'] ?? '-'}',
      major: '${user['study_program'] ?? '-'}',
      description: '${j['description'] ?? ''}',
      deadline: DateTime.tryParse('${j['deadline']}') ?? DateTime.now().add(const Duration(days: 30)),
    )..fulfilled = j['status'] == 'fulfilled';
  }
}
