import 'package:flutter/material.dart';
import 'package:provider/provider.dart';
import 'package:url_launcher/url_launcher.dart';
import '../data.dart';
import '../rules.dart';
import '../state.dart';
import '../widgets.dart';

class ChatListScreen extends StatelessWidget {
  const ChatListScreen({super.key});
  @override
  Widget build(BuildContext context) {
    final app = context.watch<AppState>();
    return Shell(tab: NavTab.chat, children: [
      Text('Chat', style: bold(20)),
      const SizedBox(height: 12),
      if (app.conversations.isEmpty) const Panel(children: [Text('Belum ada chat.')]),
      for (final c in app.conversations)
        Panel(onTap: () => push(context, ChatScreen(c)), children: [
          Text(c.peer, style: bold(14)),
          Text(c.title, style: grey(12)),
          const SizedBox(height: 6),
          Wrap(spacing: 6, children: [
            Tag(c.peerIsSeller ? 'Kamu PEMBELI' : 'Kamu PENJUAL'),
            Tag(c.listing != null ? 'MARKET' : 'NEED', color: mist, textColor: muted),
            if (c.unread > 0) Tag('${c.unread} baru', color: green, textColor: Colors.white),
          ]),
        ]),
    ]);
  }
}

Widget _statusTag(MsgStatus status) => switch (status) {
      MsgStatus.pending =>
        const Tag('Menunggu persetujuan', color: Color(0xFFFEF3C7), textColor: Color(0xFF92400E)),
      MsgStatus.accepted => const Tag('Diterima'),
      MsgStatus.rejected => const Tag('Ditolak', color: Color(0xFFFEE2E2), textColor: danger),
      MsgStatus.countered =>
        const Tag('Penawaran tandingan', color: Color(0xFFE0E7FF), textColor: Color(0xFF3730A3)),
    };

class ChatScreen extends StatefulWidget {
  const ChatScreen(this.chat, {super.key, this.offerNow = false});
  final Conversation chat;
  final bool offerNow;
  @override
  State<ChatScreen> createState() => _ChatState();
}

class _ChatState extends State<ChatScreen> {
  final input = TextEditingController();
  final scroll = ScrollController();
  late final AppState _app;
  int seen = 0;
  Conversation get chat => widget.chat;

  @override
  void initState() {
    super.initState();
    _app = context.read<AppState>();
    _app.viewing(chat); // dengan server: pesan masuk selama chat terbuka langsung ditandai dibaca
    if (widget.offerNow) WidgetsBinding.instance.addPostFrameCallback((_) => offer());
  }

  @override
  void dispose() {
    _app.viewing(null);
    super.dispose();
  }

  Future<void> offer() async {
    var text = '';
    final price = await showDialog<int>(
      context: context,
      builder: (c) => AlertDialog(
        title: Text('Ajukan penawaran', style: bold(16)),
        content: TextField(
            autofocus: true,
            keyboardType: TextInputType.number,
            onChanged: (v) => text = v,
            decoration: const InputDecoration(prefixText: 'Rp ')),
        actions: [
          TextButton(onPressed: () => Navigator.pop(c), child: const Text('Batal')),
          FilledButton(
              onPressed: () {
                final p = parsePrice(text);
                if (p != null) Navigator.pop(c, p);
              },
              child: const Text('Kirim')),
        ],
      ),
    );
    if (price != null && mounted) context.read<AppState>().sendOffer(chat, price);
  }

  Future<void> cod() async {
    final result = await showModalBottomSheet<Cod>(
        context: context,
        isScrollControlled: true,
        useSafeArea: true,
        backgroundColor: Colors.white,
        builder: (_) => const CodSheet());
    if (result != null && mounted) context.read<AppState>().proposeCod(chat, result);
  }

  void send() {
    context.read<AppState>().sendText(chat, input.text);
    input.clear();
  }

  Widget header() {
    // Selama nego barang Market desain memakai judul + harga; setelahnya nama lawan + label.
    final negotiating = chat.listing != null && chat.agreedPrice == null && !chat.closed;
    return Row(children: [
      Material(
        color: Colors.white,
        shape: const CircleBorder(side: BorderSide(color: line)),
        child: InkWell(
          customBorder: const CircleBorder(),
          onTap: () => Navigator.pop(context),
          child: const SizedBox(width: 32, height: 32, child: Icon(Icons.chevron_left, size: 20)),
        ),
      ),
      const SizedBox(width: 10),
      Expanded(
        child: Column(crossAxisAlignment: CrossAxisAlignment.start, children: [
          if (negotiating) ...[
            Text('${chat.title} · ${rupiah(chat.basePrice)}', style: bold(14)),
            Text('${chat.peer} · ${chat.listing?.major ?? ''}', style: grey(11)),
          ] else ...[
            Wrap(spacing: 6, crossAxisAlignment: WrapCrossAlignment.center, children: [
              Text(chat.peer, style: bold(14)),
              Tag(chat.peerIsSeller ? 'Penjual' : 'Pembeli', color: mist, textColor: muted),
              Tag(chat.closed ? 'Selesai' : 'Aktif'),
            ]),
            Text(chat.title, style: grey(11)),
          ],
        ]),
      ),
    ]);
  }

  Widget bubble(AppState app, Message m) {
    if (m.type == MsgType.system) {
      return Container(
        width: double.infinity,
        margin: const EdgeInsets.only(bottom: 12),
        padding: const EdgeInsets.all(12),
        decoration: BoxDecoration(color: soft, border: Border.all(color: green), borderRadius: BorderRadius.circular(12)),
        child: Text(m.text, style: const TextStyle(fontSize: 12)),
      );
    }
    final from = m.mine ? 'Kamu' : chat.peer;
    final incoming = !m.mine && m.status == MsgStatus.pending && !chat.closed;
    final dark = m.type == MsgType.text && m.mine;
    final List<Widget> content = switch (m.type) {
      MsgType.offer => [
          Text('Penawaran dari $from · ${clock(m.time)}', style: grey(11)),
          Text(rupiah(m.price!), style: bold(18, green)),
          const SizedBox(height: 4),
          _statusTag(m.status),
        ],
      MsgType.cod => [
          Text('Usulan COD dari $from · ${clock(m.time)}', style: grey(11)),
          Row(mainAxisSize: MainAxisSize.min, children: [
            emoji('lokasi', 16),
            const SizedBox(width: 4),
            Flexible(child: Text(m.cod!.place, style: bold(14))),
          ]),
          Text('${dateText(m.cod!.at)}, ${clock(m.cod!.at)} WIB'),
          if (m.cod!.note.isNotEmpty) Text(m.cod!.note, style: grey(13)),
          const SizedBox(height: 4),
          _statusTag(m.status),
          if (incoming)
            Padding(
              padding: const EdgeInsets.only(top: 8),
              child: Wrap(spacing: 8, runSpacing: 8, children: [
                GradientButton('Setuju', onPressed: () => app.approveCod(chat, m)),
                OutlinedButton(onPressed: cod, child: const Text('Ajukan alternatif')),
                OutlinedButton(onPressed: () => app.rejectCod(m), child: const Text('Tolak')),
              ]),
            ),
        ],
      _ => [Text(m.text, style: TextStyle(color: dark ? Colors.white : ink))],
    };
    return LayoutBuilder(
      builder: (_, box) => Align(
        alignment: m.mine ? Alignment.centerRight : Alignment.centerLeft,
        child: Container(
          constraints: BoxConstraints(maxWidth: box.maxWidth * 0.82),
          margin: const EdgeInsets.only(bottom: 12),
          padding: const EdgeInsets.symmetric(horizontal: 14, vertical: 10),
          decoration: BoxDecoration(
              color: dark ? green : Colors.white,
              border: Border.all(color: dark ? green : line),
              borderRadius: BorderRadius.circular(14)),
          child: Column(mainAxisSize: MainAxisSize.min, crossAxisAlignment: CrossAxisAlignment.start, children: content),
        ),
      ),
    );
  }

  Widget actions(AppState app) {
    final field = TextField(
      controller: input,
      textInputAction: TextInputAction.send,
      onSubmitted: (_) => send(),
      decoration: const InputDecoration(hintText: 'Ketik pesan...'),
    );
    Widget row(List<Widget> buttons) => Row(children: [
          for (var i = 0; i < buttons.length; i++) ...[
            if (i > 0) const SizedBox(width: 8),
            Expanded(child: buttons[i]),
          ],
        ]);
    Widget label(String text) => FittedBox(fit: BoxFit.scaleDown, child: Text(text));
    const gap = SizedBox(height: 8);
    return Container(
      padding: const EdgeInsets.fromLTRB(16, 10, 16, 12),
      decoration: const BoxDecoration(color: pale, border: Border(top: BorderSide(color: line))),
      child: Column(mainAxisSize: MainAxisSize.min, children: [
        if (chat.closed)
          field
        else if (chat.agreedPrice == null) ...[
          row([
            OutlinedButton(
              style: OutlinedButton.styleFrom(foregroundColor: danger, side: const BorderSide(color: danger)),
              onPressed: () {
                if (app.pendingFromPeer(chat) == null) {
                  toast(context, 'Belum ada tawaran dari lawan chat.');
                } else {
                  app.rejectOffer(chat);
                }
              },
              child: label('Tolak Tawaran'),
            ),
            OutlinedButton(onPressed: offer, child: label('Tawar Lagi')),
            FilledButton(onPressed: () => app.acceptPrice(chat), child: label('Harga Pas')),
          ]),
          gap,
          field,
        ] else ...[
          field,
          gap,
          row([
            OutlinedButton(onPressed: send, child: label('Kirim')),
            OutlinedButton(onPressed: offer, child: label('Tawar')),
            FilledButton(onPressed: cod, child: label('Atur COD')),
          ]),
        ],
      ]),
    );
  }

  @override
  Widget build(BuildContext context) {
    final app = context.watch<AppState>();
    if (chat.messages.length != seen) {
      seen = chat.messages.length;
      WidgetsBinding.instance.addPostFrameCallback((_) {
        if (scroll.hasClients) scroll.jumpTo(scroll.position.maxScrollExtent);
      });
    }
    return Shell(tab: NavTab.chat, controller: scroll, bottom: actions(app), children: [
      header(),
      const Divider(color: line, height: 24),
      for (final m in chat.messages) bubble(app, m),
    ]);
  }
}

class CodSheet extends StatefulWidget {
  const CodSheet({super.key});
  @override
  State<CodSheet> createState() => _CodState();
}

class _CodState extends State<CodSheet> {
  final place = TextEditingController(), note = TextEditingController();
  DateTime date = DateUtils.dateOnly(DateTime.now().add(const Duration(days: 1)));
  TimeOfDay time = const TimeOfDay(hour: 14, minute: 0);
  String? error;

  Future<void> openMap() async {
    final target = place.text.trim().isEmpty ? campusPlaces.first : place.text.trim();
    final uri = Uri.https('www.google.com', '/maps/search/', {'api': '1', 'query': '$target, Universitas Andalas, Padang'});
    final ok = await launchUrl(uri, mode: LaunchMode.externalApplication);
    if (!ok && mounted) toast(context, 'Tidak bisa membuka peta.');
  }

  Future<void> pickDate() async {
    final d = await showDatePicker(
        context: context,
        initialDate: date,
        firstDate: DateUtils.dateOnly(DateTime.now()),
        lastDate: DateTime.now().add(const Duration(days: 90)));
    if (d != null && mounted) setState(() => date = d);
  }

  Future<void> pickTime() async {
    final t = await showTimePicker(context: context, initialTime: time);
    if (t != null && mounted) setState(() => time = t);
  }

  void submit() {
    if (place.text.trim().isEmpty) {
      setState(() => error = 'Isi lokasi pertemuan.');
      return;
    }
    final at = DateTime(date.year, date.month, date.day, time.hour, time.minute);
    Navigator.pop(context, Cod(place.text.trim(), at, note.text.trim()));
  }

  Widget label(String text) =>
      Padding(padding: const EdgeInsets.only(top: 12, bottom: 6), child: Text(text, style: bold(12)));

  @override
  Widget build(BuildContext context) => Padding(
        padding: EdgeInsets.fromLTRB(16, 16, 16, MediaQuery.viewInsetsOf(context).bottom + 16),
        child: SingleChildScrollView(
          child: Column(crossAxisAlignment: CrossAxisAlignment.stretch, children: [
            Text('Atur Lokasi dan Waktu COD', style: bold(17)),
            const SizedBox(height: 12),
            InkWell(
              onTap: openMap,
              child: ClipRRect(
                  borderRadius: BorderRadius.circular(12),
                  child: Image.asset('assets/images/peta.png', width: double.infinity, fit: BoxFit.fitWidth)),
            ),
            const SizedBox(height: 10),
            Wrap(spacing: 6, runSpacing: 6, children: [
              for (final p in campusPlaces)
                Pill(p,
                    background: faint,
                    selected: place.text == p,
                    onTap: () => setState(() {
                          place.text = p;
                          error = null;
                        })),
            ]),
            Align(
              alignment: Alignment.centerLeft,
              child: TextButton(
                  style: TextButton.styleFrom(padding: EdgeInsets.zero),
                  onPressed: openMap,
                  child: const Text('Buka di Google Maps ↗')),
            ),
            label('Lokasi pertemuan (pilih di bawah, cari, atau ketik lokasi lain di luar kampus)'),
            TextField(
                controller: place,
                onChanged: (_) => setState(() => error = null),
                decoration: InputDecoration(hintText: 'mis. Rektorat Universitas Andalas', errorText: error)),
            label('Tanggal'),
            PickerField(text: longDate(date), onTap: pickDate),
            label('Waktu (WIB)'),
            PickerField(text: '${two(time.hour)}.${two(time.minute)} WIB', onTap: pickTime),
            label('Catatan (opsional)'),
            TextField(controller: note, decoration: const InputDecoration(hintText: 'Misal: ketemu di dekat lobi utama')),
            const SizedBox(height: 20),
            Row(children: [
              Expanded(child: OutlinedButton(onPressed: () => Navigator.pop(context), child: const Text('Batal'))),
              const SizedBox(width: 8),
              Expanded(child: FilledButton(onPressed: submit, child: const Text('Kirim'))),
            ]),
          ]),
        ),
      );
}
