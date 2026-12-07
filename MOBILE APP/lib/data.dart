import 'dart:typed_data';

class Listing {
  Listing({required this.id, required this.title, required this.price, required this.category,
      required this.isService, required this.seller, required this.major, required this.description,
      this.condition, this.serviceTerms, this.image, this.imageUrl, this.photo, this.mine = false});
  final String id, title, category, seller, major, description;
  final int price;
  final bool isService, mine;
  final String? condition, serviceTerms, image, imageUrl;
  final Uint8List? photo;
  bool sold = false;
  DateTime posted = DateTime.now();
}

class NeedRequest {
  NeedRequest({required this.id, required this.title, required this.budget, required this.category,
      required this.isService, required this.requester, required this.major, required this.description,
      required this.deadline, this.serviceType, this.duration, this.neededAt, this.image, this.photo,
      this.mine = false});
  final String id, title, category, requester, major, description;
  final int budget;
  final bool isService, mine;
  final DateTime deadline;
  final DateTime? neededAt;
  final String? serviceType, duration, image;
  final Uint8List? photo;
  bool fulfilled = false;
  int offerCount = 0;
}

enum MsgType { text, system, offer, cod }

enum MsgStatus { pending, accepted, rejected, countered }

class Message {
  Message(this.type, {this.text = '', this.mine = false, this.price, this.cod,
      this.status = MsgStatus.pending}) : time = DateTime.now();
  final MsgType type;
  final String text;
  final bool mine;
  final int? price;
  final Cod? cod;
  final DateTime time;
  MsgStatus status;
}

class Cod {
  Cod(this.place, this.at, this.note);
  final String place, note;
  final DateTime at;
}

class Conversation {
  Conversation({required this.id, required this.title, required this.peer, required this.basePrice,
      required this.peerIsSeller, this.listing, this.need});
  final String id, title, peer;
  final int basePrice;
  final bool peerIsSeller;
  final Listing? listing;
  final NeedRequest? need;
  final List<Message> messages = [];
  int? agreedPrice;
  Cod? agreedCod;
  bool get closed => (listing?.sold ?? false) || (need?.fulfilled ?? false);
}

class Notice {
  Notice(this.title, this.body) : time = DateTime.now();
  final String title, body;
  final DateTime time;
  bool read = false;
}

class User {
  User({required this.name, required this.nim, required this.email, this.faculty = '-', this.program = '-',
      this.organizations = const [], this.experiences = const [], this.note = '', this.termsAcceptedAt});
  String name, note;
  final String nim, email, faculty, program;
  final List<String> organizations, experiences;
  final DateTime? termsAcceptedAt;

  Map<String, dynamic> toJson() => {
        'name': name,
        'nim': nim,
        'email': email,
        'faculty': faculty,
        'program': program,
        'organizations': organizations,
        'experiences': experiences,
        'note': note,
        'termsAcceptedAt': termsAcceptedAt?.toIso8601String(),
      };

  factory User.fromJson(Map<String, dynamic> j) => User(
        name: j['name'] as String,
        nim: j['nim'] as String,
        email: j['email'] as String,
        faculty: j['faculty'] as String,
        program: j['program'] as String,
        organizations: List<String>.from(j['organizations'] as List),
        experiences: List<String>.from(j['experiences'] as List),
        note: j['note'] as String,
        termsAcceptedAt: DateTime.tryParse(j['termsAcceptedAt'] as String? ?? ''),
      );
}

const campusPlaces = ['Rektorat Universitas Andalas', 'Perpustakaan Pusat', 'Fak. Teknologi Informasi',
  'Masjid Raya Kampus', 'Kantin Pusat', 'Fak. Ekonomi dan Bisnis', 'Gerbang Limau Manis'];

const goodsCategories = ['Elektronik', 'Buku', 'Laptop', 'Furnitur', 'Lainnya'];
const serviceCategories = ['Fotografi', 'Pengetikan', 'Desain', 'Editing Video', 'Lainnya'];
const conditions = ['Baru', 'Bekas · Baik', 'Bekas · Layak'];

List<Listing> seedListings() {
  final list = _sampleListings();
  for (final item in list) {
    item.posted = DateTime(2026, 11, 28);
  }
  return list;
}

List<Listing> _sampleListings() => [
  Listing(id: 'l1', title: 'Jasa Fotografi Kegiatan', price: 250000, category: 'Fotografi', isService: true, seller: 'Fikri M.', major: 'S1 Ilmu Komunikasi', description: 'Dokumentasi acara kampus, hasil 100+ foto edit.', image: 'fotografi'),
  Listing(id: 'l2', title: 'Jasa Pengetikan dan Layout Skripsi', price: 25000, category: 'Pengetikan', isService: true, seller: 'Nia S.', major: 'S1 Sastra Indonesia', description: 'Pengetikan rapi dan layout sesuai panduan.', image: 'pengetikan'),
  Listing(id: 'l3', title: 'Jasa Desain Poster Kegiatan', price: 75000, category: 'Desain', isService: true, seller: 'Rara L.', major: 'S1 Arsitektur', description: 'Desain poster acara, maksimal 2x revisi.', image: 'poster'),
  Listing(id: 'l4', title: 'Headset Gaming', price: 120000, category: 'Elektronik', isService: false, seller: 'Dimas A.', major: 'S1 Informatika', description: 'Suara jernih, mikrofon normal.', condition: 'Bekas · Baik', image: 'headset'),
  Listing(id: 'l5', title: 'Buku Kalkulus Edisi 9', price: 150000, category: 'Buku', isService: false, seller: 'Tika N.', major: 'S1 Matematika', description: 'Halaman lengkap, sedikit coretan.', condition: 'Bekas · Layak', image: 'buku'),
  Listing(id: 'l6', title: 'Kalkulator Casio FX-991EX', price: 310000, category: 'Elektronik', isService: false, seller: 'Bima P.', major: 'S1 Sistem Informasi', description: 'Kondisi mulus, tombol normal.', condition: 'Bekas · Baik', image: 'kalkulator'),
  Listing(id: 'l7', title: 'Laptop Asus Vivobook', price: 4500000, category: 'Laptop', isService: false, seller: 'Dimas A.', major: 'S1 Informatika', description: 'Lancar untuk kuliah, charger lengkap.', condition: 'Bekas · Baik', image: 'laptop'),
  Listing(id: 'l8', title: 'Kursi Belajar', price: 150000, category: 'Furnitur', isService: false, seller: 'Sari W.', major: 'S1 Akuntansi', description: 'Kursi putar, masih nyaman.', condition: 'Bekas · Baik', image: 'kursi'),
];

List<NeedRequest> seedNeeds() => [
  NeedRequest(id: 'n1', title: 'Printer Bekas (Canon G2010)', budget: 500000, category: 'Elektronik', isService: false, requester: 'Citra Lestari', major: 'S1 Manajemen', description: 'Mencari printer tinta bekas yang masih normal untuk cetak tugas.', deadline: DateTime(2026, 12, 15), image: 'printer'),
  NeedRequest(id: 'n2', title: 'Editor Video untuk Vlog Wisuda', budget: 400000, category: 'Editing Video', isService: true, requester: 'Rara Isabela', major: 'S1 Arsitektur', description: 'Butuh editor untuk vlog wisuda durasi 5 menit.', deadline: DateTime(2026, 12, 20), image: 'editor'),
  NeedRequest(id: 'n3', title: 'Laptop untuk Kuliah', budget: 5000000, category: 'Laptop', isService: false, requester: 'Ahmad F.', major: 'S1 Teknik Mesin', description: 'Laptop RAM minimal 8GB untuk kuliah dan coding.', deadline: DateTime(2026, 12, 30), image: 'laptop_need'),
];
