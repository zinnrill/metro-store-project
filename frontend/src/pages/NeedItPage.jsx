import { useMemo, useState } from 'react';
import { formatRupiah } from '../data/mockData';

const BARANG_CATEGORIES = [
  'Elektronik',
  'Laptop',
  'Buku & Modul',
  'Perlengkapan Kost',
  'Kendaraan',
  'Lainnya',
];

const JASA_CATEGORIES = [
  'Desain',
  'Editing',
  'Editing Video',
  'Fotografi',
  'Les & Bimbingan',
  'Pemrograman & Tugas',
  'Lainnya',
];

function formatDateDisplay(rawDate) {
  if (!rawDate) return '31 Desember 2026';
  const parts = String(rawDate).split('-');
  if (parts.length !== 3) return rawDate;
  const [year, month, day] = parts;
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
  const monthName = months[Number(month) - 1] || month;
  return `${Number(day)} ${monthName} ${year}`;
}

function createLocalSvgDataUrl(label, bgHex = '#e6f4ea', accentHex = '#15803d') {
  const safeLabel = String(label || 'Metro Store').slice(0, 36);
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="800" height="450" viewBox="0 0 800 450">
    <rect width="800" height="450" fill="${bgHex}"/>
    <rect x="340" y="120" width="120" height="120" rx="24" fill="#ffffff" stroke="${accentHex}" stroke-width="4"/>
    <text x="400" y="198" text-anchor="middle" font-family="system-ui, -apple-system, sans-serif" font-size="56" font-weight="800" fill="${accentHex}">M</text>
    <text x="400" y="292" text-anchor="middle" font-family="system-ui, -apple-system, sans-serif" font-size="24" font-weight="700" fill="#111827">${safeLabel}</text>
  </svg>`;
  return `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`;
}

const DEFAULT_NEED_IT_REQUESTS = [
  {
    id: 'need-printer-canon',
    title: 'Printer Bekas (Canon G2010)',
    type: 'barang',
    badgeType: 'Barang',
    categoryTag: 'Elektronik',
    statusTag: 'Terbuka',
    requester: 'Citra Lestari',
    major: 'S1 Manajemen',
    description: 'Mencari printer tinta bekas yang masih normal.',
    budget: 800000,
    deadline: '15 Desember 2026',
    offersCount: 0,
    urgent: true,
    image: '/images/printer canon.jpeg',
  },
  {
    id: 'need-editor-vlog',
    title: 'Editor Video untuk Vlog Wisuda',
    type: 'jasa',
    badgeType: 'Jasa',
    categoryTag: 'Editing',
    statusTag: 'Terbuka',
    requester: 'Rara Isabela',
    major: 'S1 Arsitektur',
    description: 'Butuh editor untuk vlog wisuda durasi 5 menit.',
    budget: 400000,
    deadline: '20 Desember 2026',
    offersCount: 0,
    urgent: false,
    image: '/images/editor.jpeg',
  },
  {
    id: 'need-laptop-kuliah',
    title: 'Laptop untuk Kuliah',
    type: 'barang',
    badgeType: 'Barang',
    categoryTag: 'Laptop',
    statusTag: 'Terbuka',
    requester: 'Ahmad F.',
    major: 'S1 Teknik Mesin',
    description: 'Laptop RAM minimal 8GB untuk kuliah dan coding.',
    budget: 5000000,
    deadline: '30 Desember 2026',
    offersCount: 0,
    urgent: false,
    image: '/images/laptop asus.jpeg',
  },
];

const FALLBACK_NEED_IMAGES = [
  {
    match: ['printer', 'canon', 'scanner'],
    url: '/images/printer canon.jpeg',
  },
  {
    match: ['editor', 'video', 'vlog', 'editing'],
    url: '/images/editor.jpeg',
  },
  {
    match: ['laptop', 'coding', 'kuliah'],
    url: '/images/laptop asus.jpeg',
  },
];

function getNeedBackupImage(req) {
  const hay = `${req?.title || ''} ${req?.description || ''} ${
    req?.categoryTag || ''
  } ${req?.badgeType || ''}`.toLowerCase();
  const found = FALLBACK_NEED_IMAGES.find((item) =>
    item.match.some((kw) => hay.includes(kw))
  );
  return found?.url || DEFAULT_NEED_IT_REQUESTS[0].image;
}

function getCategoryBadgeLabel(req, fallbackPreset) {
  if (req?.categoryTag) return req.categoryTag;
  if (req?.category) return req.category;
  if (fallbackPreset?.categoryTag) return fallbackPreset.categoryTag;
  const hay = `${req?.title || ''} ${req?.badgeType || ''}`.toLowerCase();
  if (hay.includes('printer') || hay.includes('elektronik')) return 'Elektronik';
  if (
    hay.includes('editor') ||
    hay.includes('video') ||
    hay.includes('editing')
  ) {
    return 'Editing';
  }
  if (hay.includes('laptop')) return 'Laptop';
  return req?.badgeType || 'Barang';
}

function NeedCardImage({ src, fallbackLabel, onError, className = '' }) {
  return (
    <img
      src={src || createLocalSvgDataUrl(fallbackLabel)}
      alt={fallbackLabel}
      onError={onError}
      className={className}
    />
  );
}

export function NeedItPage({
  requests,
  needs,
  currentProfile,
  onSelectRequest,
  onSelectNeed,
  onOpenCreateRequest,
  onOpenCreateNeed,
  onPublish,
  onCreateNeed,
  onAddNeed,
  onContactRequester,
  onOpenOfferModal,
  onOfferSubmit,
  onNavigate,
}) {
  const externalList = Array.isArray(requests)
    ? requests
    : Array.isArray(needs)
    ? needs
    : null;
  const isControlledByParent = Boolean(
    onPublish || onCreateNeed || onAddNeed
  );

  const [searchQuery, setSearchQuery] = useState('');
  const [typeFilter, setTypeFilter] = useState('all'); // 'all' | 'barang' | 'jasa'
  const [urgentOnly, setUrgentOnly] = useState(false);
  const [imageStage, setImageStage] = useState({});
  const [customRequests, setCustomRequests] = useState([]);
  const [offersById, setOffersById] = useState({});

  const [selectedRequestId, setSelectedRequestId] = useState(null);
  const [showOfferModal, setShowOfferModal] = useState(false);
  const [offerPrice, setOfferPrice] = useState('');
  const [offerError, setOfferError] = useState('');

  // State modal Form Iklan NEED (Membutuhkan barang | Membutuhkan jasa)
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [needKind, setNeedKind] = useState('barang'); // 'barang' | 'jasa'
  const [serviceType, setServiceType] = useState('');
  const [newTitle, setNewTitle] = useState('');
  const [newCategoryTag, setNewCategoryTag] = useState('Elektronik');
  const [newMajor, setNewMajor] = useState(
    currentProfile?.major || 'S1 Informatika'
  );
  const [newBudget, setNewBudget] = useState('');
  const [newDeadline, setNewDeadline] = useState('');
  const [newDuration, setNewDuration] = useState('');
  const [newNeededAt, setNewNeededAt] = useState('');
  const [newDescription, setNewDescription] = useState('');
  const [newImage, setNewImage] = useState('');
  const [fileName, setFileName] = useState('');

  const resetCreateForm = () => {
    setNeedKind('barang');
    setServiceType('');
    setNewTitle('');
    setNewCategoryTag('Elektronik');
    setNewMajor(currentProfile?.major || 'S1 Informatika');
    setNewBudget('');
    setNewDeadline('');
    setNewDuration('');
    setNewNeededAt('');
    setNewDescription('');
    setNewImage('');
    setFileName('');
  };

  const handleSwitchKind = (nextKind) => {
    setNeedKind(nextKind);
    setNewCategoryTag(nextKind === 'barang' ? 'Elektronik' : 'Desain');
  };

  const handleFileChange = (e) => {
    const file = e.target.files?.[0];
    if (!file) {
      setFileName('');
      return;
    }
    setFileName(file.name);
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        setNewImage(reader.result);
      }
    };
    reader.readAsDataURL(file);
  };

  const baseRequests = useMemo(() => {
    const sourceList =
      Array.isArray(externalList) && externalList.length > 0
        ? externalList
        : DEFAULT_NEED_IT_REQUESTS;

    const normalizedSource = sourceList.map((req, idx) => {
      const fallbackPreset = DEFAULT_NEED_IT_REQUESTS[idx];
      const normalizedType = (req.type || req.badgeType || '')
        .toLowerCase()
        .includes('jasa')
        ? 'jasa'
        : 'barang';

      const baseOffers = Number(req.offersCount ?? 0);
      const extraOffers = Number(offersById[req.id] ?? 0);

      return {
        ...req,
        id: req.id ?? fallbackPreset?.id ?? `need-${idx}`,
        title: req.title || fallbackPreset?.title || 'Permintaan Kebutuhan',
        type: normalizedType,
        badgeType:
          req.badgeType || (normalizedType === 'jasa' ? 'Jasa' : 'Barang'),
        categoryTag: getCategoryBadgeLabel(req, fallbackPreset),
        statusTag: req.statusTag || 'Terbuka',
        requester:
          req.requester || fallbackPreset?.requester || 'Mahasiswa Unand',
        major: req.major || fallbackPreset?.major || 'S1',
        description:
          req.description ||
          fallbackPreset?.description ||
          'Mencari barang atau jasa sesuai kebutuhan kuliah.',
        budget: Number(req.budget ?? fallbackPreset?.budget ?? 0),
        deadline: req.deadline || fallbackPreset?.deadline || '30 Desember 2026',
        offersCount: baseOffers + extraOffers,
        urgent:
          typeof req.urgent === 'boolean'
            ? req.urgent
            : (req.deadline || '').toLowerCase().includes('15 desember'),
        image: req.image || fallbackPreset?.image || getNeedBackupImage(req),
      };
    });

    const normalizedCustom = isControlledByParent
      ? []
      : customRequests.map((req) => ({
          ...req,
          offersCount:
            Number(req.offersCount ?? 0) + Number(offersById[req.id] ?? 0),
        }));

    return [...normalizedCustom, ...normalizedSource];
  }, [externalList, customRequests, offersById, isControlledByParent]);

  const filteredRequests = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();

    return baseRequests.filter((req) => {
      if (typeFilter !== 'all' && req.type !== typeFilter) return false;
      if (urgentOnly && !req.urgent) return false;

      if (q) {
        const hay = `${req.title} ${req.description} ${req.requester} ${req.major} ${req.categoryTag} ${req.badgeType}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }

      return true;
    });
  }, [baseRequests, searchQuery, typeFilter, urgentOnly]);

  const selectedRequest = useMemo(() => {
    if (!selectedRequestId) return null;
    return baseRequests.find((item) => item.id === selectedRequestId) || null;
  }, [baseRequests, selectedRequestId]);

  const resolveImageSrc = (req) => {
    const stage = imageStage[req.id] || 0;
    if (stage === 0) return req.image || getNeedBackupImage(req);
    if (stage === 1) return getNeedBackupImage(req);
    return createLocalSvgDataUrl(req.title);
  };

  const handleOpenDetail = (req) => {
    onSelectRequest?.(req);
    onSelectNeed?.(req);
    setSelectedRequestId(req.id);
    setShowOfferModal(false);
    setOfferPrice('');
    setOfferError('');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleBackToList = () => {
    setSelectedRequestId(null);
    setShowOfferModal(false);
    setOfferError('');
  };

  const handleContactRequester = () => {
    if (!selectedRequest) return;
    const chatPayload = {
      type: 'need-contact',
      requestId: selectedRequest.id,
      title: selectedRequest.title,
      budget: selectedRequest.budget,
      requester: selectedRequest.requester,
      major: selectedRequest.major,
      recipientName: selectedRequest.requester,
      recipientMajor: selectedRequest.major,
      roleBadge: 'Pemohon',
      contextBadge: 'NEED',
    };
    onContactRequester?.(selectedRequest);
    onNavigate?.('chat', chatPayload);
  };

  const handleCreateClick = () => {
    resetCreateForm();
    onOpenCreateRequest?.();
    onOpenCreateNeed?.();
    setShowCreateModal(true);
  };

  const handleOpenOfferModal = () => {
    if (onOpenOfferModal && selectedRequest) {
      onOpenOfferModal(selectedRequest);
      return;
    }
    setOfferPrice('');
    setOfferError('');
    setShowOfferModal(true);
  };

  const handleSubmitOffer = (e) => {
    e.preventDefault();
    if (!selectedRequest) return;

    const numericPrice = Number(offerPrice.replace(/\D/g, ''));
    if (!numericPrice) {
      setOfferError('Masukkan harga penawaran terlebih dahulu.');
      return;
    }

    setOffersById((prev) => ({
      ...prev,
      [selectedRequest.id]: (prev[selectedRequest.id] || 0) + 1,
    }));

    const offerPayload = {
      type: 'need-offer',
      requestId: selectedRequest.id,
      title: selectedRequest.title,
      budget: selectedRequest.budget,
      offerPrice: numericPrice,
      offerStatus: 'pending',
      recipientName: selectedRequest.requester,
      recipientMajor: selectedRequest.major,
      roleBadge: 'Pemohon',
      contextBadge: 'NEED',
    };

    setOfferPrice('');
    setOfferError('');
    setShowOfferModal(false);
    onOfferSubmit?.(offerPayload);
    onNavigate?.('chat', offerPayload);
  };

  const handleCreateRequestSubmit = (e) => {
    e.preventDefault();
    if (!newTitle.trim()) return;

    const isJasa = needKind === 'jasa';
    const budgetNum = Number(String(newBudget).replace(/\D/g, '')) || 0;
    const formattedDeadline = formatDateDisplay(newDeadline);
    const categoryVal =
      newCategoryTag.trim() || (isJasa ? 'Desain' : 'Elektronik');

    const extraServiceInfo = isJasa
      ? [
          serviceType.trim() ? `Jenis jasa: ${serviceType.trim()}` : '',
          newDuration.trim() ? `Durasi: ${newDuration.trim()}` : '',
          newNeededAt ? `Waktu dibutuhkan: ${newNeededAt}` : '',
        ]
          .filter(Boolean)
          .join(' · ')
      : '';

    const combinedDescription = [newDescription.trim(), extraServiceInfo]
      .filter(Boolean)
      .join(' — ');

    const created = {
      id: `custom-need-${Date.now()}`,
      title: newTitle.trim(),
      type: isJasa ? 'jasa' : 'barang',
      badgeType: isJasa ? 'Jasa' : 'Barang',
      category: categoryVal,
      categoryTag: categoryVal,
      statusTag: 'Terbuka',
      requester: currentProfile?.name || 'Andi Pratama',
      major: newMajor.trim() || currentProfile?.major || 'S1 Informatika',
      description:
        combinedDescription ||
        (isJasa
          ? 'Membutuhkan bantuan jasa mahasiswa Unand.'
          : 'Mencari barang tinta atau spesifikasi sesuai kebutuhan.'),
      budget: budgetNum,
      deadline: formattedDeadline,
      offersCount: 0,
      urgent: formattedDeadline.toLowerCase().includes('15 desember'),
      image:
        newImage.trim() ||
        getNeedBackupImage({
          title: newTitle,
          badgeType: isJasa ? 'Jasa' : 'Barang',
        }),
    };

    const persistHandler = onPublish || onCreateNeed || onAddNeed;
    if (persistHandler) {
      persistHandler(created);
    } else {
      setCustomRequests((prev) => [created, ...prev]);
    }

    resetCreateForm();
    setShowCreateModal(false);
    setSelectedRequestId(null);
    onNavigate?.('need-it');
  };

  const activeCategories =
    needKind === 'barang' ? BARANG_CATEGORIES : JASA_CATEGORIES;

  return (
    <div className="flex min-h-[calc(100vh-3.5rem)] flex-col justify-between bg-[#eef8f1] font-sans text-[#111827]">
      <div className="mx-auto w-full max-w-6xl space-y-5 px-4 py-6 sm:px-6">
        {selectedRequest ? (
          <div className="mx-auto w-full max-w-4xl space-y-3.5">
            <nav
              aria-label="Breadcrumb"
              className="flex items-center gap-1.5 text-xs font-medium text-[#4b5563]"
            >
              <button
                type="button"
                onClick={handleBackToList}
                className="hover:text-[#15803d] hover:underline"
              >
                Need It
              </button>
              <span className="text-[#9ca3af]">›</span>
              <span className="text-[#374151]">{selectedRequest.title}</span>
            </nav>

            <article className="overflow-hidden rounded-2xl border-2 border-[#c2d6c8] bg-white">
              <div className="relative aspect-[16/9] max-h-[380px] w-full overflow-hidden bg-[#f3f4f6]">
                <NeedCardImage
                  src={resolveImageSrc(selectedRequest)}
                  fallbackLabel={selectedRequest.title}
                  onError={() =>
                    setImageStage((prev) => ({
                      ...prev,
                      [selectedRequest.id]: (prev[selectedRequest.id] || 0) + 1,
                    }))
                  }
                  className="h-full w-full object-cover"
                />
              </div>

              <div className="space-y-3 p-5 sm:p-7">
                <div className="flex flex-wrap items-center gap-1.5">
                  <span className="rounded bg-[#eaf5ee] px-2 py-0.5 text-[10px] font-bold uppercase tracking-wide text-[#15803d]">
                    DICARI
                  </span>
                  <span className="rounded bg-[#f3f4f6] px-2 py-0.5 text-[10px] font-medium text-[#374151]">
                    {selectedRequest.categoryTag}
                  </span>
                  <span className="rounded bg-[#f3f4f6] px-2 py-0.5 text-[10px] font-medium text-[#4b5563]">
                    {selectedRequest.statusTag}
                  </span>
                </div>

                <div>
                  <h1 className="text-xl font-bold tracking-tight text-[#111827] sm:text-2xl">
                    {selectedRequest.title}
                  </h1>
                  <p className="mt-1.5 text-xs font-normal leading-relaxed text-[#374151] sm:text-sm">
                    {selectedRequest.description}
                  </p>
                </div>

                <div className="pt-0.5">
                  <p className="text-xs font-bold text-[#111827] sm:text-sm">
                    Anggaran acuan:{' '}
                    <span className="font-bold text-[#15803d]">
                      {formatRupiah(selectedRequest.budget)}
                    </span>
                  </p>
                  <p className="mt-1 text-xs font-normal text-[#4b5563]">
                    Ini hanya acuan. Penjual boleh menawar dengan harga berapa
                    pun.
                  </p>
                </div>

                <div className="space-y-1 pt-0.5 text-xs">
                  <p className="font-bold text-[#111827]">
                    Tenggat: {selectedRequest.deadline}
                  </p>
                  <p className="font-normal text-[#4b5563]">
                    Pemohon: {selectedRequest.requester} ·{' '}
                    {selectedRequest.major}
                  </p>
                </div>

                <div className="flex flex-wrap items-center gap-2.5 pt-2">
                  <button
                    type="button"
                    onClick={handleContactRequester}
                    className="rounded-xl bg-[#15803d] px-4 py-2 text-xs font-semibold text-white hover:bg-[#116330] sm:text-sm"
                  >
                    Hubungi Pemohon
                  </button>

                  <button
                    type="button"
                    onClick={handleOpenOfferModal}
                    className="rounded-xl bg-[#15803d] px-4 py-2 text-xs font-semibold text-white hover:bg-[#116330] sm:text-sm"
                  >
                    Beri Penawaran
                  </button>
                </div>
              </div>
            </article>
          </div>
        ) : (
          <>
            <section className="rounded-3xl border-2 border-[#bdd5c5] bg-gradient-to-r from-[#e5f5ea] via-[#eaf7ee] to-[#cbead6] p-6 sm:p-9">
              <p className="text-xs font-semibold text-[#15803d]">Fitur Need It</p>
              <h1 className="mt-1 text-2xl font-bold tracking-tight text-[#111827] sm:text-3xl">
                Need It. Biar Penjual yang Datang Padamu.
              </h1>
              <p className="mt-2 max-w-2xl text-xs font-normal leading-relaxed text-[#374151] sm:text-sm">
                Jelaskan kebutuhanmu dan tentukan anggaran sebagai acuan. Penjual
                mengirim penawaran dan kamu bisa menegosiasikannya.
              </p>
              <div className="mt-4">
                <button
                  type="button"
                  onClick={handleCreateClick}
                  className="rounded-xl bg-[#15803d] px-4 py-2 text-xs font-semibold text-white hover:bg-[#116330] sm:text-sm"
                >
                  + Buat Permintaan
                </button>
              </div>
            </section>

            <section className="space-y-3.5">
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Cari permintaan..."
                className="h-11 w-full rounded-xl border-2 border-[#c2d6c8] bg-white px-4 text-xs font-normal text-[#111827] placeholder-[#9ca3af] focus:border-[#15803d] focus:outline-none sm:text-sm"
              />

              <div className="flex flex-wrap items-center justify-between gap-3">
                <div className="flex flex-wrap items-center gap-2">
                  {[
                    { id: 'all', label: 'Semua' },
                    { id: 'barang', label: 'Barang' },
                    { id: 'jasa', label: 'Jasa' },
                  ].map((tab) => {
                    const isActive = typeFilter === tab.id;
                    return (
                      <button
                        key={tab.id}
                        type="button"
                        onClick={() => setTypeFilter(tab.id)}
                        className={`rounded-xl px-4 py-1.5 text-xs font-medium transition sm:text-sm ${
                          isActive
                            ? 'border-2 border-[#15803d] bg-[#15803d] font-semibold text-white'
                            : 'border-2 border-[#c2d6c8] bg-white text-[#111827] hover:bg-[#f4fbf6]'
                        }`}
                      >
                        {tab.label}
                      </button>
                    );
                  })}
                </div>

                <button
                  type="button"
                  onClick={() => setUrgentOnly((prev) => !prev)}
                  className={`rounded-xl px-4 py-1.5 text-xs font-medium transition sm:text-sm ${
                    urgentOnly
                      ? 'border-2 border-[#15803d] bg-[#e5f5ea] font-semibold text-[#15803d]'
                      : 'border-2 border-[#c2d6c8] bg-white text-[#111827] hover:bg-[#f4fbf6]'
                  }`}
                >
                  Segera berakhir
                </button>
              </div>
            </section>

            {filteredRequests.length === 0 ? (
              <div className="rounded-2xl border-2 border-[#c2d6c8] bg-white p-8 text-center">
                <p className="text-sm font-semibold text-[#111827]">
                  Tidak ada permintaan Need It yang cocok dengan filter.
                </p>
                <p className="mt-1 text-xs font-normal text-[#4b5563]">
                  Coba ubah kata kunci atau filter kategori.
                </p>
              </div>
            ) : (
              <section className="grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-3">
                {filteredRequests.map((req) => (
                  <div
                    key={req.id}
                    role="button"
                    tabIndex={0}
                    onClick={() => handleOpenDetail(req)}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter' || e.key === ' ') {
                        e.preventDefault();
                        handleOpenDetail(req);
                      }
                    }}
                    className="group flex cursor-pointer flex-col justify-between overflow-hidden rounded-2xl border-2 border-[#c2d6c8] bg-white text-left transition hover:border-[#15803d] focus:border-[#15803d] focus:outline-none"
                  >
                    <div>
                      <div className="relative aspect-[16/10] w-full overflow-hidden bg-[#f3f4f6]">
                        <NeedCardImage
                          src={resolveImageSrc(req)}
                          fallbackLabel={req.title}
                          onError={() =>
                            setImageStage((prev) => ({
                              ...prev,
                              [req.id]: (prev[req.id] || 0) + 1,
                            }))
                          }
                          className="h-full w-full object-cover transition duration-300 group-hover:scale-105"
                        />
                      </div>

                      <div className="space-y-1.5 p-4">
                        <div className="flex items-center gap-1.5">
                          <span className="rounded-md bg-[#eaf5ee] px-2 py-0.5 text-[10px] font-bold uppercase tracking-wide text-[#15803d]">
                            DICARI
                          </span>
                          <span className="rounded-md bg-[#f3f4f6] px-2 py-0.5 text-[10px] font-medium text-[#374151]">
                            {req.badgeType}
                          </span>
                        </div>

                        <h2 className="pt-0.5 text-sm font-bold text-[#111827] sm:text-[15px]">
                          {req.title}
                        </h2>

                        <p className="text-xs font-normal text-[#4b5563]">
                          oleh {req.requester} · {req.major}
                        </p>

                        <p className="line-clamp-2 pt-1 text-xs font-normal leading-relaxed text-[#4b5563]">
                          {req.description}
                        </p>

                        <p className="pt-1.5 text-xs font-medium text-[#374151]">
                          Anggaran maks.{' '}
                          <span className="font-bold text-[#15803d]">
                            {formatRupiah(req.budget)}
                          </span>
                        </p>
                      </div>
                    </div>

                    <div className="mx-4 flex items-center gap-1.5 border-t border-[#e5efe8] py-3 text-xs">
                      <span className="font-bold text-[#111827]">
                        Tenggat {req.deadline}
                      </span>
                      <span className="text-[#6b7280]">·</span>
                      <span className="font-normal text-[#4b5563]">
                        {req.offersCount} penawaran
                      </span>
                    </div>
                  </div>
                ))}
              </section>
            )}
          </>
        )}
      </div>

      {/* Modal Beri Penawaran (fallback bila onOpenOfferModal tidak dikirim) */}
      {showOfferModal && selectedRequest && (
        <div
          onClick={() => setShowOfferModal(false)}
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-md rounded-2xl bg-white p-6 shadow-2xl"
          >
            <h2 className="text-lg font-extrabold text-[#111827]">
              Beri Penawaran
            </h2>
            <p className="mt-1 text-xs font-medium leading-relaxed text-[#374151]">
              {selectedRequest.title} · Anggaran acuan{' '}
              {formatRupiah(selectedRequest.budget)}. Kamu boleh menawar di atas
              anggaran.
            </p>

            <form onSubmit={handleSubmitOffer} className="mt-4 space-y-4">
              <div>
                <label className="block text-xs font-bold text-[#111827]">
                  Harga penawaran (Rp)
                </label>
                <input
                  type="text"
                  inputMode="numeric"
                  autoFocus
                  value={offerPrice}
                  onChange={(e) => {
                    setOfferPrice(e.target.value);
                    if (offerError) setOfferError('');
                  }}
                  className="mt-1.5 h-10 w-full rounded-xl border-2 border-[#15803d] bg-white px-3.5 text-sm font-medium text-[#111827] focus:border-[#116330] focus:outline-none"
                />
                {offerError && (
                  <p className="mt-1 text-xs font-semibold text-[#dc2626]">
                    {offerError}
                  </p>
                )}
              </div>

              <div className="flex items-center justify-end gap-2 pt-1">
                <button
                  type="button"
                  onClick={() => setShowOfferModal(false)}
                  className="rounded-xl border border-[#cbd5e1] bg-white px-4 py-2 text-xs font-bold text-[#111827] hover:bg-[#f9fafb]"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  className="rounded-xl bg-[#15803d] px-4 py-2 text-xs font-bold text-white hover:bg-[#116330]"
                >
                  Kirim Penawaran
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Popup Form Iklan NEED (Membutuhkan barang | Membutuhkan jasa) */}
      {showCreateModal && (
        <div
          onClick={() => setShowCreateModal(false)}
          className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-black/55 p-4"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="my-auto w-full max-w-lg rounded-2xl border border-[#d6e4da] bg-white p-5 font-sans text-[#111827] shadow-2xl sm:p-6"
          >
            <h2 className="text-base font-extrabold tracking-tight text-[#111827] sm:text-lg">
              Form Iklan NEED
            </h2>

            <div className="mt-3.5 grid grid-cols-2 gap-2.5">
              <button
                type="button"
                onClick={() => handleSwitchKind('barang')}
                className={`h-9 rounded-xl border text-xs font-bold transition ${
                  needKind === 'barang'
                    ? 'border-[#15803d] bg-[#f4fbf6] text-[#15803d]'
                    : 'border-[#cbd5e1] bg-white text-[#1f2937] hover:bg-[#f9fafb]'
                }`}
              >
                Membutuhkan barang
              </button>

              <button
                type="button"
                onClick={() => handleSwitchKind('jasa')}
                className={`h-9 rounded-xl border text-xs font-bold transition ${
                  needKind === 'jasa'
                    ? 'border-[#15803d] bg-[#f4fbf6] text-[#15803d]'
                    : 'border-[#cbd5e1] bg-white text-[#1f2937] hover:bg-[#f9fafb]'
                }`}
              >
                Membutuhkan jasa
              </button>
            </div>

            <form
              onSubmit={handleCreateRequestSubmit}
              className="mt-4 space-y-3"
            >
              {needKind === 'jasa' && (
                <div>
                  <label className="block text-xs font-bold text-[#111827]">
                    Jenis jasa
                  </label>
                  <input
                    type="text"
                    value={serviceType}
                    onChange={(e) => setServiceType(e.target.value)}
                    placeholder="mis. Editing video"
                    className="mt-1 h-10 w-full rounded-xl border border-[#cbd5e1] bg-white px-3.5 text-xs font-medium text-[#111827] placeholder-[#6b7280] focus:border-[#15803d] focus:outline-none"
                  />
                </div>
              )}

              <div>
                <label className="block text-xs font-bold text-[#111827]">
                  Judul kebutuhan
                </label>
                <input
                  type="text"
                  required
                  value={newTitle}
                  onChange={(e) => setNewTitle(e.target.value)}
                  placeholder={
                    needKind === 'barang'
                      ? 'Contoh: Printer Bekas (Canon G2010)'
                      : 'Contoh: Editor Video untuk Vlog Wisuda'
                  }
                  className="mt-1 h-10 w-full rounded-xl border border-[#cbd5e1] bg-white px-3.5 text-xs font-medium text-[#111827] placeholder-[#6b7280] focus:border-[#15803d] focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-[#111827]">
                  Kategori
                </label>
                <select
                  value={newCategoryTag}
                  onChange={(e) => setNewCategoryTag(e.target.value)}
                  className="mt-1 h-10 w-full rounded-xl border border-[#cbd5e1] bg-white px-3.5 text-xs font-medium text-[#111827] focus:border-[#15803d] focus:outline-none"
                >
                  {activeCategories.map((cat) => (
                    <option key={cat} value={cat}>
                      {cat}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs font-bold text-[#111827]">
                  Anggaran acuan / harga maksimum (Rp)
                </label>
                <input
                  type="text"
                  inputMode="numeric"
                  value={newBudget}
                  onChange={(e) => setNewBudget(e.target.value)}
                  placeholder="Contoh: 800000"
                  className="mt-1 h-10 w-full rounded-xl border border-[#cbd5e1] bg-white px-3.5 text-xs font-medium text-[#111827] placeholder-[#6b7280] focus:border-[#15803d] focus:outline-none"
                />
              </div>

              {needKind === 'barang' ? (
                <div>
                  <label className="block text-xs font-bold text-[#111827]">
                    Tenggat waktu
                  </label>
                  <input
                    type="date"
                    value={newDeadline}
                    onChange={(e) => setNewDeadline(e.target.value)}
                    className="mt-1 h-10 w-full rounded-xl border border-[#cbd5e1] bg-white px-3.5 text-xs font-medium text-[#111827] focus:border-[#15803d] focus:outline-none"
                  />
                </div>
              ) : (
                <>
                  <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                    <div>
                      <label className="block text-xs font-bold text-[#111827]">
                        Tenggat waktu
                      </label>
                      <input
                        type="date"
                        value={newDeadline}
                        onChange={(e) => setNewDeadline(e.target.value)}
                        className="mt-1 h-10 w-full rounded-xl border border-[#cbd5e1] bg-white px-3.5 text-xs font-medium text-[#111827] focus:border-[#15803d] focus:outline-none"
                      />
                    </div>

                    <div>
                      <label className="block text-xs font-bold text-[#111827]">
                        Durasi pekerjaan
                      </label>
                      <input
                        type="text"
                        value={newDuration}
                        onChange={(e) => setNewDuration(e.target.value)}
                        placeholder="mis. 3 Jam"
                        className="mt-1 h-10 w-full rounded-xl border border-[#cbd5e1] bg-white px-3.5 text-xs font-medium text-[#111827] placeholder-[#6b7280] focus:border-[#15803d] focus:outline-none"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-[#111827]">
                      Tanggal atau waktu dibutuhkan
                    </label>
                    <input
                      type="datetime-local"
                      value={newNeededAt}
                      onChange={(e) => setNewNeededAt(e.target.value)}
                      className="mt-1 h-10 w-full rounded-xl border border-[#cbd5e1] bg-white px-3.5 text-xs font-medium text-[#111827] focus:border-[#15803d] focus:outline-none"
                    />
                  </div>
                </>
              )}

              <div>
                <label className="block text-xs font-bold text-[#111827]">
                  {needKind === 'barang'
                    ? 'Deskripsi dan spesifikasi'
                    : 'Deskripsi pekerjaan'}
                </label>
                <textarea
                  rows={3}
                  value={newDescription}
                  onChange={(e) => setNewDescription(e.target.value)}
                  placeholder={
                    needKind === 'barang'
                      ? 'Mencari printer tinta bekas yang masih normal.'
                      : 'Butuh editor untuk vlog wisuda durasi 5 menit.'
                  }
                  className="mt-1 w-full rounded-xl border border-[#cbd5e1] bg-white px-3.5 py-2.5 text-xs font-medium text-[#111827] placeholder-[#6b7280] focus:border-[#15803d] focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-[#111827]">
                  Foto referensi (opsional)
                </label>
                <div className="mt-1 flex h-10 w-full items-center gap-2.5 rounded-xl border border-[#cbd5e1] bg-white px-3">
                  <label className="cursor-pointer rounded-lg border border-[#9ca3af] bg-[#f3f4f6] px-2.5 py-1 text-[11px] font-bold text-[#111827] hover:bg-[#e5e7eb]">
                    Choose File
                    <input
                      type="file"
                      accept="image/*"
                      onChange={handleFileChange}
                      className="hidden"
                    />
                  </label>
                  <span className="truncate text-xs font-medium text-[#4b5563]">
                    {fileName || 'No file chosen'}
                  </span>
                </div>
              </div>

              <div className="flex items-center justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => {
                    resetCreateForm();
                    setShowCreateModal(false);
                  }}
                  className="rounded-xl border border-[#cbd5e1] bg-white px-4 py-2 text-xs font-bold text-[#111827] hover:bg-[#f9fafb]"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  className="rounded-xl bg-[#15803d] px-4 py-2 text-xs font-bold text-white hover:bg-[#116330]"
                >
                  Publikasikan Iklan
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Footer Simulasi */}
      <footer className="mt-10 border-t border-[#d8e6dd] bg-[#eef8f1] px-4 py-4 text-center text-xs font-normal text-[#6b7280]">
        Metro Store · Marketplace Mahasiswa Universitas Andalas · Prototype
        simulasi, tanpa pembayaran sungguhan
      </footer>
    </div>
  );
}