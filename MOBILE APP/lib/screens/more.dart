import 'package:flutter/material.dart';
import 'package:provider/provider.dart';
import '../state.dart';
import '../widgets.dart';
import 'auth.dart';
import 'browse.dart';

class CalendarScreen extends StatefulWidget {
  const CalendarScreen({super.key});
  @override
  State<CalendarScreen> createState() => _CalendarState();
}

class _CalendarState extends State<CalendarScreen> {
  DateTime month = DateTime(DateTime.now().year, DateTime.now().month);
  DateTime? selected;

  void move(int step) => setState(() {
        month = DateTime(month.year, month.month + step);
        selected = null;
      });

  Widget arrow(IconData icon, int step) => Material(
        color: Colors.white,
        shape: const CircleBorder(side: BorderSide(color: line)),
        child: InkWell(
          customBorder: const CircleBorder(),
          onTap: () => move(step),
          child: SizedBox(width: 32, height: 32, child: Icon(icon, size: 18)),
        ),
      );

  @override
  Widget build(BuildContext context) {
    final app = context.watch<AppState>();
    final meetings = app.conversations.where((c) => c.agreedCod != null).toList();
    final days = DateUtils.getDaysInMonth(month.year, month.month);
    final blanks = DateTime(month.year, month.month).weekday % 7; // Minggu = 0
    final shown = meetings.where((c) {
      final d = c.agreedCod!.at;
      return selected == null ? d.year == month.year && d.month == month.month : DateUtils.isSameDay(d, selected);
    }).toList();

    Widget cell(int day) {
      final date = DateTime(month.year, month.month, day);
      final busy = meetings.any((c) => DateUtils.isSameDay(c.agreedCod!.at, date));
      final active = DateUtils.isSameDay(date, selected);
      final today = DateUtils.isSameDay(date, DateTime.now());
      return Padding(
        padding: const EdgeInsets.all(3),
        child: Material(
          color: active ? soft : Colors.white,
          shape: RoundedRectangleBorder(
              borderRadius: BorderRadius.circular(10), side: BorderSide(color: active || today ? green : line)),
          child: InkWell(
            onTap: () => setState(() => selected = date),
            child: Column(mainAxisAlignment: MainAxisAlignment.center, children: [
              Text('$day', style: bold(12)),
              if (busy) const Icon(Icons.circle, size: 5, color: green),
            ]),
          ),
        ),
      );
    }

    return Shell(tab: NavTab.calendar, children: [
      Text('Kalender', style: bold(20)),
      const SizedBox(height: 12),
      Row(mainAxisAlignment: MainAxisAlignment.spaceBetween, children: [
        arrow(Icons.chevron_left, -1),
        Text('${months[month.month - 1]} ${month.year}', style: bold(14)),
        arrow(Icons.chevron_right, 1),
      ]),
      GridView.count(
        crossAxisCount: 7,
        shrinkWrap: true,
        padding: const EdgeInsets.symmetric(vertical: 8),
        physics: const NeverScrollableScrollPhysics(),
        children: [
          for (final d in ['Min', 'Sen', 'Sel', 'Rab', 'Kam', 'Jum', 'Sab']) Center(child: Text(d, style: grey(11))),
          for (var i = 0; i < blanks; i++) const SizedBox(),
          for (var day = 1; day <= days; day++) cell(day),
        ],
      ),
      const SizedBox(height: 8),
      if (shown.isEmpty) Panel(children: [Text('Belum ada jadwal.', style: grey(12))]),
      for (final c in shown)
        Panel(padding: 12, children: [
          Row(children: [
            const Icon(Icons.location_on_outlined, size: 14, color: green),
            const SizedBox(width: 4),
            Text(
                '${weekdays[c.agreedCod!.at.weekday - 1].substring(0, 3)}, ${c.agreedCod!.at.day} ${months[c.agreedCod!.at.month - 1].substring(0, 3)} · ${timeText(c.agreedCod!.at)}',
                style: bold(11, green)),
          ]),
          Text('COD ${c.title}', style: bold(13)),
          Text('${c.agreedCod!.place} · dengan ${c.peer}', style: grey(11)),
          if (c.agreedCod!.note.isNotEmpty) Text(c.agreedCod!.note, style: grey(11)),
        ]),
      Text('Jadwal COD muncul otomatis setelah lokasi disepakati di chat. Klik tanggal untuk melihat detail.', style: grey(11)),
    ]);
  }
}

class NoticeScreen extends StatelessWidget {
  const NoticeScreen({super.key});

  String ago(DateTime t) {
    final d = DateTime.now().difference(t);
    if (d.inMinutes < 1) return 'Baru saja';
    if (d.inHours < 1) return '${d.inMinutes} menit lalu';
    if (d.inDays < 1) return '${d.inHours} jam lalu';
    if (d.inDays == 1) return 'Kemarin';
    return '${d.inDays} hari lalu';
  }

  IconData iconFor(String title) {
    if (title.contains('COD')) return Icons.event_available_outlined;
    if (title.contains('Chat')) return Icons.chat_outlined;
    if (title.contains('Harga')) return Icons.handshake_outlined;
    if (title.contains('Penawaran')) return Icons.sell_outlined;
    return Icons.check_circle_outline;
  }

  @override
  Widget build(BuildContext context) {
    final app = context.watch<AppState>();
    return Shell(tab: NavTab.notice, children: [
      Text('Notifikasi', style: bold(20)),
      const SizedBox(height: 12),
      SizedBox(width: double.infinity, child: OutlinedButton(onPressed: app.readAll, child: const Text('Tandai semua dibaca'))),
      const SizedBox(height: 12),
      if (app.notices.isEmpty)
        Panel(color: faint, children: [
          SizedBox(
            width: double.infinity,
            child: Text('Belum ada notifikasi. Aktivitas chat dan COD akan muncul di sini.',
                textAlign: TextAlign.center, style: grey(12)),
          ),
        ]),
      for (final n in app.notices)
        Panel(color: n.read ? faint : Colors.white, border: n.read ? line : green, padding: 12, children: [
          Row(crossAxisAlignment: CrossAxisAlignment.start, children: [
            CircleAvatar(
              radius: 16,
              backgroundColor: n.read ? mist : soft,
              child: Icon(iconFor(n.title), size: 16, color: n.read ? muted : green),
            ),
            const SizedBox(width: 10),
            Expanded(
              child: Column(crossAxisAlignment: CrossAxisAlignment.start, children: [
                Text(n.title, style: bold(12)),
                Text(n.body, style: grey(11)),
                Text(ago(n.time), style: n.read ? grey(11) : bold(11, green)),
              ]),
            ),
            if (!n.read) const Icon(Icons.circle, size: 7, color: green),
          ]),
        ]),
    ]);
  }
}

class ProfileScreen extends StatelessWidget {
  const ProfileScreen({super.key});

  Future<void> edit(BuildContext context, AppState app) async {
    var name = app.user!.name, note = app.user!.note;
    await showDialog<void>(
      context: context,
      builder: (c) => AlertDialog(
        title: Text('Edit Profil', style: bold(16)),
        content: Column(mainAxisSize: MainAxisSize.min, children: [
          TextFormField(initialValue: name, onChanged: (v) => name = v, decoration: const InputDecoration(labelText: 'Nama')),
          const SizedBox(height: 8),
          TextFormField(initialValue: note, onChanged: (v) => note = v, decoration: const InputDecoration(labelText: 'Catatan kecil')),
        ]),
        actions: [
          TextButton(onPressed: () => Navigator.pop(c), child: const Text('Batal')),
          FilledButton(
              onPressed: () {
                if (name.trim().isEmpty) return;
                app.user!.name = name.trim();
                app.user!.note = note.trim();
                app.changed();
                Navigator.pop(c);
              },
              child: const Text('Simpan')),
        ],
      ),
    );
  }

  Widget section(String title, String count, String empty, Widget? content) =>
      Column(crossAxisAlignment: CrossAxisAlignment.start, children: [
        Row(children: [
          Expanded(child: Text(title, style: bold(15))),
          if (content != null) Text(count, style: bold(11, green)),
        ]),
        const SizedBox(height: 8),
        if (content == null)
          Panel(color: faint, children: [
            SizedBox(width: double.infinity, child: Text(empty, textAlign: TextAlign.center, style: grey(12))),
          ])
        else
          content,
      ]);

  @override
  Widget build(BuildContext context) {
    final app = context.watch<AppState>();
    final u = app.user;
    if (u == null) return const Scaffold(); // sedang logout
    final listings = app.listings.where((l) => l.mine).toList();
    final needs = app.needs.where((n) => n.mine).toList();
    final saved = app.listings.where((l) => app.saved.contains(l.id)).toList();
    final accepted = u.termsAcceptedAt;
    String join(List<String> v) => v.isEmpty ? '-' : v.join(', ');
    return Shell(tab: NavTab.profile, children: [
      Panel(color: soft, children: [
        CircleAvatar(radius: 22, backgroundColor: green, child: Text(initials(u.name), style: bold(14, Colors.white))),
        const SizedBox(height: 12),
        Text(u.name, style: bold(19)),
        Text(
            'NIM ${u.nim}\n${u.faculty} · ${u.program}\nOrganisasi: ${join(u.organizations)}\nPengalaman: ${join(u.experiences)}\nCatatan kecil: ${u.note.isEmpty ? '-' : u.note}',
            style: const TextStyle(fontSize: 11, height: 1.7)),
        if (accepted != null)
          Text('✓ Syarat dan Ketentuan v1.0 disetujui ${accepted.day}/${accepted.month}/${accepted.year}',
              style: const TextStyle(fontSize: 11)),
        const SizedBox(height: 12),
        SizedBox(width: double.infinity, child: OutlinedButton(onPressed: () => edit(context, app), child: const Text('Edit Profil'))),
      ]),
      section('Iklan MARKET saya', '${listings.length} iklan', 'Kamu belum memasang iklan MARKET.',
          listings.isEmpty ? null : TwoColumns([for (final l in listings) ListingCard(l, own: true)])),
      section('Kebutuhan NEED saya', '${needs.length} kebutuhan', 'Kamu belum memasang kebutuhan.',
          needs.isEmpty ? null : Column(children: [for (final n in needs) NeedRow(n)])),
      section('Favorit', '${saved.length} tersimpan', 'Belum ada favorit. Tekan ♡ pada produk untuk menyimpan.',
          saved.isEmpty ? null : TwoColumns([for (final l in saved) ListingCard(l)])),
      TextButton(
          onPressed: () async {
            final navigator = Navigator.of(context);
            await app.signOut();
            navigator.pushAndRemoveUntil(MaterialPageRoute(builder: (_) => const LobbyScreen()), (_) => false);
          },
          child: const Text('Keluar')),
    ]);
  }
}
