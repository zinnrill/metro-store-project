import 'package:flutter/material.dart';

/// Kunci untuk menampilkan pesan singkat (snackbar) dari luar layar, misalnya dari AppState
/// saat aksi chat ke server gagal. Dipasang di MaterialApp (main.dart).
final messengerKey = GlobalKey<ScaffoldMessengerState>();

void tell(String text) {
  messengerKey.currentState
    ?..hideCurrentSnackBar()
    ..showSnackBar(SnackBar(content: Text(text)));
}
