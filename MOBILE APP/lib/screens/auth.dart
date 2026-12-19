import 'dart:typed_data';
import 'package:flutter/material.dart';
import 'package:image_picker/image_picker.dart';
import 'package:provider/provider.dart';
import '../api.dart';
import '../data.dart';
import '../state.dart';
import '../unand_data.dart';
import '../widgets.dart';
import 'browse.dart';

Future<void> _enter(BuildContext context, User user, {required bool isNew, String? password, Uint8List? ktm}) async {
  final navigator = Navigator.of(context);
  try {
    await context.read<AppState>().signIn(user, isNew: isNew, password: password, ktm: ktm);
  } catch (e) {
    if (!context.mounted) return;
    return toast(context, e is ApiException ? e.message : 'Server tidak terjangkau. Coba lagi.');
  }
  navigator.pushAndRemoveUntil(MaterialPageRoute(builder: (_) => const HomeScreen()), (_) => false);
}

class LobbyScreen extends StatelessWidget {
  const LobbyScreen({super.key});

  Widget bubble(String text, {required bool mine}) => Align(
        alignment: mine ? Alignment.centerRight : Alignment.centerLeft,
        child: Container(
          padding: const EdgeInsets.symmetric(horizontal: 14, vertical: 9),
          decoration: BoxDecoration(color: mine ? green : Colors.white, borderRadius: BorderRadius.circular(22)),
          child: Text(text, style: TextStyle(fontSize: 12, color: mine ? Colors.white : ink)),
        ),
      );

  Widget feature(String icon, String title) => Expanded(
        child: Panel(color: const Color(0xFFEFF6EA), padding: 18, children: [
          Center(child: emoji(icon, 30)),
          const SizedBox(height: 8),
          Center(child: Text(title, style: bold(16, green), maxLines: 1, overflow: TextOverflow.ellipsis)),
        ]),
      );

  @override
  Widget build(BuildContext context) {
    void register() => push(context, const RegisterScreen());
    void login() => push(context, const LoginScreen());
    const small = Size(48, 34);
    return Jakarta(
      child: Scaffold(
        backgroundColor: const Color(0xFFF0FDF4),
        body: SafeArea(
          child: ListView(padding: const EdgeInsets.all(16), children: [
            Row(children: [
              Image.asset('assets/images/logo.png', height: 30),
              const SizedBox(width: 6),
              const Expanded(child: Text('Metro Store', style: TextStyle(fontSize: 15, fontWeight: FontWeight.w600, color: green))),
              OutlinedButton(onPressed: login, style: OutlinedButton.styleFrom(minimumSize: small), child: const Text('Masuk')),
              const SizedBox(width: 6),
              FilledButton(onPressed: register, style: FilledButton.styleFrom(minimumSize: small), child: const Text('Daftar')),
            ]),
            const SizedBox(height: 14),
            Panel(gradient: heroGradient, padding: 20, children: [
              const Tag('Marketplace Mahasiswa Universitas Andalas', color: Colors.white, bordered: true),
              const SizedBox(height: 18),
              const Text.rich(TextSpan(
                  style: TextStyle(fontSize: 28, height: 1.2, fontWeight: FontWeight.w600),
                  children: [
                    TextSpan(text: 'Temukan\nKebutuhanmu. '),
                    TextSpan(text: 'Jual\nyang Tak Terpakai.', style: TextStyle(color: green)),
                  ])),
              const SizedBox(height: 14),
              const Text('Metro Store adalah tempat mahasiswa Unand jual beli barang dan jasa, nego harga langsung di chat, lalu bertemu lewat COD di kampus. Tanpa pembayaran online.'),
              const SizedBox(height: 18),
              Wrap(spacing: 8, runSpacing: 8, children: [
                FilledButton(onPressed: register, child: const Text('Daftar Sekarang')),
                OutlinedButton(onPressed: login, child: const Text('Masuk')),
              ]),
              const SizedBox(height: 18),
              bubble('Kalkulatornya Rp 280.000 ya, Kak?', mine: false),
              const SizedBox(height: 8),
              bubble('Deal! COD di Perpustakaan Pusat', mine: true),
              const SizedBox(height: 16),
              ClipRRect(
                  borderRadius: BorderRadius.circular(14),
                  child: Image.asset('assets/images/lobi.png', width: double.infinity, fit: BoxFit.fitWidth)),
            ]),
            Row(crossAxisAlignment: CrossAxisAlignment.start, children: [
              feature('belanja', 'Marketplace'),
              const SizedBox(width: 10),
              feature('cari', 'Need It'),
            ]),
          ]),
        ),
      ),
    );
  }
}

/// Bar tipis berisi tombol kembali (dibutuhkan saat dibuka di Chrome).
AppBar _backBar() => AppBar(
    backgroundColor: pale, surfaceTintColor: Colors.transparent, scrolledUnderElevation: 0, toolbarHeight: 40);

class _Field extends StatelessWidget {
  const _Field(this.label, this.controller, {this.hint, this.keyboard, this.obscure = false});
  final String label;
  final TextEditingController controller;
  final String? hint;
  final TextInputType? keyboard;
  final bool obscure;
  @override
  Widget build(BuildContext context) => Padding(
        padding: const EdgeInsets.only(bottom: 12),
        child: Column(crossAxisAlignment: CrossAxisAlignment.start, children: [
          Text(label, style: bold(12)),
          const SizedBox(height: 6),
          TextField(
              controller: controller,
              keyboardType: keyboard,
              obscureText: obscure,
              autocorrect: !obscure,
              enableSuggestions: !obscure,
              decoration: InputDecoration(hintText: hint)),
        ]),
      );
}

/// Tombol akun simulasi (tidak terhubung ke Google/Microsoft).
List<Widget> _providers(BuildContext context) => [
      for (final p in ['Google', 'Microsoft'])
        Padding(
          padding: const EdgeInsets.only(bottom: 8),
          child: SizedBox(width: double.infinity, child: OutlinedButton(onPressed: () => toast(context, 'Akun $p terhubung (simulasi)'), child: Text('Lanjutkan dengan $p'))),
        ),
      Text('Login dan verifikasi hanya simulasi dan tidak terhubung ke sistem eksternal.', style: grey(11)),
      const SizedBox(height: 16),
    ];

bool _validEmail(String s) => s.trim().contains('@') && s.trim().contains('.');

const _minPassword = 8;

class LoginScreen extends StatefulWidget {
  const LoginScreen({super.key});
  @override
  State<LoginScreen> createState() => _LoginState();
}

class _LoginState extends State<LoginScreen> {
  final name = TextEditingController(), nim = TextEditingController(), email = TextEditingController(),
      password = TextEditingController();
  @override
  Widget build(BuildContext context) => Scaffold(
        appBar: _backBar(),
        body: ListView(padding: const EdgeInsets.all(16), children: [
          Text('Login', style: bold(22)),
          const SizedBox(height: 6),
          Text('Masuk ke akun Metro Store Anda untuk mulai jual beli di kampus.', style: grey(13)),
          const SizedBox(height: 16),
          ..._providers(context),
          // Dengan server, nama dan NIM diambil dari akun (GET /me), jadi cukup email dan password.
          if (!Api.enabled) ...[
            _Field('Nama lengkap', name, hint: 'Masukkan nama lengkap'),
            _Field('NIM', nim, hint: 'Masukkan NIM mahasiswa', keyboard: TextInputType.number),
          ],
          _Field('Email mahasiswa', email, hint: 'nama@student.unand.ac.id', keyboard: TextInputType.emailAddress),
          _Field('Password', password, hint: 'Masukkan password (minimal $_minPassword karakter)', keyboard: TextInputType.visiblePassword, obscure: true),
          FilledButton(
            onPressed: () {
              if (!_validEmail(email.text) || (!Api.enabled && (name.text.trim().isEmpty || nim.text.trim().isEmpty))) {
                return toast(context, Api.enabled ? 'Isi email mahasiswa yang valid.' : 'Lengkapi nama, NIM, dan email.');
              }
              if (password.text.length < _minPassword) return toast(context, 'Password minimal $_minPassword karakter.');
              _enter(context, User(name: name.text.trim(), nim: nim.text.trim(), email: email.text.trim()), isNew: false, password: password.text);
            },
            child: const Text('Login'),
          ),
        ]),
      );
}

class RegisterScreen extends StatefulWidget {
  const RegisterScreen({super.key});
  @override
  State<RegisterScreen> createState() => _RegisterState();
}

class _RegisterState extends State<RegisterScreen> {
  final name = TextEditingController(), nim = TextEditingController(), email = TextEditingController(),
      password = TextEditingController(), search = TextEditingController(), other = TextEditingController(), experience = TextEditingController(),
      note = TextEditingController();
  int step = 0;
  String? ktm, faculty, program;
  Uint8List? ktmBytes;
  bool useOther = false, none = false, agree1 = false, agree2 = false;
  final chosen = <String>{};
  final experiences = <String>[];

  Future<void> pickKtm() async {
    final file = await ImagePicker().pickImage(source: ImageSource.gallery);
    if (file == null) return;
    final size = await file.length();
    if (!mounted) return;
    if (size > 5 * 1024 * 1024) return toast(context, 'Ukuran maksimal 5 MB.');
    final bytes = await file.readAsBytes();
    if (!mounted) return;
    setState(() {
      ktm = file.name;
      ktmBytes = bytes;
    });
  }

  List<String> get orgs => none ? [] : [...chosen, if (useOther && other.text.trim().isNotEmpty) other.text.trim()];

  void next() {
    if (step == 0 && (name.text.trim().isEmpty || nim.text.trim().isEmpty || !_validEmail(email.text) || ktm == null || password.text.isEmpty)) {
      return toast(context, 'Lengkapi identitas, foto KTM, dan password.');
    }
    if (step == 0 && password.text.length < _minPassword) return toast(context, 'Password minimal $_minPassword karakter.');
    if (step == 1 && program == null) return toast(context, 'Pilih fakultas dan program studi.');
    if (step == 2 && !none && orgs.isEmpty) return toast(context, 'Pilih organisasi atau "Tidak mengikuti".');
    setState(() => step++);
  }

  void submit() => _enter(
      context,
      User(name: name.text.trim(), nim: nim.text.trim(), email: email.text.trim(), faculty: faculty!, program: program!,
          organizations: orgs, experiences: experiences, note: note.text.trim(), termsAcceptedAt: DateTime.now()),
      isNew: true,
      password: password.text,
      ktm: ktmBytes);

  Widget check(String text, bool value, ValueChanged<bool> onChanged, {String? sub, bool strong = false}) => CheckboxListTile(
        dense: true,
        visualDensity: VisualDensity.compact,
        contentPadding: EdgeInsets.zero,
        controlAffinity: ListTileControlAffinity.leading,
        title: Text(text, style: strong ? bold(12) : const TextStyle(fontSize: 12)),
        subtitle: sub == null ? null : Text(sub, style: grey(11)),
        value: value,
        onChanged: (v) => setState(() => onChanged(v!)),
      );

  List<Widget> identity() => [
        ..._providers(context),
        _Field('Nama lengkap', name),
        _Field('NIM', nim, keyboard: TextInputType.number),
        _Field('Email mahasiswa', email, hint: 'nama@student.unand.ac.id', keyboard: TextInputType.emailAddress),
        Text('Unggah atau foto KTM (JPG/PNG, maks. 5 MB)', style: bold(12)),
        const SizedBox(height: 6),
        FileField(name: ktm, onTap: pickKtm),
        const SizedBox(height: 12),
        _Field('Password', password, hint: 'Masukkan password (minimal $_minPassword karakter)', keyboard: TextInputType.visiblePassword, obscure: true),
      ];

  List<Widget> study() {
    final q = search.text.toLowerCase();
    final programs = (Reference.facultyPrograms[faculty] ?? const <String>[]).where((p) => p == program || p.toLowerCase().contains(q)).toList();
    return [
      Text('Fakultas', style: bold(13)),
      DropdownButtonFormField<String>(
        isExpanded: true,
        initialValue: faculty,
        items: [for (final f in Reference.facultyPrograms.keys) DropdownMenuItem(value: f, child: Text(f, overflow: TextOverflow.ellipsis))],
        onChanged: (v) => setState(() {
          faculty = v;
          program = null;
          search.clear();
        }),
      ),
      const SizedBox(height: 12),
      Text('Cari program studi', style: bold(13)),
      TextField(controller: search, onChanged: (_) => setState(() {}), decoration: const InputDecoration(hintText: 'Ketik nama program studi...')),
      const SizedBox(height: 12),
      Text('Program studi (Sarjana)', style: bold(13)),
      DropdownButtonFormField<String>(
        key: ValueKey('$faculty$q'),
        isExpanded: true,
        initialValue: program,
        items: [for (final p in programs) DropdownMenuItem(value: p, child: Text(p))],
        onChanged: (v) => setState(() => program = v),
      ),
      const SizedBox(height: 8),
      Text('Pilihan mengacu pada Program Sarjana (S1) Universitas Andalas.', style: grey(11)),
    ];
  }

  List<Widget> organization() => [
        Text('UKM dan organisasi mahasiswa Universitas Andalas', style: bold(13)),
        Text('Boleh memilih lebih dari satu, atau tidak mengikuti sama sekali.', style: grey(11)),
        Container(
          height: 280,
          margin: const EdgeInsets.symmetric(vertical: 8),
          decoration: BoxDecoration(color: Colors.white, border: Border.all(color: line), borderRadius: BorderRadius.circular(10)),
          child: Material(
            type: MaterialType.transparency,
            child: ListView(padding: const EdgeInsets.symmetric(horizontal: 8), children: [
              for (final o in Reference.orgs)
                check(o, chosen.contains(o), (v) {
                  v ? chosen.add(o) : chosen.remove(o);
                  if (v) none = false;
                }, sub: Reference.orgInfo[o], strong: true),
            ]),
          ),
        ),
        check('Lainnya', useOther, (v) {
          useOther = v;
          if (v) none = false;
        }, strong: true),
        if (useOther) TextField(controller: other, decoration: const InputDecoration(hintText: 'Nama UKM atau organisasi')),
        check('Tidak mengikuti UKM atau organisasi', none, (v) {
          none = v;
          if (v) {
            chosen.clear();
            useOther = false;
          }
        }, strong: true),
        const SizedBox(height: 8),
        Text('Pengalaman dan Aktivitas (opsional)', style: bold(13)),
        Text('Kepanitiaan, organisasi, sukarelawan, pekerjaan, proyek, keahlian khusus, atau kegiatan lainnya.', style: grey(11)),
        const SizedBox(height: 8),
        Row(children: [
          Expanded(child: TextField(controller: experience, decoration: const InputDecoration(hintText: 'Contoh: Panitia LKMM'))),
          const SizedBox(width: 8),
          OutlinedButton(
              onPressed: () => setState(() {
                    if (experience.text.trim().isNotEmpty) experiences.add(experience.text.trim());
                    experience.clear();
                  }),
              child: const Text('Tambah Pengalaman')),
        ]),
        Wrap(spacing: 8, children: [for (final e in experiences) InputChip(label: Text(e), onDeleted: () => setState(() => experiences.remove(e)))]),
      ];

  List<Widget> confirm() => [
        Panel(children: [
          Text(name.text, style: bold(14)),
          Text('NIM ${nim.text}\n${email.text}\n$faculty · $program\nOrganisasi: ${orgs.isEmpty ? 'Tidak mengikuti UKM atau organisasi' : orgs.join(', ')}\nPengalaman: ${experiences.isEmpty ? '-' : experiences.join(', ')}', style: grey(11)),
        ]),
        Text('Catatan kecil (opsional)', style: bold(13)),
        TextField(controller: note, maxLines: 3, decoration: const InputDecoration(hintText: 'Tambahkan catatan jika diperlukan...')),
        const SizedBox(height: 16),
        Text('SYARAT DAN KETENTUAN PENGGUNAAN METRO STORE', style: bold(12)),
        const SizedBox(height: 6),
        Text('Dengan menggunakan Metro Store, Anda dianggap memahami dan menyetujui seluruh ketentuan penggunaan platform berikut.', style: grey(11)),
        const SizedBox(height: 8),
        Container(
          height: 180,
          padding: const EdgeInsets.all(12),
          decoration: BoxDecoration(color: Colors.white, border: Border.all(color: line), borderRadius: BorderRadius.circular(10)),
          child: const SingleChildScrollView(child: Text(termsText)),
        ),
        const SizedBox(height: 8),
        const Text('Versi 1.0 · Diperbarui 1 Desember 2026', style: TextStyle(fontSize: 12)),
        TextButton(
            onPressed: () => showDialog(
                context: context,
                builder: (c) => AlertDialog(
                    title: const Text('Syarat dan Ketentuan'),
                    content: const SingleChildScrollView(child: Text(termsText)),
                    actions: [TextButton(onPressed: () => Navigator.pop(c), child: const Text('Tutup'))])),
            child: const Text('Baca Selengkapnya')),
        check('Saya telah membaca, memahami, dan menyetujui seluruh Syarat dan Ketentuan penggunaan Metro Store.', agree1, (v) => agree1 = v),
        check('Saya bersedia mengikuti aturan dan menjaga etika selama menggunakan platform Metro Store.', agree2, (v) => agree2 = v),
      ];

  Widget back() => OutlinedButton(onPressed: () => setState(() => step--), child: const Text('Kembali'));

  @override
  Widget build(BuildContext context) {
    const titles = ['Identitas', 'Fakultas', 'Organisasi', 'Konfirmasi'];
    return Scaffold(
      appBar: _backBar(),
      body: ListView(key: ValueKey(step), padding: const EdgeInsets.all(16), children: [
        Text('Buat Akun Mahasiswa', style: bold(22)),
        const SizedBox(height: 6),
        Text('Cukup 4 langkah singkat untuk mulai jual beli di Metro Store.', style: grey(13)),
        const SizedBox(height: 12),
        Row(children: [
          for (var i = 0; i < 4; i++) Expanded(child: Container(height: 4, margin: const EdgeInsets.only(right: 6), color: i <= step ? green : line)),
        ]),
        const SizedBox(height: 6),
        Text.rich(TextSpan(style: grey(12), children: [
          TextSpan(text: 'Tahap ${step + 1} dari 4 '),
          TextSpan(text: titles[step], style: bold(12, ink)),
        ])),
        const SizedBox(height: 16),
        ...[identity, study, organization, confirm][step](),
        const SizedBox(height: 16),
        Row(children: [
          if (step == 1 || step == 2) ...[Expanded(child: back()), const SizedBox(width: 8)],
          if (step == 3) ...[
            back(),
            const SizedBox(width: 8),
            OutlinedButton(onPressed: () => setState(() => step = 0), child: const Text('Edit')),
            const SizedBox(width: 8),
          ],
          Expanded(
            child: step < 3
                ? FilledButton(onPressed: next, child: const Text('Lanjutkan'))
                : FilledButton(onPressed: agree1 && agree2 ? submit : null, child: const Text('Daftar Sekarang')),
          ),
        ]),
      ]),
    );
  }
}
