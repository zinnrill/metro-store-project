import 'package:flutter_test/flutter_test.dart';
import 'package:metro_store/data.dart';
import 'package:metro_store/main.dart';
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
