/**
 * 1. Memvalidasi apakah ID valid (Number).
 * Mengembalikan angka ID jika valid, atau null jika tidak/undefined.
 */
export const parseId = (idParams: string | undefined): number | null => {
  if (!idParams) return null;
  const id = parseInt(idParams, 10);
  return isNaN(id) ? null : id;
};

/**
 * 2. Membersihkan properti yang `undefined`.
 * BEST PRACTICE UNTUK: Prisma Update (PATCH).
 * * Contoh: { name: "Budi", age: undefined } -> { name: "Budi" }
 * Prisma akan mengupdate nama, tapi membiarkan age tetap data lama.
 */
export const cleanObject = (obj: any): any => {
  const newObj: any = {};
  Object.keys(obj).forEach((key) => {
    // Hanya salin jika nilainya TIDAK undefined
    if (obj[key] !== undefined) {
      newObj[key] = obj[key];
    }
  });
  return newObj;
};

/**
 * 3. Mengubah `undefined` menjadi `null`.
 * BEST PRACTICE UNTUK: Prisma Create (POST).
 * * Berguna jika database Anda tidak punya nilai default,
 * dan Anda ingin eksplisit menyimpan NULL.
 */
export const mapUndefinedToNull = (obj: any): any => {
  const newObj: any = { ...obj };
  Object.keys(newObj).forEach((key) => {
    if (newObj[key] === undefined) {
      newObj[key] = null;
    }
  });
  return newObj;
};
