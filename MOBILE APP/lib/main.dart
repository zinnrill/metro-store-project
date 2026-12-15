import 'package:flutter/material.dart';
import 'package:flutter_localizations/flutter_localizations.dart';
import 'package:provider/provider.dart';
import 'screens/auth.dart';
import 'screens/browse.dart';
import 'state.dart';
import 'widgets.dart';

Future<void> main() async {
  WidgetsFlutterBinding.ensureInitialized();
  final app = AppState();
  await app.restore();
  if (app.user != null) app.refresh();
  runApp(ChangeNotifierProvider.value(value: app, child: const MetroStoreApp()));
}

class MetroStoreApp extends StatelessWidget {
  const MetroStoreApp({super.key});

  @override
  Widget build(BuildContext context) => MaterialApp(
        title: 'Metro Store',
        debugShowCheckedModeBanner: false,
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
        home: context.read<AppState>().user == null ? const LobbyScreen() : const HomeScreen(),
      );
}
