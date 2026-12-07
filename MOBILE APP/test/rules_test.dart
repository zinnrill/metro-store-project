import 'package:flutter_test/flutter_test.dart';
import 'package:metro_store/rules.dart';

void main() {
  test('harga', () {
    expect(parsePrice('250.000'), 250000);
    expect(parsePrice('0'), isNull);
    expect(parsePrice('abc'), isNull);
    expect(rupiah(4500000), 'Rp 4.500.000');
  });
  test('TERJUAL hanya bila harga dan COD sepakat', () {
    expect(shouldClose(priceAgreed: true, codAgreed: false), isFalse);
    expect(shouldClose(priceAgreed: false, codAgreed: true), isFalse);
    expect(shouldClose(priceAgreed: true, codAgreed: true), isTrue);
    expect(canOffer(closed: true), isFalse);
  });
}
