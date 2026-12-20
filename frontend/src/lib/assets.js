// Alamat file dari folder public/ (gambar). Memakai BASE_URL agar tetap benar bila web dipasang
// di subfolder hosting (mis. https://nama.github.io/metro-store/).
export const asset = (path) =>
  `${import.meta.env.BASE_URL}${String(path).replace(/^\/+/, '')}`;
