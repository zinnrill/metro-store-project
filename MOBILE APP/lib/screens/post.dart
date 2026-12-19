import 'dart:typed_data';
import 'package:flutter/material.dart';
import 'package:image_picker/image_picker.dart';
import 'package:provider/provider.dart';
import '../api.dart';
import '../data.dart';
import '../rules.dart';
import '../state.dart';
import '../widgets.dart';

void showPostPicker(BuildContext context) => showModalBottomSheet(
      context: context,
      isScrollControlled: true,
      backgroundColor: Colors.white,
      builder: (sheet) {
        Widget option(String icon, String title, String sub, bool isNeed) =>
            Panel(color: const Color(0xFFE8F6EE), padding: 18, onTap: () {
              Navigator.pop(sheet);
              push(context, PostForm(isNeed: isNeed));
            }, children: [
              emojiTitle(icon, title, const Color(0xFF0B4D2A)),
              const SizedBox(height: 4),
              Text(sub),
            ]);
        return Jakarta(
          child: SafeArea(
            child: SingleChildScrollView(
              padding: const EdgeInsets.all(16),
              child: Column(mainAxisSize: MainAxisSize.min, crossAxisAlignment: CrossAxisAlignment.stretch, children: [
                Text('Pasang Iklan', style: bold(22)),
                const SizedBox(height: 4),
                Text('Pilih jenis iklan yang ingin kamu buat.', style: grey(14)),
                const SizedBox(height: 14),
                option('belanja', 'MARKET', 'Jual barang atau jasa', false),
                option('cari', 'NEED', 'Cari barang atau jasa', true),
                OutlinedButton(onPressed: () => Navigator.pop(sheet), child: const Text('Batal')),
              ]),
            ),
          ),
        );
      },
    );

class PostForm extends StatefulWidget {
  const PostForm({super.key, required this.isNeed});
  final bool isNeed;
  @override
  State<PostForm> createState() => _PostState();
}

class _PostState extends State<PostForm> {
  final title = TextEditingController(), price = TextEditingController(), description = TextEditingController(),
      terms = TextEditingController(), serviceType = TextEditingController(), duration = TextEditingController();
  bool isService = false;
  late String? category = widget.isNeed ? null : 'Elektronik';
  String? condition = conditions[1];
  DateTime? deadline, neededAt;
  Uint8List? photo;
  String? photoName;

  Widget labeled(String label, Widget child) => Padding(
        padding: const EdgeInsets.only(bottom: 12),
        child: Column(crossAxisAlignment: CrossAxisAlignment.stretch, children: [
          Text(label, style: bold(12)),
          const SizedBox(height: 6),
          child,
        ]),
      );

  Widget field(String label, TextEditingController c, String hint, {int lines = 1, bool number = false}) => labeled(
      label,
      TextField(
          controller: c,
          maxLines: lines,
          keyboardType: number ? TextInputType.number : null,
          decoration: InputDecoration(hintText: hint)));

  Widget dateField(String label, DateTime? value, ValueChanged<DateTime> onPicked) => labeled(
        label,
        PickerField(
          text: value == null ? 'mm/dd/yyyy' : '${two(value.month)}/${two(value.day)}/${value.year}',
          icon: Icons.calendar_today_outlined,
          onTap: () async {
            final today = DateUtils.dateOnly(DateTime.now());
            final d = await showDatePicker(
                context: context,
                initialDate: value ?? today,
                firstDate: today,
                lastDate: today.add(const Duration(days: 365)));
            if (d != null && mounted) setState(() => onPicked(d));
          },
        ),
      );

  Future<void> pickPhoto() async {
    final file = await ImagePicker().pickImage(source: ImageSource.gallery, maxWidth: 1200);
    if (file == null) return;
    final bytes = await file.readAsBytes();
    if (!mounted) return;
    setState(() {
      photo = bytes;
      photoName = file.name;
    });
  }

  void publish() {
    final value = parsePrice(price.text);
    final need = widget.isNeed;
    if (title.text.trim().isEmpty || category == null || value == null || description.text.trim().isEmpty) {
      return toast(context, 'Lengkapi judul, kategori, harga, dan deskripsi.');
    }
    if (!need && !isService && photo == null) return toast(context, 'Foto produk wajib diisi.');
    if (need && deadline == null) return toast(context, 'Tentukan tenggat waktu.');
    if (need && isService && (serviceType.text.trim().isEmpty || duration.text.trim().isEmpty || neededAt == null)) {
      return toast(context, 'Lengkapi jenis jasa, durasi, dan tanggal dibutuhkan.');
    }
    final app = context.read<AppState>();
    final user = app.user!;
    final id = DateTime.now().microsecondsSinceEpoch.toString();
    if (need) {
      app.addNeed(NeedRequest(
          id: id,
          title: title.text.trim(),
          budget: value,
          category: category!,
          isService: isService,
          requester: user.name,
          major: user.program,
          description: description.text.trim(),
          deadline: deadline!,
          neededAt: isService ? neededAt : null,
          serviceType: isService ? serviceType.text.trim() : null,
          duration: isService ? duration.text.trim() : null,
          photo: photo,
          mine: true));
    } else {
      app.addListing(Listing(
          id: id,
          title: title.text.trim(),
          price: value,
          category: category!,
          isService: isService,
          seller: user.name,
          major: user.program,
          description: description.text.trim(),
          condition: isService ? null : condition,
          serviceTerms: isService && terms.text.trim().isNotEmpty ? terms.text.trim() : null,
          photo: photo,
          mine: true));
    }
    toast(context, 'Iklan dipublikasikan.');
    Navigator.pop(context);
  }

  Widget segment(String text, bool service) {
    final selected = isService == service;
    return Expanded(
      child: OutlinedButton(
        style: OutlinedButton.styleFrom(
            backgroundColor: selected ? soft : Colors.white,
            side: BorderSide(color: selected ? green : line),
            minimumSize: const Size(48, 38)),
        onPressed: () => setState(() {
          isService = service;
          category = !widget.isNeed && !service ? 'Elektronik' : null;
        }),
        child: FittedBox(fit: BoxFit.scaleDown, child: Text(text)),
      ),
    );
  }

  @override
  Widget build(BuildContext context) {
    final need = widget.isNeed;
    final String titleHint, priceHint, descriptionHint;
    if (need) {
      titleHint = isService ? 'Contoh: Editor Video untuk Vlog Wisuda' : 'Contoh: Printer Bekas (Canon G2010)';
      priceHint = isService ? 'Contoh: 400000' : 'Contoh: 500000';
      descriptionHint = isService ? 'Jelaskan detail pekerjaan yang dibutuhkan...' : 'Jelaskan spesifikasi barang yang dicari...';
    } else {
      titleHint = isService ? 'Contoh: Jasa Desain Poster Kegiatan' : 'Contoh: Kalkulator Casio FX-991EX';
      priceHint = isService ? 'Contoh: 75000' : 'Contoh: 250000';
      descriptionHint = isService ? 'Jelaskan detail layanan yang ditawarkan...' : 'Jelaskan kondisi barang, kelengkapan, dan lokasi COD...';
    }
    return Scaffold(
      body: SafeArea(
        child: ListView(padding: const EdgeInsets.all(16), children: [
          Text('Form Iklan ${need ? 'NEED' : 'MARKET'}', style: bold(20)),
          const SizedBox(height: 12),
          Row(children: [
            segment(need ? 'Membutuhkan Barang' : 'Barang', false),
            const SizedBox(width: 8),
            segment(need ? 'Membutuhkan Jasa' : 'Jasa', true),
          ]),
          const SizedBox(height: 12),
          if (need && isService) field('Jenis jasa', serviceType, 'Contoh: Editing Video'),
          field(need ? 'Judul kebutuhan' : 'Judul', title, titleHint),
          labeled(
              'Kategori',
              DropdownButtonFormField<String>(
                key: ValueKey(isService),
                initialValue: category,
                icon: const Icon(Icons.keyboard_arrow_down, size: 18),
                hint: Text(isService ? 'Pilih kategori jasa' : 'Pilih kategori barang', style: grey(13)),
                items: [
                  for (final c in isService ? Reference.services : Reference.goods)
                    DropdownMenuItem(value: c, child: Text(c, style: const TextStyle(fontSize: 13))),
                ],
                onChanged: (v) => category = v,
              )),
          if (!need && !isService)
            labeled(
                'Kondisi',
                DropdownButtonFormField<String>(
                  initialValue: condition,
                  icon: const Icon(Icons.keyboard_arrow_down, size: 18),
                  items: [
                    for (final c in conditions)
                      DropdownMenuItem(value: c, child: Text(c, style: const TextStyle(fontSize: 13))),
                  ],
                  onChanged: (v) => condition = v,
                )),
          field(need ? 'Anggaran acuan / harga maksimum (Rp)' : 'Harga (Rp)', price, priceHint, number: true),
          if (!need && isService)
            field('Durasi atau ketentuan layanan', terms, 'Contoh: Pengerjaan 1–2 hari, maksimal 2x revisi'),
          if (need) dateField('Tenggat waktu', deadline, (d) => deadline = d),
          if (need && isService) field('Durasi pekerjaan', duration, 'Contoh: 3 hari'),
          if (need && isService) dateField('Tanggal atau waktu dibutuhkan', neededAt, (d) => neededAt = d),
          field(need ? (isService ? 'Deskripsi pekerjaan' : 'Deskripsi dan spesifikasi') : 'Deskripsi', description,
              descriptionHint,
              lines: 4),
          labeled(need ? 'Foto referensi (opsional)' : (isService ? 'Foto (opsional)' : 'Foto produk (wajib)'),
              FileField(name: photoName, onTap: pickPhoto)),
          const SizedBox(height: 24),
          Row(children: [
            OutlinedButton(onPressed: () => Navigator.pop(context), child: const Text('Batal')),
            const SizedBox(width: 8),
            Expanded(
              child: FilledButton(
                  onPressed: publish, child: Text(!need && !isService ? 'Publikasikan' : 'Publikasikan Iklan')),
            ),
          ]),
        ]),
      ),
    );
  }
}
