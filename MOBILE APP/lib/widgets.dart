import 'dart:typed_data';
import 'package:flutter/material.dart';
import 'package:provider/provider.dart';
import 'screens/browse.dart';
import 'screens/chat.dart';
import 'screens/more.dart';
import 'screens/post.dart';
import 'state.dart';

// Warna diambil dari piksel desain UI/UX.
const green = Color(0xFF107A3B);
const ink = Color(0xFF181D18);
const muted = Color(0xFF5E6A61);
const pale = Color(0xFFEDF7EE);
const faint = Color(0xFFF3FAF4);
const soft = Color(0xFFC4FFCB);
const mist = Color(0xFFE9F0EA);
const line = Color(0xFFDCE8DE);
const danger = Color(0xFFB42318);
const heroGradient = LinearGradient(
  begin: Alignment.topCenter,
  end: Alignment.bottomCenter,
  colors: [Color(0xFFF0F6EB), Color(0xFFBDF0C2)],
);
const buttonGradient = LinearGradient(
  begin: Alignment.topLeft,
  end: Alignment.bottomRight,
  colors: [Color(0xFF1E9E4E), green],
);

ThemeData appTheme(String font) {
  OutlineInputBorder border(Color c) => OutlineInputBorder(
    borderRadius: BorderRadius.circular(10),
    borderSide: BorderSide(color: c),
  );
  final shape = RoundedRectangleBorder(borderRadius: BorderRadius.circular(10));
  final label = TextStyle(
    fontFamily: font,
    fontSize: 13,
    fontWeight: FontWeight.w600,
  );
  return ThemeData(
    fontFamily: font,
    visualDensity: VisualDensity.standard,
    colorScheme: ColorScheme.fromSeed(
      seedColor: green,
      primary: green,
      surface: Colors.white,
      onSurface: ink,
    ),
    scaffoldBackgroundColor: pale,
    textTheme: const TextTheme(
      bodyLarge: TextStyle(fontSize: 13, color: ink),
      bodyMedium: TextStyle(fontSize: 13, height: 1.45, color: ink),
    ),
    inputDecorationTheme: InputDecorationTheme(
      filled: true,
      fillColor: Colors.white,
      isDense: true,
      contentPadding: const EdgeInsets.symmetric(horizontal: 12, vertical: 12),
      hintStyle: TextStyle(fontFamily: font, fontSize: 13, color: muted),
      border: border(line),
      enabledBorder: border(line),
      focusedBorder: border(green),
    ),
    filledButtonTheme: FilledButtonThemeData(
      style: FilledButton.styleFrom(
        backgroundColor: green,
        foregroundColor: Colors.white,
        minimumSize: const Size(48, 42),
        padding: const EdgeInsets.symmetric(horizontal: 14),
        shape: shape,
        textStyle: label,
      ),
    ),
    outlinedButtonTheme: OutlinedButtonThemeData(
      style: OutlinedButton.styleFrom(
        backgroundColor: Colors.white,
        foregroundColor: ink,
        side: const BorderSide(color: line),
        minimumSize: const Size(48, 42),
        padding: const EdgeInsets.symmetric(horizontal: 14),
        shape: shape,
        textStyle: label,
      ),
    ),
    textButtonTheme: TextButtonThemeData(
      style: TextButton.styleFrom(foregroundColor: green, textStyle: label),
    ),
  );
}

/// Layar yang di desain memakai Plus Jakarta Sans (Lobi dan Pasang Iklan).
class Jakarta extends StatelessWidget {
  const Jakarta({super.key, required this.child});
  final Widget child;
  @override
  Widget build(BuildContext context) => Theme(
    data: appTheme('PlusJakartaSans'),
    child: DefaultTextStyle.merge(
      style: const TextStyle(fontFamily: 'PlusJakartaSans'),
      child: child,
    ),
  );
}

const months = [
  'Januari',
  'Februari',
  'Maret',
  'April',
  'Mei',
  'Juni',
  'Juli',
  'Agustus',
  'September',
  'Oktober',
  'November',
  'Desember',
];
const weekdays = [
  'Senin',
  'Selasa',
  'Rabu',
  'Kamis',
  'Jumat',
  'Sabtu',
  'Minggu',
];
String two(int v) => v.toString().padLeft(2, '0');
String dateText(DateTime d) => '${d.day} ${months[d.month - 1]} ${d.year}';
String longDate(DateTime d) => '${weekdays[d.weekday - 1]}, ${dateText(d)}';
String shortDate(DateTime d) =>
    '${d.day} ${months[d.month - 1].substring(0, 3)} ${d.year}';
String timeText(DateTime d) => '${two(d.hour)}.${two(d.minute)}';
String clock(DateTime d) => '${two(d.hour)}:${two(d.minute)}';

String initials(String name) {
  final parts = name
      .trim()
      .split(RegExp(r'\s+'))
      .where((p) => p.isNotEmpty)
      .take(2);
  return parts.isEmpty ? '?' : parts.map((p) => p[0].toUpperCase()).join();
}

void push(BuildContext context, Widget page) =>
    Navigator.push(context, MaterialPageRoute(builder: (_) => page));

void toast(BuildContext context, String text) =>
    ScaffoldMessenger.of(context).showSnackBar(SnackBar(content: Text(text)));

TextStyle bold([double size = 14, Color? color]) =>
    TextStyle(fontSize: size, fontWeight: FontWeight.w700, color: color);

TextStyle grey([double size = 12]) => TextStyle(fontSize: size, color: muted);

/// Emoji berupa gambar agar selalu tampil, termasuk di Chrome.
Widget emoji(String name, [double size = 22]) =>
    Image.asset('assets/images/emoji_$name.png', width: size, height: size);

Widget emojiTitle(String name, String text, [Color color = green]) => Row(
  children: [
    emoji(name, 20),
    const SizedBox(width: 8),
    Text(text, style: bold(18, color)),
  ],
);

class Panel extends StatelessWidget {
  const Panel({
    super.key,
    required this.children,
    this.color = Colors.white,
    this.border = line,
    this.padding = 16,
    this.gradient,
    this.onTap,
  });
  final List<Widget> children;
  final Color color, border;
  final double padding;
  final Gradient? gradient;
  final VoidCallback? onTap;
  @override
  Widget build(BuildContext context) => Padding(
    padding: const EdgeInsets.only(bottom: 14),
    child: Material(
      color: color,
      clipBehavior: Clip.antiAlias,
      shape: RoundedRectangleBorder(
        borderRadius: BorderRadius.circular(16),
        side: BorderSide(color: border),
      ),
      child: InkWell(
        onTap: onTap,
        child: Ink(
          width: double.infinity,
          padding: EdgeInsets.all(padding),
          decoration: gradient == null
              ? null
              : BoxDecoration(gradient: gradient),
          child: Column(
            crossAxisAlignment: CrossAxisAlignment.start,
            children: children,
          ),
        ),
      ),
    ),
  );
}

class Tag extends StatelessWidget {
  const Tag(
    this.text, {
    super.key,
    this.color = soft,
    this.textColor = ink,
    this.bordered = false,
  });
  final String text;
  final Color color, textColor;
  final bool bordered;
  @override
  Widget build(BuildContext context) => Container(
    padding: EdgeInsets.symmetric(
      horizontal: bordered ? 12 : 8,
      vertical: bordered ? 4 : 2,
    ),
    decoration: BoxDecoration(
      color: color,
      border: bordered ? Border.all(color: line) : null,
      borderRadius: BorderRadius.circular(bordered ? 20 : 7),
    ),
    child: Text(
      text,
      style: TextStyle(
        fontSize: 11,
        fontWeight: FontWeight.w600,
        color: textColor,
      ),
    ),
  );
}

class Pill extends StatelessWidget {
  const Pill(
    this.text, {
    super.key,
    required this.selected,
    required this.onTap,
    this.background = Colors.white,
  });
  final String text;
  final bool selected;
  final VoidCallback onTap;
  final Color background;
  @override
  Widget build(BuildContext context) => Material(
    color: selected ? green : background,
    shape: StadiumBorder(side: BorderSide(color: selected ? green : line)),
    child: InkWell(
      customBorder: const StadiumBorder(),
      onTap: onTap,
      child: Padding(
        padding: const EdgeInsets.symmetric(horizontal: 13, vertical: 5),
        child: Text(
          text,
          style: TextStyle(
            fontSize: 12,
            fontWeight: FontWeight.w600,
            color: selected ? Colors.white : ink,
          ),
        ),
      ),
    ),
  );
}

/// Kolom cari berbentuk pil dengan tombol "Cari".
class SearchBox extends StatelessWidget {
  const SearchBox({
    super.key,
    required this.controller,
    required this.hint,
    required this.onSearch,
    this.onChanged,
  });
  final TextEditingController controller;
  final String hint;
  final VoidCallback onSearch;
  final ValueChanged<String>? onChanged;
  @override
  Widget build(BuildContext context) => Container(
    padding: const EdgeInsets.fromLTRB(14, 4, 4, 4),
    decoration: BoxDecoration(
      color: Colors.white,
      border: Border.all(color: line),
      borderRadius: BorderRadius.circular(30),
    ),
    child: Row(
      children: [
        Expanded(
          child: TextField(
            controller: controller,
            onChanged: onChanged,
            onSubmitted: (_) => onSearch(),
            textInputAction: TextInputAction.search,
            decoration: InputDecoration(
              hintText: hint,
              filled: false,
              border: InputBorder.none,
              enabledBorder: InputBorder.none,
              focusedBorder: InputBorder.none,
              contentPadding: EdgeInsets.zero,
            ),
          ),
        ),
        FilledButton(
          onPressed: onSearch,
          style: FilledButton.styleFrom(
            minimumSize: const Size(56, 32),
            shape: const StadiumBorder(),
            tapTargetSize: MaterialTapTargetSize.shrinkWrap,
          ),
          child: const Text('Cari'),
        ),
      ],
    ),
  );
}

class GradientButton extends StatelessWidget {
  const GradientButton(this.text, {super.key, required this.onPressed});
  final String text;
  final VoidCallback onPressed;
  @override
  Widget build(BuildContext context) => DecoratedBox(
    decoration: BoxDecoration(
      gradient: buttonGradient,
      borderRadius: BorderRadius.circular(10),
    ),
    child: FilledButton(
      style: FilledButton.styleFrom(
        backgroundColor: Colors.transparent,
        shadowColor: Colors.transparent,
        tapTargetSize: MaterialTapTargetSize.shrinkWrap,
      ),
      onPressed: onPressed,
      child: Text(text),
    ),
  );
}

/// Kotak pilihan (tanggal, jam) berpanah ke bawah.
class PickerField extends StatelessWidget {
  const PickerField({
    super.key,
    required this.text,
    required this.onTap,
    this.icon = Icons.keyboard_arrow_down,
  });
  final String text;
  final VoidCallback onTap;
  final IconData icon;
  @override
  Widget build(BuildContext context) => InkWell(
    onTap: onTap,
    borderRadius: BorderRadius.circular(10),
    child: InputDecorator(
      decoration: const InputDecoration(),
      child: Row(
        children: [
          Expanded(child: Text(text, style: const TextStyle(fontSize: 13))),
          Icon(icon, size: 18, color: muted),
        ],
      ),
    ),
  );
}

class FileField extends StatelessWidget {
  const FileField({super.key, required this.name, required this.onTap});
  final String? name;
  final VoidCallback onTap;
  @override
  Widget build(BuildContext context) => InkWell(
    onTap: onTap,
    borderRadius: BorderRadius.circular(10),
    child: InputDecorator(
      decoration: const InputDecoration(),
      child: Row(
        children: [
          Text('Pilih File', style: bold(13)),
          const SizedBox(width: 10),
          Expanded(
            child: Text(
              name ?? 'Tidak ada file yang dipilih',
              overflow: TextOverflow.ellipsis,
              style: grey(13),
            ),
          ),
        ],
      ),
    ),
  );
}

class Photo extends StatelessWidget {
  const Photo({super.key, this.asset, this.bytes, this.ratio = 1.55});
  final String? asset;
  final Uint8List? bytes;
  final double ratio;
  @override
  Widget build(BuildContext context) {
    Widget child = Container(
      color: mist,
      child: const Icon(Icons.image_outlined, color: green),
    );
    if (bytes != null) child = Image.memory(bytes!, fit: BoxFit.cover);
    if (asset != null) {
      child = Image.asset(
        'assets/images/$asset.png',
        fit: BoxFit.cover,
        errorBuilder: (_, _, _) =>
            Center(child: Text('Gagal: $asset.png', style: grey(11))),
      );
    }
    return AspectRatio(
      aspectRatio: ratio,
      child: SizedBox.expand(child: child),
    );
  }
}

/// Dua kolom dengan tinggi kartu sama di tiap baris.
class TwoColumns extends StatelessWidget {
  const TwoColumns(this.children, {super.key});
  final List<Widget> children;
  @override
  Widget build(BuildContext context) => Column(
    children: [
      for (var i = 0; i < children.length; i += 2)
        Padding(
          padding: const EdgeInsets.only(bottom: 12),
          child: IntrinsicHeight(
            child: Row(
              crossAxisAlignment: CrossAxisAlignment.stretch,
              children: [
                Expanded(child: children[i]),
                const SizedBox(width: 12),
                Expanded(
                  child: i + 1 < children.length
                      ? children[i + 1]
                      : const SizedBox(),
                ),
              ],
            ),
          ),
        ),
    ],
  );
}

class AppFooter extends StatelessWidget {
  const AppFooter({super.key});
  @override
  Widget build(BuildContext context) => Container(
    width: double.infinity,
    padding: const EdgeInsets.symmetric(horizontal: 24, vertical: 14),
    decoration: const BoxDecoration(
      color: Colors.white,
      border: Border(top: BorderSide(color: line)),
    ),
    child: Text(
      'Metro Store · Marketplace Mahasiswa Universitas Andalas · Prototype simulasi, tanpa pembayaran sungguhan',
      textAlign: TextAlign.center,
      style: grey(11),
    ),
  );
}

enum NavTab { beranda, market, need, calendar, notice, chat, profile }

/// Kerangka sesuai desain: bar logo + ikon, tab atas, isi, footer.
class Shell extends StatelessWidget {
  const Shell({
    super.key,
    required this.tab,
    required this.children,
    this.bottom,
    this.controller,
  });
  final NavTab tab;
  final List<Widget> children;
  final Widget? bottom;
  final ScrollController? controller;

  void _go(BuildContext context, NavTab t) {
    if (t == NavTab.beranda) {
      Navigator.popUntil(context, (r) => r.isFirst);
      return;
    }
    final Widget page = switch (t) {
      NavTab.beranda => const HomeScreen(),
      NavTab.market => const MarketScreen(),
      NavTab.need => const NeedScreen(),
      NavTab.calendar => const CalendarScreen(),
      NavTab.notice => const NoticeScreen(),
      NavTab.chat => const ChatListScreen(),
      NavTab.profile => const ProfileScreen(),
    };
    Navigator.pushAndRemoveUntil(
      context,
      MaterialPageRoute(builder: (_) => page),
      (r) => r.isFirst,
    );
  }

  @override
  Widget build(BuildContext context) {
    final app = context.watch<AppState>();
    final keyboard = MediaQuery.viewInsetsOf(context).bottom > 0;
    Widget circle(IconData data, NavTab t, [int badge = 0]) => Padding(
      padding: const EdgeInsets.only(left: 6),
      child: Badge(
        isLabelVisible: badge > 0,
        label: Text('$badge'),
        child: Material(
          color: t == tab ? soft : Colors.white,
          shape: CircleBorder(side: BorderSide(color: t == tab ? green : line)),
          child: InkWell(
            customBorder: const CircleBorder(),
            onTap: () => _go(context, t),
            child: SizedBox(
              width: 32,
              height: 32,
              child: Icon(data, size: 17, color: ink),
            ),
          ),
        ),
      ),
    );
    Widget label(String text, NavTab t) => Expanded(
      child: InkWell(
        onTap: () => _go(context, t),
        child: Container(
          height: 40,
          margin: const EdgeInsets.symmetric(horizontal: 12),
          alignment: Alignment.center,
          decoration: BoxDecoration(
            border: Border(
              bottom: BorderSide(
                width: 2,
                color: t == tab ? green : Colors.transparent,
              ),
            ),
          ),
          child: Text(text, style: bold(13, t == tab ? green : muted)),
        ),
      ),
    );
    final header = Container(
      decoration: const BoxDecoration(
        color: Colors.white,
        border: Border(bottom: BorderSide(color: line)),
      ),
      child: Column(
        children: [
          Padding(
            padding: const EdgeInsets.fromLTRB(14, 10, 12, 2),
            child: Row(
              children: [
                Image.asset('assets/images/logo.png', height: 26),
                const SizedBox(width: 6),
                Expanded(
                  child: FittedBox(
                    fit: BoxFit.scaleDown,
                    alignment: Alignment.centerLeft,
                    child: Text('Metro Store', style: bold(16, green)),
                  ),
                ),
                Material(
                  color: green,
                  shape: const CircleBorder(),
                  child: InkWell(
                    customBorder: const CircleBorder(),
                    onTap: () => showPostPicker(context),
                    child: const SizedBox(
                      width: 32,
                      height: 32,
                      child: Icon(Icons.add, size: 18, color: Colors.white),
                    ),
                  ),
                ),
                circle(Icons.calendar_month_outlined, NavTab.calendar),
                circle(Icons.notifications_none, NavTab.notice, app.unread),
                circle(Icons.chat_bubble_outline, NavTab.chat),
                const SizedBox(width: 6),
                Material(
                  color: green,
                  shape: const CircleBorder(),
                  child: InkWell(
                    customBorder: const CircleBorder(),
                    onTap: () => _go(context, NavTab.profile),
                    child: SizedBox(
                      width: 32,
                      height: 32,
                      child: Center(
                        child: Text(
                          initials(app.user?.name ?? ''),
                          style: bold(11, Colors.white),
                        ),
                      ),
                    ),
                  ),
                ),
              ],
            ),
          ),
          Row(
            children: [
              label('Beranda', NavTab.beranda),
              label('Marketplace', NavTab.market),
              label('Need It', NavTab.need),
            ],
          ),
        ],
      ),
    );
    return Scaffold(
      body: SafeArea(
        child: Column(
          children: [
            header,
            Expanded(
              child: CustomScrollView(
                controller: controller,
                slivers: [
                  SliverPadding(
                    padding: const EdgeInsets.all(16),
                    sliver: SliverToBoxAdapter(
                      child: Column(
                        crossAxisAlignment: CrossAxisAlignment.stretch,
                        children: children,
                      ),
                    ),
                  ),
                  if (bottom == null)
                    const SliverFillRemaining(
                      hasScrollBody: false,
                      child: Align(
                        alignment: Alignment.bottomCenter,
                        child: AppFooter(),
                      ),
                    ),
                ],
              ),
            ),
            ?bottom,
            if (bottom != null && !keyboard) const AppFooter(),
          ],
        ),
      ),
    );
  }
}
