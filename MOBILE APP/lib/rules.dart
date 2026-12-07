// Aturan bisnis murni (tanpa Flutter UI) agar mudah diuji.

int? parsePrice(String text) {
  final value = int.tryParse(text.replaceAll('.', '').trim());
  return (value == null || value <= 0) ? null : value;
}

String rupiah(int value) {
  final s = value.toString();
  final b = StringBuffer('Rp ');
  for (var i = 0; i < s.length; i++) {
    if (i > 0 && (s.length - i) % 3 == 0) b.write('.');
    b.write(s[i]);
  }
  return b.toString();
}

/// Penawaran baru ditolak bila produk sudah TERJUAL / permintaan sudah Terpenuhi.
bool canOffer({required bool closed}) => !closed;

/// Ditutup hanya bila harga DAN jadwal COD sama-sama disepakati.
bool shouldClose({required bool priceAgreed, required bool codAgreed}) =>
    priceAgreed && codAgreed;

/// Simulasi lawan chat. Market: lawan = penjual. Need: lawan = pembeli.
bool peerAccepts(int offer, int base, {required bool peerIsSeller}) =>
    peerIsSeller ? offer * 10 >= base * 9 : offer * 10 <= base * 11;

int counterPrice(int offer, int base) => ((offer + base) ~/ 2000) * 1000;
