import 'package:flutter/material.dart';
import 'package:flutter_test/flutter_test.dart';
import 'package:metro_store/api.dart';
import 'package:metro_store/data.dart';
import 'package:metro_store/main.dart';
import 'package:metro_store/screens/auth.dart';
import 'package:metro_store/screens/splash.dart';
import 'package:metro_store/state.dart';
import 'package:provider/provider.dart';
import 'package:shared_preferences/shared_preferences.dart';

void main() {
  setUp(() => SharedPreferences.setMockInitialValues({}));

  testWidgets('lobi tampil', (tester) async {
    await tester.pumpWidget(ChangeNotifierProvider(create: (_) => AppState(), child: const MetroStoreApp()));
    await tester.pumpAndSettle();
    expect(find.text('Daftar Sekarang'), findsOneWidget);
  });

  testWidgets('daftar tahap 1: Password di bawah foto KTM, tanpa pindai wajah', (tester) async {
    tester.view.physicalSize = const Size(420, 2000);
    tester.view.devicePixelRatio = 1.0;
    addTearDown(tester.view.reset);
    await tester.pumpWidget(ChangeNotifierProvider(
        create: (_) => AppState(), child: const MaterialApp(home: RegisterScreen())));
    await tester.pumpAndSettle();

    expect(find.text('Password'), findsOneWidget);
    expect(find.textContaining('wajah'), findsNothing);
    expect(tester.getTopLeft(find.text('Password')).dy, greaterThan(tester.getTopLeft(find.text('Pilih File')).dy));
    // nama, NIM, email, password
    final password = tester.widget<TextField>(find.byType(TextField).at(3));
    expect(password.obscureText, isTrue);
  });

  testWidgets('login meminta password', (tester) async {
    tester.view.physicalSize = const Size(420, 2000);
    tester.view.devicePixelRatio = 1.0;
    addTearDown(tester.view.reset);
    await tester.pumpWidget(ChangeNotifierProvider(
        create: (_) => AppState(), child: const MaterialApp(home: LoginScreen())));
    await tester.pumpAndSettle();
    expect(find.text('Password'), findsOneWidget);
    // nama, NIM, email, password
    expect(tester.widget<TextField>(find.byType(TextField).at(3)).obscureText, isTrue);
  });

  testWidgets('lobi: Marketplace dan Need It satu baris tanpa teks panjang', (tester) async {
    tester.view.physicalSize = const Size(420, 3000);
    tester.view.devicePixelRatio = 1.0;
    addTearDown(tester.view.reset);
    await tester.pumpWidget(ChangeNotifierProvider(
        create: (_) => AppState(), child: const MaterialApp(home: LobbyScreen())));
    await tester.pumpAndSettle();
    expect(find.textContaining('Jual barang bekas'), findsNothing);
    expect(find.textContaining('Butuh sesuatu'), findsNothing);
    expect(tester.getCenter(find.text('Marketplace')).dy, tester.getCenter(find.text('Need It')).dy);
    expect(tester.getCenter(find.text('Marketplace')).dx, lessThan(tester.getCenter(find.text('Need It')).dx));
  });

  test('iklan, chat, dan notifikasi tersimpan setelah aplikasi dibuka lagi', () async {
    final app = AppState();
    await app.signIn(User(name: 'Ani', nim: '1', email: 'ani@unand.ac.id'), isNew: true);
    final chat = app.openListing(app.listings.first);
    chat.messages.add(Message(MsgType.text, text: 'Halo', mine: true));
    app.addNeed(NeedRequest(
        id: 'x1', title: 'Cari kipas angin', budget: 100000, category: 'Elektronik', isService: false,
        requester: 'Ani', major: '-', description: 'Kipas kecil', deadline: DateTime(2026, 12, 31), mine: true));
    await Future<void>.delayed(const Duration(milliseconds: 100));
    final reopened = AppState();
    await reopened.restore();
    expect(reopened.needs.first.id, 'x1');
    expect(reopened.conversations.first.messages.first.text, 'Halo');
    expect(reopened.conversations.first.listing, same(reopened.listings.first));
    expect(reopened.notices, isNotEmpty);
    await reopened.signOut();
    final afterLogout = AppState();
    await afterLogout.restore();
    expect(afterLogout.conversations, isEmpty);
  });

  test('JSON dari server diubah menjadi iklan dan kebutuhan', () {
    final l = Api.listingFromJson({
      'id': 12, 'title': 'Kipas', 'price': '50000.00', 'type': 'goods', 'category': 'Elektronik',
      'condition': 'Baik', 'status': 'completed', 'seller': {'name': 'Ani', 'program': 'Informatika'},
    });
    expect(l.id, 'api-l12');
    expect(l.price, 50000);
    expect(l.isService, isFalse);
    expect(l.sold, isTrue);
    expect(l.major, 'Informatika');
    final n = Api.needFromJson({
      'id': 3, 'title': 'Cari jasa edit', 'budget': 100000, 'type': 'service', 'category': 'Desain',
      'deadline': '2026-12-31', 'status': 'fulfilled', 'requester': {'name': 'Budi'},
    });
    expect(n.isService, isTrue);
    expect(n.fulfilled, isTrue);
    expect(n.deadline.year, 2026);
    expect(Api.serverId('api-n3'), '3');
  });

  test('kondisi barang dari server dipetakan ke label app', () {
    Map<String, dynamic> json(dynamic condition) => {'id': 1, 'title': 'A', 'price': 1000, 'condition': condition};
    expect(Api.listingFromJson(json('Baik')).condition, 'Bekas \u00B7 Baik');
    expect(Api.listingFromJson(json('Layak')).condition, 'Bekas \u00B7 Layak');
    expect(Api.listingFromJson(json(null)).condition, isNull);
  });

  test('profil dari server (GET /me) menjadi User app', () {
    final u = Api.userFromJson({
      'id': 1, 'name': 'Pramudya', 'email': 'pramudya@student.unand.ac.id', 'nim': '2310952047',
      'faculty': 'Fakultas Teknik (FT)', 'program': 'Teknik Mesin', 'organizations': ['UKS'],
      'experiences': [], 'note': '', 'terms_accepted_at': '2026-12-19T00:00:00Z',
    });
    expect(u.id, 1);
    expect(u.name, 'Pramudya');
    expect(u.nim, '2310952047');
    expect(u.program, 'Teknik Mesin');
    expect(u.organizations, ['UKS']);
    expect(u.termsAcceptedAt, isNotNull);
    expect(Api.userFromJson({'name': 'X', 'email': 'x@y.z', 'nim': '1', 'faculty': ''}).faculty, '-');
  });

  test('foto dari server: photo_url dibaca dan host-nya mengikuti alamat API', () {
    final l = Api.listingFromJson({'id': 1, 'title': 'A', 'price': 1000, 'photo_url': 'http://192.168.1.2:8000/storage/a.jpg'});
    expect(l.photoUrl, 'http://192.168.1.2:8000/storage/a.jpg'); // tanpa API_URL alamatnya apa adanya
    expect(Api.listingFromJson({'id': 2, 'title': 'B', 'price': 1000}).photoUrl, isNull);
    expect(Api.needFromJson({'id': 3, 'title': 'C', 'budget': 1, 'photo_url': ''}).photoUrl, isNull);
    expect(Api.fixUrl('http://192.168.1.2:8000/storage/a.jpg?x=1', 'http://10.0.2.2:8000/api'), 'http://10.0.2.2:8000/storage/a.jpg?x=1');
    expect(Api.fixUrl('/storage/a.jpg', 'https://contoh.id/api'), 'https://contoh.id/storage/a.jpg');
    expect(Api.fixUrl('http://x/a.jpg', ''), 'http://x/a.jpg');
  });

  test('waktu dikirim ke server dalam UTC berakhiran Z', () {
    expect(Api.utc(DateTime.utc(2026, 12, 20, 7)), '2026-12-20T07:00:00Z');
    expect(Api.utc(DateTime.utc(2026, 12, 20, 7, 30, 15, 123)), '2026-12-20T07:30:15Z');
    expect(Api.utc(DateTime(2026, 12, 20, 14)).endsWith('Z'), isTrue);
  });

  test('daftar referensi awal sama dengan daftar lokal', () {
    expect(Reference.facultyPrograms['Fakultas Teknik (FT)'], contains('Teknik Mesin'));
    expect(Reference.orgs, contains('BEM KM UNAND'));
    expect(Reference.goods, contains('Elektronik'));
    expect(Reference.services, contains('Fotografi'));
  });

  testWidgets('layar pembuka tampil lalu pindah ke isi aplikasi', (tester) async {
    await tester.pumpWidget(const MaterialApp(
        home: SplashScreen(duration: Duration(milliseconds: 50), next: Scaffold(body: Text('ISI')))));
    expect(find.text('Metro Store'), findsOneWidget);
    expect(find.text('Marketplace Mahasiswa Universitas Andalas'), findsOneWidget);
    expect(find.text('ISI'), findsNothing);
    await tester.pump(const Duration(milliseconds: 100));
    expect(find.text('ISI'), findsOneWidget);
    expect(find.text('Metro Store'), findsNothing);
  });

  test('tanpa API_URL app memakai data lokal', () {
    expect(Api.enabled, isFalse);
    expect(AppState().listings, isNotEmpty);
  });

  test('sesi tersimpan lalu hilang setelah logout', () async {
    await AppState().signIn(User(name: 'Ani', nim: '1', email: 'ani@unand.ac.id'), isNew: true);
    final reopened = AppState();
    await reopened.restore();
    expect(reopened.user?.nim, '1');
    await reopened.signOut();
    final afterLogout = AppState();
    await afterLogout.restore();
    expect(afterLogout.user, isNull);
  });

  test('pesan dari server dipetakan ke Message app', () {
    Message m(Map<String, dynamic> j) => Api.messageFromJson(j, 7);
    final text = m({'id': 1, 'type': 'text', 'body': 'Halo', 'sender': {'id': 7, 'name': 'Aku'}, 'created_at': '2026-12-19T06:00:00Z'});
    expect(text.type, MsgType.text);
    expect(text.text, 'Halo');
    expect(text.mine, isTrue);
    expect(text.id, 1);
    expect(m({'id': 2, 'type': 'text', 'body': 'Hai', 'sender': {'id': 9, 'name': 'Dia'}}).mine, isFalse);

    final offer = m({'id': 3, 'type': 'offer', 'sender': {'id': 9}, 'offer': {'id': 11, 'price': 1500000, 'status': 'pending'}});
    expect(offer.type, MsgType.offer);
    expect(offer.price, 1500000);
    expect(offer.refId, 11);
    expect(offer.mine, isFalse);
    expect(offer.status, MsgStatus.pending);
    final counter = m({'id': 4, 'type': 'offer', 'sender': {'id': 7}, 'offer': {'id': 12, 'price': '2000000', 'status': 'countered'}});
    expect(counter.mine, isTrue);
    expect(counter.price, 2000000);
    expect(counter.status, MsgStatus.countered);

    final cod = m({
      'id': 5,
      'type': 'cod',
      'sender': {'id': 9},
      'cod': {
        'id': 21,
        'proposer_id': 9,
        'place': 'Perpustakaan Pusat',
        'scheduled_at': '2026-12-20T07:00:00Z',
        'note': 'Bawa uang pas',
        'status': 'accepted',
      },
    });
    expect(cod.type, MsgType.cod);
    expect(cod.mine, isFalse);
    expect(cod.cod!.place, 'Perpustakaan Pusat');
    expect(cod.cod!.at.toUtc(), DateTime.utc(2026, 12, 20, 7));
    expect(cod.cod!.note, 'Bawa uang pas');
    expect(cod.refId, 21);
    expect(cod.status, MsgStatus.accepted);

    final system = m({'id': 6, 'type': 'system', 'body': 'Harga disepakati: Rp1.500.000', 'sender': null});
    expect(system.type, MsgType.system);
    expect(system.text, contains('Harga disepakati'));
    expect(system.mine, isFalse);
  });

  test('percakapan dari server dipetakan ke Conversation app', () {
    final row = <String, dynamic>{
      'id': 5,
      'context': {'type': 'listing', 'id': 3, 'title': 'Laptop Asus', 'price': 4500000, 'status': 'available'},
      'peer': {'id': 9, 'name': 'Fikri', 'role': 'seller'},
      'last_message': {'id': 40, 'type': 'text', 'body': 'Halo'},
      'unread_count': 2,
      'agreed_price': null,
      'closed': false,
      'updated_at': '2026-12-19T06:00:00Z',
    };
    final c = Api.conversationFromJson(row, listings: [], needs: []);
    expect(c.serverId, 5);
    expect(c.peer, 'Fikri');
    expect(c.title, 'Laptop Asus');
    expect(c.basePrice, 4500000);
    expect(c.peerIsSeller, isTrue);
    expect(c.listing?.id, 'api-l3');
    expect(c.unread, 2);
    expect(c.agreedPrice, isNull);
    expect(c.closed, isFalse);

    // COD disetujui: server menutup percakapan dan menandai iklan terjual.
    final done = <String, dynamic>{
      ...row,
      'agreed_price': 4300000,
      'closed': true,
      'context': {'type': 'listing', 'id': 3, 'title': 'Laptop Asus', 'price': 4500000, 'status': 'completed'},
    };
    expect(Api.applyConversation(c, done), isTrue);
    expect(c.agreedPrice, 4300000);
    expect(c.closed, isTrue);
    expect(c.listing!.sold, isTrue);
    expect(Api.applyConversation(c, done), isFalse); // tidak ada yang berubah
    expect(Api.changeMark(done), isNot(Api.changeMark(row)));

    // Kebutuhan: lawan chat yang berperan requester (pemohon) bukan penjual.
    final need = Api.conversationFromJson(
        {
          'id': 6,
          'context': {'type': 'need_request', 'id': 8, 'title': 'Cari jasa desain', 'budget': 200000, 'status': 'open'},
          'peer': {'id': 4, 'name': 'Rara', 'role': 'requester'},
          'closed': false,
        },
        listings: [],
        needs: []);
    expect(need.need?.id, 'api-n8');
    expect(need.basePrice, 200000);
    expect(need.peerIsSeller, isFalse);
    expect(need.listing, isNull);
  });

  test('kebutuhan dengan tenggat 3 hari atau kurang ditandai mendesak', () {
    NeedRequest need(Duration left) => NeedRequest(
        id: 'n1',
        title: 'Cari buku',
        budget: 50000,
        category: 'Buku',
        isService: false,
        requester: 'Sari',
        major: 'Akuntansi',
        description: 'Edisi 9',
        deadline: DateTime.now().add(left));
    expect(need(const Duration(days: 2)).urgent, isTrue);
    expect(need(const Duration(days: 10)).urgent, isFalse);
    expect(need(const Duration(days: -1)).urgent, isFalse); // tenggat sudah lewat
    final done = need(const Duration(days: 1))..fulfilled = true;
    expect(done.urgent, isFalse); // sudah terpenuhi
  });

  test('pesan validasi server berbahasa Inggris diterjemahkan, pesan lain dibiarkan', () {
    expect(Api.indonesian('The nim has already been taken.'), 'NIM sudah dipakai.');
    expect(Api.indonesian('The email has already been taken.'), 'Email sudah dipakai.');
    expect(Api.indonesian('The password field must be at least 8 characters.'), 'Password minimal 8 karakter.');
    expect(Api.indonesian('The photo field is required when type is goods.'), 'Foto wajib diisi.');
    expect(Api.indonesian('The ktm photo field is required.'), 'Foto KTM wajib diisi.');
    expect(Api.indonesian('Email atau password salah.'), 'Email atau password salah.');
  });

  test('status memuat data mulai kosong dan tidak aktif tanpa server', () async {
    final app = AppState();
    expect(app.loading, isFalse);
    expect(app.loadError, isNull);
    await app.refresh(); // tanpa server tidak melakukan apa-apa
    expect(app.loading, isFalse);
    expect(app.loadError, isNull);
  });
}
