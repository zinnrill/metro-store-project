import 'package:flutter/material.dart';
import 'package:flutter_test/flutter_test.dart';
import 'package:metro_store/api.dart';
import 'package:metro_store/data.dart';
import 'package:metro_store/main.dart';
import 'package:metro_store/screens/auth.dart';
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
}
