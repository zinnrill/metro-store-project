import 'dart:typed_data';

class Listing {
  Listing({required this.id, required this.title, required this.price, required this.category,
      required this.isService, required this.seller, required this.major, required this.description,
      this.condition, this.serviceTerms, this.image, this.photo, this.mine = false});
  final String id, title, category, seller, major, description;
  final int price;
  final bool isService, mine;
  final String? condition, serviceTerms, image;
  final Uint8List? photo;
  bool sold = false;
  DateTime posted = DateTime.now();

  // Foto yang diunggah tidak ikut disimpan (terlalu besar untuk penyimpanan HP).
  Map<String, dynamic> toJson() => {
        'id': id,
        'title': title,
        'price': price,
        'category': category,
        'isService': isService,
        'seller': seller,
        'major': major,
        'description': description,
        'condition': condition,
        'serviceTerms': serviceTerms,
        'image': image,
        'mine': mine,
        'sold': sold,
        'posted': posted.toIso8601String(),
      };

  factory Listing.fromJson(Map<String, dynamic> j) => Listing(
        id: j['id'] as String,
        title: j['title'] as String,
        price: j['price'] as int,
        category: j['category'] as String,
        isService: j['isService'] as bool,
        seller: j['seller'] as String,
        major: j['major'] as String,
        description: j['description'] as String,
        condition: j['condition'] as String?,
        serviceTerms: j['serviceTerms'] as String?,
        image: j['image'] as String?,
        mine: j['mine'] as bool,
      )
        ..sold = j['sold'] as bool
        ..posted = DateTime.parse(j['posted'] as String);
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

  Map<String, dynamic> toJson() => {
        'id': id,
        'title': title,
        'budget': budget,
        'category': category,
        'isService': isService,
        'requester': requester,
        'major': major,
        'description': description,
        'deadline': deadline.toIso8601String(),
        'neededAt': neededAt?.toIso8601String(),
        'serviceType': serviceType,
        'duration': duration,
        'image': image,
        'mine': mine,
        'fulfilled': fulfilled,
        'offerCount': offerCount,
      };

  factory NeedRequest.fromJson(Map<String, dynamic> j) => NeedRequest(
        id: j['id'] as String,
        title: j['title'] as String,
        budget: j['budget'] as int,
        category: j['category'] as String,
        isService: j['isService'] as bool,
        requester: j['requester'] as String,
        major: j['major'] as String,
        description: j['description'] as String,
        deadline: DateTime.parse(j['deadline'] as String),
        neededAt: DateTime.tryParse(j['neededAt'] as String? ?? ''),
        serviceType: j['serviceType'] as String?,
        duration: j['duration'] as String?,
        image: j['image'] as String?,
        mine: j['mine'] as bool,
      )
        ..fulfilled = j['fulfilled'] as bool
        ..offerCount = j['offerCount'] as int;
}

enum MsgType { text, system, offer, cod }

enum MsgStatus { pending, accepted, rejected, countered }

class Message {
  Message(this.type, {this.text = '', this.mine = false, this.price, this.cod,
      this.status = MsgStatus.pending, DateTime? time}) : time = time ?? DateTime.now();
  final MsgType type;
  final String text;
  final bool mine;
  final int? price;
  final Cod? cod;
  final DateTime time;
  MsgStatus status;

  Map<String, dynamic> toJson() => {
        'type': type.name,
        'text': text,
        'mine': mine,
        'price': price,
        'cod': cod?.toJson(),
        'time': time.toIso8601String(),
        'status': status.name,
      };

  factory Message.fromJson(Map<String, dynamic> j) => Message(
        MsgType.values.byName(j['type'] as String),
        text: j['text'] as String,
        mine: j['mine'] as bool,
        price: j['price'] as int?,
        cod: j['cod'] == null ? null : Cod.fromJson(j['cod'] as Map<String, dynamic>),
        status: MsgStatus.values.byName(j['status'] as String),
        time: DateTime.parse(j['time'] as String),
      );
}

class Cod {
  Cod(this.place, this.at, this.note);
  final String place, note;
  final DateTime at;

  Map<String, dynamic> toJson() => {'place': place, 'at': at.toIso8601String(), 'note': note};

  factory Cod.fromJson(Map<String, dynamic> j) =>
      Cod(j['place'] as String, DateTime.parse(j['at'] as String), j['note'] as String);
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

  Map<String, dynamic> toJson() => {
        'id': id,
        'title': title,
        'peer': peer,
        'basePrice': basePrice,
        'peerIsSeller': peerIsSeller,
        'listingId': listing?.id,
        'needId': need?.id,
        'messages': [for (final m in messages) m.toJson()],
        'agreedPrice': agreedPrice,
        'agreedCod': agreedCod?.toJson(),
      };

  factory Conversation.fromJson(Map<String, dynamic> j, {Listing? listing, NeedRequest? need}) {
    final c = Conversation(
        id: j['id'] as String,
        title: j['title'] as String,
        peer: j['peer'] as String,
        basePrice: j['basePrice'] as int,
        peerIsSeller: j['peerIsSeller'] as bool,
        listing: listing,
        need: need);
    c.messages.addAll([for (final m in j['messages'] as List) Message.fromJson(m as Map<String, dynamic>)]);
    c.agreedPrice = j['agreedPrice'] as int?;
    c.agreedCod = j['agreedCod'] == null ? null : Cod.fromJson(j['agreedCod'] as Map<String, dynamic>);
    return c;
  }
}

class Notice {
  Notice(this.title, this.body, {DateTime? time}) : time = time ?? DateTime.now();
  final String title, body;
  final DateTime time;
  bool read = false;

  Map<String, dynamic> toJson() => {'title': title, 'body': body, 'time': time.toIso8601String(), 'read': read};

  factory Notice.fromJson(Map<String, dynamic> j) =>
      Notice(j['title'] as String, j['body'] as String, time: DateTime.parse(j['time'] as String))
        ..read = j['read'] as bool;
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
