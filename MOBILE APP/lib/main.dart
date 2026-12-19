import 'package:flutter/material.dart';
import 'package:flutter_localizations/flutter_localizations.dart';
import 'package:provider/provider.dart';
import 'api.dart';
import 'messenger.dart';
import 'screens/auth.dart';
import 'screens/browse.dart';
import 'screens/splash.dart';
import 'state.dart';
import 'widgets.dart';

Future<void> main() async {
  WidgetsFlutterBinding.ensureInitialized();
  final app = AppState();
  await app.restore();
  Reference.load(); // fakultas, organisasi, kategori dari server (bila ada)
  if (app.user != null) app.refresh();
  runApp(ChangeNotifierProvider.value(value: app, child: const MetroStoreApp(showSplash: true)));
}

class MetroStoreApp extends StatelessWidget {
  const MetroStoreApp({super.key, this.showSplash = false});

  /// true hanya saat aplikasi benar-benar dibuka (main); tes memakai false.
  final bool showSplash;

  @override
  Widget build(BuildContext context) {
    final Widget home = context.read<AppState>().user == null ? const LobbyScreen() : const HomeScreen();
    return MaterialApp(
        title: 'Metro Store',
        debugShowCheckedModeBanner: false,
        scaffoldMessengerKey: messengerKey,
        locale: const Locale('id'),
        supportedLocales: const [Locale('id')],
        localizationsDelegates: GlobalMaterialLocalizations.delegates,
        theme: appTheme('Inter'),
        // Di layar lebar (Chrome) aplikasi tetap tampil selebar ponsel.
        builder: (context, child) {
          final media = MediaQuery.of(context);
          final width = media.size.width < 420 ? media.size.width : 420.0;
          return ColoredBox(
            color: const Color(0xFFD5DED7),
            child: Center(
              child: SizedBox(
                width: width,
                height: double.infinity,
                child: MediaQuery(data: media.copyWith(size: Size(width, media.size.height)), child: child!),
              ),
            ),
          );
        },
        home: showSplash ? SplashScreen(next: home) : home,
      );
  }
}
