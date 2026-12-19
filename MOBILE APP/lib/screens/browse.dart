import 'package:flutter/material.dart';
import 'package:provider/provider.dart';
import '../api.dart';
import '../data.dart';
import '../rules.dart';
import '../state.dart';
import '../widgets.dart';
import 'chat.dart';
import 'post.dart';

Widget _cardShell({required VoidCallback onTap, required Widget child}) => Material(
      color: Colors.white,
      clipBehavior: Clip.antiAlias,
      shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(12), side: const BorderSide(color: line)),
      child: InkWell(onTap: onTap, child: child),
    );

/// Keterangan saat data dari server belum ada di layar: sedang dimuat, atau gagal dimuat (dengan tombol
/// "Coba lagi"). Tanpa server, atau bila daftar sudah terisi, tidak menampilkan apa-apa.
class LoadNotice extends StatelessWidget {
  const LoadNotice({super.key, required this.empty});

  /// true bila daftar yang ditampilkan masih kosong.
  final bool empty;

  /// true bila daftar kosong karena data dari server belum ada (sedang dimuat atau gagal dimuat).
  static bool waiting(AppState app, bool empty) => Api.enabled && empty && (app.loading || app.loadError != null);

  @override
  Widget build(BuildContext context) {
    final app = context.watch<AppState>();
    if (!waiting(app, empty)) return const SizedBox.shrink();
    if (app.loading) {
      return const Padding(
        padding: EdgeInsets.symmetric(vertical: 16),
        child: Row(mainAxisAlignment: MainAxisAlignment.center, children: [
          SizedBox(width: 18, height: 18, child: CircularProgressIndicator(strokeWidth: 2)),
          SizedBox(width: 10),
          Text('Memuat data dari server...'),
        ]),
      );
    }
    return Panel(color: const Color(0xFFFEE2E2), border: const Color(0xFFFECACA), children: [
      Text(app.loadError ?? 'Data belum bisa dimuat.', style: bold(13, danger)),
      const SizedBox(height: 8),
      OutlinedButton(onPressed: () => app.refresh(), child: const Text('Coba lagi')),
    ]);
  }
}

class ListingCard extends StatelessWidget {
  const ListingCard(this.item, {super.key, this.own = false});
  final Listing item;

  /// Tampilan "Iklan MARKET saya" di halaman Akun.
  final bool own;

  @override
  Widget build(BuildContext context) {
    final app = context.watch<AppState>();
    final saved = app.saved.contains(item.id);
    return _cardShell(
      onTap: () => push(context, ListingDetail(item)),
      child: Column(crossAxisAlignment: CrossAxisAlignment.stretch, children: [
        Stack(children: [
          Photo(asset: item.image, bytes: item.photo, url: item.photoUrl),
          if (!own)
            Positioned(
              top: 6,
              right: 6,
              child: Material(
                color: Colors.white,
                shape: const CircleBorder(),
                child: InkWell(
                  customBorder: const CircleBorder(),
                  onTap: () => app.toggleSaved(item.id),
                  child: SizedBox(
                    width: 28,
                    height: 28,
                    child: Icon(saved ? Icons.favorite : Icons.favorite_border, size: 15, color: saved ? danger : ink),
                  ),
                ),
              ),
            ),
        ]),
        Expanded(
          child: Padding(
            padding: const EdgeInsets.all(10),
            child: Column(crossAxisAlignment: CrossAxisAlignment.start, children: [
              Text(item.title, style: bold(12)),
              const SizedBox(height: 3),
              Text(rupiah(item.price), style: bold(12, green)),
              const SizedBox(height: 6),
              Wrap(spacing: 4, runSpacing: 4, children: [
                if (item.sold) const Tag('TERJUAL', color: Color(0xFFFEE2E2), textColor: danger),
                if (own && !item.sold) const Tag('Aktif'),
                if (own) Tag(item.category, color: mist, textColor: muted),
                if (!own) Tag(item.category),
                if (!own) Tag(item.isService ? 'Jasa' : item.condition ?? 'Barang', color: mist, textColor: muted),
              ]),
              const Spacer(),
              if (!own)
                Padding(
                  padding: const EdgeInsets.only(top: 8),
                  child: Text('${item.seller} · ${item.major}', style: grey(10)),
                ),
            ]),
          ),
        ),
      ]),
    );
  }
}

Widget _deadline(NeedRequest need) => Text.rich(TextSpan(children: [
      TextSpan(text: 'Tenggat ${dateText(need.deadline)}', style: bold(11)),
      TextSpan(text: ' · ${need.offerCount} penawaran', style: grey(11)),
    ]));

class NeedCard extends StatelessWidget {
  const NeedCard(this.need, {super.key});
  final NeedRequest need;
  @override
  Widget build(BuildContext context) => _cardShell(
        onTap: () => push(context, NeedDetail(need)),
        child: Column(crossAxisAlignment: CrossAxisAlignment.stretch, children: [
          Photo(asset: need.image, bytes: need.photo, url: need.photoUrl),
          Expanded(
            child: Padding(
              padding: const EdgeInsets.all(10),
              child: Column(crossAxisAlignment: CrossAxisAlignment.start, children: [
                Wrap(spacing: 4, runSpacing: 4, children: [
                  Tag(need.fulfilled ? 'Terpenuhi' : 'DICARI'),
                  Tag(need.isService ? 'Jasa' : 'Barang', color: mist, textColor: muted),
                  if (need.urgent) const Tag('Mendesak', color: Color(0xFFFEE2E2), textColor: danger),
                ]),
                const SizedBox(height: 6),
                Text(need.title, style: bold(12)),
                const SizedBox(height: 3),
                Text('oleh ${need.requester} · ${need.major}', style: grey(10)),
                const SizedBox(height: 3),
                Text(need.description, maxLines: 3, overflow: TextOverflow.ellipsis, style: grey(11)),
                const Spacer(),
                const SizedBox(height: 8),
                Text('Anggaran maks. ${rupiah(need.budget)}', style: bold(11, green)),
                const SizedBox(height: 3),
                _deadline(need),
              ]),
            ),
          ),
        ]),
      );
}

/// Kartu kebutuhan selebar layar (halaman Akun).
class NeedRow extends StatelessWidget {
  const NeedRow(this.need, {super.key});
  final NeedRequest need;
  @override
  Widget build(BuildContext context) => Panel(padding: 12, onTap: () => push(context, NeedDetail(need)), children: [
        Row(children: [
          Tag(need.fulfilled ? 'Terpenuhi' : 'DICARI'),
          if (need.urgent) ...[
            const SizedBox(width: 6),
            const Tag('Mendesak', color: Color(0xFFFEE2E2), textColor: danger),
          ],
          const Spacer(),
          Tag(need.isService ? 'Jasa' : 'Barang', color: mist, textColor: muted),
        ]),
        const SizedBox(height: 6),
        Text(need.title, style: bold(14)),
        Text(need.description, style: grey(11)),
        const SizedBox(height: 6),
        Text('Anggaran maks. ${rupiah(need.budget)}', style: bold(12, green)),
        _deadline(need),
      ]);
}

class HomeScreen extends StatefulWidget {
  const HomeScreen({super.key});
  @override
  State<HomeScreen> createState() => _HomeState();
}

class _HomeState extends State<HomeScreen> {
  final search = TextEditingController();

  /// Kartu menu setengah lebar: hanya ikon dan judul.
  Widget feature(IconData icon, String title, VoidCallback onTap) => Expanded(
        child: Panel(onTap: onTap, children: [
          Center(child: Icon(icon, size: 26, color: green)),
          const SizedBox(height: 8),
          Center(child: Text(title, style: bold(16, green))),
        ]),
      );

  @override
  Widget build(BuildContext context) {
    final app = context.watch<AppState>();
    void market() => push(context, MarketScreen(query: search.text));
    var picks = app.listings.where((l) => const {'l4', 'l5', 'l6', 'l7'}.contains(l.id)).toList();
    if (picks.isEmpty) picks = app.listings.where((l) => !l.mine).take(4).toList();
    return Shell(tab: NavTab.beranda, children: [
      Panel(color: faint, children: [
        const Tag('Marketplace Mahasiswa Universitas Andalas', color: Colors.white, textColor: muted, bordered: true),
        const SizedBox(height: 14),
        Text('Temukan Kebutuhanmu.', style: bold(21)),
        Text('Jual yang Tak Terpakai.', style: bold(21, green)),
        const SizedBox(height: 10),
        Text('Metro Store adalah tempat mahasiswa membeli dan menjual barang serta jasa, ikut mengajukan kebutuhan, dan menerima penawaran terbaik dari sesama mahasiswa.', style: grey(13)),
        const SizedBox(height: 14),
        SearchBox(controller: search, hint: 'Cari barang, jasa, atau permintaan...', onSearch: market),
        const SizedBox(height: 12),
        Row(children: [
          Expanded(
            child: FilledButton(
                onPressed: () => push(context, const MarketScreen()),
                child: const FittedBox(fit: BoxFit.scaleDown, child: Text('Jelajahi Marketplace'))),
          ),
          const SizedBox(width: 8),
          Expanded(
            child: OutlinedButton(
                onPressed: () => showPostPicker(context),
                child: const FittedBox(fit: BoxFit.scaleDown, child: Text('Pasang Iklan'))),
          ),
        ]),
      ]),
      Row(crossAxisAlignment: CrossAxisAlignment.start, children: [
        feature(Icons.shopping_bag_outlined, 'Marketplace', () => push(context, const MarketScreen())),
        const SizedBox(width: 10),
        feature(Icons.search, 'Need It', () => push(context, const NeedScreen())),
      ]),
      Text('Rekomendasi untuk Kamu', style: bold(17)),
      const SizedBox(height: 12),
      LoadNotice(empty: picks.isEmpty),
      TwoColumns([for (final l in picks) ListingCard(l)]),
    ]);
  }
}

Widget typeFilter(String selected, ValueChanged<String> onSelected) => Wrap(spacing: 8, children: [
      for (final t in ['Semua', 'Barang', 'Jasa']) Pill(t, selected: selected == t, onTap: () => onSelected(t)),
    ]);

bool _match(String type, bool isService) => type == 'Semua' || (type == 'Jasa') == isService;

class MarketScreen extends StatefulWidget {
  const MarketScreen({super.key, this.query = ''});
  final String query;
  @override
  State<MarketScreen> createState() => _MarketState();
}

class _MarketState extends State<MarketScreen> {
  late final search = TextEditingController(text: widget.query);
  final min = TextEditingController(), max = TextEditingController();
  String type = 'Semua', condition = 'Semua kondisi', sort = 'Terbaru';

  Widget drop(String value, List<String> items, ValueChanged<String> onChanged) => Expanded(
        child: DropdownButtonFormField<String>(
          isExpanded: true,
          initialValue: value,
          icon: const Icon(Icons.keyboard_arrow_down, size: 18),
          items: [for (final i in items) DropdownMenuItem(value: i, child: Text(i, style: const TextStyle(fontSize: 12)))],
          onChanged: (v) => setState(() => onChanged(v!)),
        ),
      );

  Widget price(TextEditingController c, String hint) => Expanded(
        child: TextField(
            controller: c,
            keyboardType: TextInputType.number,
            onChanged: (_) => setState(() {}),
            decoration: InputDecoration(hintText: hint)),
      );

  @override
  Widget build(BuildContext context) {
    final app = context.watch<AppState>();
    final q = search.text.toLowerCase();
    final lo = parsePrice(min.text), hi = parsePrice(max.text);
    final items = app.listings
        .where((l) =>
            _match(type, l.isService) &&
            (condition == 'Semua kondisi' || l.condition == condition) &&
            (lo == null || l.price >= lo) &&
            (hi == null || l.price <= hi) &&
            '${l.title} ${l.seller}'.toLowerCase().contains(q))
        .toList();
    if (sort != 'Terbaru') items.sort((a, b) => sort == 'Termurah' ? a.price - b.price : b.price - a.price);
    return Shell(tab: NavTab.market, children: [
      Text('Marketplace', style: bold(20)),
      Text('Cari, beli, dan jual barang atau jasa dengan aman di lingkungan kampus.', style: grey(12)),
      const SizedBox(height: 12),
      SearchBox(
          controller: search,
          hint: 'Cari barang, jasa, atau penjual...',
          onChanged: (_) => setState(() {}),
          onSearch: () => FocusScope.of(context).unfocus()),
      const SizedBox(height: 10),
      typeFilter(type, (v) => setState(() => type = v)),
      const SizedBox(height: 10),
      Row(children: [price(min, 'Min Rp'), const SizedBox(width: 8), price(max, 'Maks Rp')]),
      const SizedBox(height: 8),
      Row(children: [
        drop(condition, ['Semua kondisi', ...conditions], (v) => condition = v),
        const SizedBox(width: 8),
        drop(sort, ['Terbaru', 'Termurah', 'Termahal'], (v) => sort = v),
      ]),
      const SizedBox(height: 14),
      LoadNotice(empty: app.listings.isEmpty),
      if (items.isEmpty && !LoadNotice.waiting(app, app.listings.isEmpty)) const Text('Tidak ada hasil.'),
      TwoColumns([for (final l in items) ListingCard(l)]),
    ]);
  }
}

class NeedScreen extends StatefulWidget {
  const NeedScreen({super.key});
  @override
  State<NeedScreen> createState() => _NeedState();
}

class _NeedState extends State<NeedScreen> {
  final search = TextEditingController();
  String type = 'Semua';
  @override
  Widget build(BuildContext context) {
    final app = context.watch<AppState>();
    final items = app.needs
        .where((n) => _match(type, n.isService) && n.title.toLowerCase().contains(search.text.toLowerCase()))
        .toList();
    return Shell(tab: NavTab.need, children: [
      Panel(color: faint, children: [
        Text('Fitur Need It', style: grey(11)),
        const SizedBox(height: 8),
        Text('Need It. Biar Penjual\nyang Datang Padamu.', style: bold(20)),
        const SizedBox(height: 8),
        Text('Jelaskan kebutuhanmu dan tentukan anggaran sebagai acuan. Penjual mengirim penawaran dan kamu bisa menegosiasikannya.', style: grey(12)),
        const SizedBox(height: 14),
        SizedBox(
          width: double.infinity,
          child: FilledButton(
              onPressed: () => push(context, const PostForm(isNeed: true)), child: const Text('+ Buat Permintaan')),
        ),
      ]),
      SearchBox(
          controller: search,
          hint: 'Cari permintaan...',
          onChanged: (_) => setState(() {}),
          onSearch: () => FocusScope.of(context).unfocus()),
      const SizedBox(height: 10),
      typeFilter(type, (v) => setState(() => type = v)),
      const SizedBox(height: 14),
      LoadNotice(empty: app.needs.isEmpty),
      if (items.isEmpty && !LoadNotice.waiting(app, app.needs.isEmpty)) const Text('Tidak ada hasil.'),
      TwoColumns([for (final n in items) NeedCard(n)]),
    ]);
  }
}

Widget _breadcrumb(String path, String current) => Text.rich(TextSpan(children: [
      TextSpan(text: '$path › ', style: grey(12)),
      TextSpan(text: current, style: const TextStyle(fontSize: 12)),
    ]));

class ListingDetail extends StatelessWidget {
  const ListingDetail(this.item, {super.key});
  final Listing item;
  @override
  Widget build(BuildContext context) {
    final app = context.watch<AppState>();
    final saved = app.saved.contains(item.id);
    void chat([bool offer = false]) => push(context, ChatScreen(app.openListing(item), offerNow: offer));
    final save = OutlinedButton.icon(
      onPressed: () => app.toggleSaved(item.id),
      icon: Icon(saved ? Icons.favorite : Icons.favorite_border, size: 16, color: saved ? danger : ink),
      label: const Text('Simpan'),
    );
    return Shell(tab: NavTab.market, children: [
      _breadcrumb('Marketplace › ${item.category}', item.title),
      const SizedBox(height: 10),
      ClipRRect(
          borderRadius: BorderRadius.circular(12),
          child: Photo(asset: item.image, bytes: item.photo, url: item.photoUrl, ratio: 1.58)),
      const SizedBox(height: 14),
      Text(item.title, style: bold(20)),
      const SizedBox(height: 6),
      Wrap(spacing: 6, children: [
        Tag(item.category),
        Tag(item.isService ? 'Jasa' : item.condition ?? 'Barang', color: mist, textColor: muted),
        Tag(item.sold ? 'TERJUAL' : 'TERSEDIA'),
      ]),
      const SizedBox(height: 8),
      Row(children: [
        Text(rupiah(item.price), style: bold(20, green)),
        const SizedBox(width: 8),
        const Tag('Bisa nego', color: Colors.white, textColor: muted, bordered: true),
      ]),
      const SizedBox(height: 12),
      Text('Deskripsi', style: bold(13)),
      const SizedBox(height: 4),
      Text(item.description, style: grey(13)),
      if (item.serviceTerms != null) Text('Ketentuan: ${item.serviceTerms}', style: grey(13)),
      Text('Diposting ${shortDate(item.posted)}', style: grey(11)),
      const SizedBox(height: 14),
      Panel(children: [
        Text(item.seller, style: bold(14)),
        Text('${item.major} · Terverifikasi (simulasi)', style: grey(11)),
        const SizedBox(height: 12),
        if (item.mine)
          save
        else
          Row(children: [
            Expanded(
              child: FilledButton(onPressed: chat, child: const FittedBox(fit: BoxFit.scaleDown, child: Text('Chat Penjual'))),
            ),
            const SizedBox(width: 8),
            FilledButton(onPressed: item.sold ? null : () => chat(true), child: const Text('Tawar')),
            const SizedBox(width: 8),
            save,
          ]),
      ]),
    ]);
  }
}

class NeedDetail extends StatelessWidget {
  const NeedDetail(this.need, {super.key});
  final NeedRequest need;
  @override
  Widget build(BuildContext context) {
    final app = context.watch<AppState>();
    void chat([bool offer = false]) => push(context, ChatScreen(app.openNeed(need), offerNow: offer));
    return Shell(tab: NavTab.need, children: [
      _breadcrumb('Need It', need.title),
      const SizedBox(height: 10),
      ClipRRect(
          borderRadius: BorderRadius.circular(12),
          child: Photo(asset: need.image, bytes: need.photo, url: need.photoUrl, ratio: 1.58)),
      const SizedBox(height: 14),
      Wrap(spacing: 6, runSpacing: 4, children: [
        const Tag('DICARI'),
        Tag(need.category, color: mist, textColor: muted),
        Tag(need.fulfilled ? 'Terpenuhi' : 'Terbuka'),
        if (need.urgent) const Tag('Mendesak', color: Color(0xFFFEE2E2), textColor: danger),
      ]),
      const SizedBox(height: 8),
      Text(need.title, style: bold(20)),
      const SizedBox(height: 6),
      Text(need.description, style: grey(13)),
      if (need.serviceType != null) Text('Jenis jasa: ${need.serviceType}', style: grey(12)),
      if (need.duration != null) Text('Durasi: ${need.duration}', style: grey(12)),
      if (need.neededAt != null) Text('Dibutuhkan: ${dateText(need.neededAt!)}', style: grey(12)),
      const SizedBox(height: 12),
      Text.rich(TextSpan(children: [
        const TextSpan(text: 'Anggaran acuan ', style: TextStyle(fontSize: 14)),
        TextSpan(text: rupiah(need.budget), style: bold(14, green)),
      ])),
      Text('Sifatnya acuan. Penjual boleh menawar dengan harga berapa pun.', style: grey(12)),
      const SizedBox(height: 12),
      Text.rich(TextSpan(style: grey(12), children: [
        const TextSpan(text: 'Tenggat: '),
        TextSpan(text: dateText(need.deadline), style: bold(12, ink)),
      ])),
      Text.rich(TextSpan(style: grey(12), children: [
        const TextSpan(text: 'Pemohon: '),
        TextSpan(text: need.requester, style: bold(12, ink)),
        TextSpan(text: ' · ${need.major}'),
      ])),
      const SizedBox(height: 16),
      if (!need.mine)
        Row(children: [
          Expanded(
            child: FilledButton(
                onPressed: () => chat(), child: const FittedBox(fit: BoxFit.scaleDown, child: Text('Hubungi Pemohon'))),
          ),
          const SizedBox(width: 8),
          Expanded(
            child: FilledButton(
                onPressed: need.fulfilled ? null : () => chat(true),
                child: const FittedBox(fit: BoxFit.scaleDown, child: Text('Beri Penawaran'))),
          ),
        ]),
    ]);
  }
}
