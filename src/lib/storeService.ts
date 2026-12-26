import {
  collection,
  deleteDoc,
  doc,
  getDoc,
  getDocs,
  limit,
  orderBy,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
  where,
  writeBatch,
} from 'firebase/firestore';
import { deleteObject, getDownloadURL, ref, uploadBytes } from 'firebase/storage';
import {
  DEFAULT_STORE_SETTINGS,
  DEMO_CATEGORIES,
  DEMO_PRODUCTS,
} from '../data/demoCatalog';
import {
  AdminUserRecord,
  AppointmentRecord,
  AppointmentStatus,
  CartItem,
  Category,
  CustomerRecord,
  CustomRequestRecord,
  CustomRequestStatus,
  HomepageContent,
  OrderItemRecord,
  OrderRecord,
  OrderStatus,
  OrderTrackingRecord,
  Product,
  StatusHistoryEntry,
  StoreSettings,
  VisitType,
} from '../types/store';
import {
  auth,
  BOOTSTRAPPED_ADMIN_EMAIL,
  db,
  handleFirestoreError,
  OperationType,
  storage,
} from './firebase';
import {
  computeTrackingId,
  generateReferenceCode,
  generateSafeId,
  normalizeJordanPhone,
  sanitizeExternalUrl,
  sanitizeImageUrl,
} from './validation';

// ------------------------------------------------------------------
// Public Reads
// ------------------------------------------------------------------

export async function fetchStoreSettings(): Promise<StoreSettings | null> {
  const path = 'storeSettings/public';
  try {
    const snap = await getDoc(doc(db, 'storeSettings', 'public'));
    if (!snap.exists()) return null;
    return snap.data() as StoreSettings;
  } catch (err) {
    handleFirestoreError(err, OperationType.GET, path);
  }
}

export async function fetchHomepageContent(): Promise<HomepageContent | null> {
  const path = 'storeSettings/homepage';
  try {
    const snap = await getDoc(doc(db, 'storeSettings', 'homepage'));
    if (!snap.exists()) return null;
    return snap.data() as HomepageContent;
  } catch (err) {
    handleFirestoreError(err, OperationType.GET, path);
  }
}

export async function fetchCategories(): Promise<Category[]> {
  const path = 'categories';
  try {
    const q = query(collection(db, path), orderBy('sortOrder', 'asc'), limit(50));
    const snap = await getDocs(q);
    return snap.docs.map((d) => ({ id: d.id, ...(d.data() as Omit<Category, 'id'>) }));
  } catch (err) {
    handleFirestoreError(err, OperationType.LIST, path);
  }
}

export async function fetchActiveProducts(): Promise<Product[]> {
  const path = 'products';
  try {
    const q = query(
      collection(db, path),
      where('isActive', '==', true),
      limit(100),
    );
    const snap = await getDocs(q);
    return snap.docs.map((d) => ({ id: d.id, ...(d.data() as Omit<Product, 'id'>) }));
  } catch (err) {
    handleFirestoreError(err, OperationType.LIST, path);
  }
}

export async function trackOrderByNumberAndPhone(
  orderNumber: string,
  phone: string,
): Promise<OrderTrackingRecord | null> {
  const trackingId = await computeTrackingId(orderNumber, phone);
  const path = `orderTracking/${trackingId}`;
  try {
    const snap = await getDoc(doc(db, 'orderTracking', trackingId));
    if (!snap.exists()) return null;
    return { id: snap.id, ...(snap.data() as Omit<OrderTrackingRecord, 'id'>) };
  } catch (err) {
    handleFirestoreError(err, OperationType.GET, path);
  }
}

// ------------------------------------------------------------------
// Public Submissions (Orders, Appointments, Custom Requests, Uploads)
// ------------------------------------------------------------------

export interface SubmitOrderInput {
  customerName: string;
  customerPhone: string;
  city: string;
  address: string;
  notes: string;
  items: CartItem[];
  deliveryFee: number;
  freeDeliveryThreshold: number;
}

export async function submitOrder(input: SubmitOrderInput): Promise<{
  orderId: string;
  orderNumber: string;
  total: number;
}> {
  if (!input.items.length) {
    throw new Error('Cart is empty');
  }

  const orderId = generateSafeId('ord');
  const orderNumber = generateReferenceCode('ABW');
  const normalizedPhone = normalizeJordanPhone(input.customerPhone);
  const trackingId = await computeTrackingId(orderNumber, normalizedPhone);
  const customerId = generateSafeId('cust');
  const currentUser = auth.currentUser;
  const customerUid = currentUser ? currentUser.uid : '';

  const subtotal = input.items.reduce(
    (sum, item) => sum + Math.round(item.unitPrice * item.quantity * 100) / 100,
    0,
  );
  const deliveryFee =
    subtotal >= input.freeDeliveryThreshold ? 0 : Math.max(0, input.deliveryFee);
  const total = Math.round((subtotal + deliveryFee) * 100) / 100;
  const itemCount = input.items.reduce((sum, item) => sum + item.quantity, 0);

  const nowIso = new Date().toISOString();
  const initialHistory: StatusHistoryEntry[] = [
    {
      status: 'NEW',
      at: nowIso,
      noteAr: 'تم استلام طلبك بنجاح وسيتم التواصل معك قريباً لتأكيد التفاصيل.',
      noteEn: 'Your order has been received and our team will contact you shortly to confirm.',
    },
  ];

  const batch = writeBatch(db);

  // 1. Customer PII document
  batch.set(doc(db, 'customers', customerId), {
    uid: customerUid,
    fullName: input.customerName.trim(),
    phone: normalizedPhone,
    email: currentUser?.email || '',
    city: input.city.trim(),
    address: input.address.trim(),
    lastOrderNumber: orderNumber,
    ordersCount: 1,
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  });

  // 2. Main Order document
  batch.set(doc(db, 'orders', orderId), {
    orderNumber,
    trackingId,
    customerId,
    customerUid,
    customerName: input.customerName.trim(),
    customerPhone: normalizedPhone,
    city: input.city.trim(),
    address: input.address.trim(),
    notes: input.notes.trim(),
    paymentMethod: 'COD',
    status: 'NEW',
    subtotal,
    deliveryFee,
    total,
    currency: 'JOD',
    itemCount,
    statusHistory: initialHistory,
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  });

  // 3. PII-free Order Tracking projection
  batch.set(doc(db, 'orderTracking', trackingId), {
    orderId,
    orderNumber,
    status: 'NEW',
    city: input.city.trim(),
    itemCount,
    total,
    currency: 'JOD',
    statusHistory: initialHistory,
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  });

  // 4. Frozen Order Items snapshots
  for (const item of input.items) {
    const itemId = generateSafeId('item');
    const safeUrl = sanitizeImageUrl(item.imageUrl);
    batch.set(doc(db, 'orderItems', itemId), {
      orderId,
      orderNumber,
      productId: item.productId,
      sku: item.sku.slice(0, 64),
      productNameAr: item.nameAr.slice(0, 160),
      productNameEn: item.nameEn.slice(0, 160),
      unitPrice: Number(item.unitPrice),
      quantity: Number(item.quantity),
      lineTotal: Math.round(item.unitPrice * item.quantity * 100) / 100,
      selectedColor: item.selectedColor.slice(0, 80),
      dimensions: item.dimensions.slice(0, 160),
      imageUrl: safeUrl,
      artworkKey: (item.artworkKey || 'coffee-table').slice(0, 64),
      isDemo: Boolean(item.isDemo),
      createdAt: serverTimestamp(),
    });
  }

  try {
    await batch.commit();
    return { orderId, orderNumber, total };
  } catch (err) {
    handleFirestoreError(err, OperationType.WRITE, `orders/${orderId}`);
  }
}

export async function submitAppointment(input: {
  visitType: VisitType;
  customerName: string;
  phone: string;
  city: string;
  address: string;
  preferredDate: string;
  preferredTime: string;
  notes: string;
}): Promise<{ id: string; referenceCode: string }> {
  const id = generateSafeId('apt');
  const referenceCode = generateReferenceCode('APT');
  const path = `appointments/${id}`;
  try {
    await setDoc(doc(db, 'appointments', id), {
      referenceCode,
      visitType: input.visitType,
      customerName: input.customerName.trim(),
      phone: normalizeJordanPhone(input.phone),
      city: input.city.trim(),
      address: input.address.trim(),
      preferredDate: input.preferredDate.trim(),
      preferredTime: input.preferredTime.trim(),
      notes: input.notes.trim(),
      status: 'NEW',
      internalNote: '',
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
    return { id, referenceCode };
  } catch (err) {
    handleFirestoreError(err, OperationType.CREATE, path);
  }
}

export async function submitCustomRequest(input: {
  customerName: string;
  phone: string;
  city: string;
  furnitureType: string;
  description: string;
  dimensions: string;
  budgetRange: string;
  referenceImageUrl: string;
}): Promise<{ id: string; referenceCode: string }> {
  const id = generateSafeId('cst');
  const referenceCode = generateReferenceCode('CST');
  const path = `customRequests/${id}`;
  const safeImg = sanitizeImageUrl(input.referenceImageUrl);
  try {
    await setDoc(doc(db, 'customRequests', id), {
      referenceCode,
      customerName: input.customerName.trim(),
      phone: normalizeJordanPhone(input.phone),
      city: input.city.trim(),
      furnitureType: input.furnitureType.trim(),
      description: input.description.trim(),
      dimensions: input.dimensions.trim(),
      budgetRange: input.budgetRange.trim(),
      referenceImageUrl: safeImg,
      status: 'NEW',
      estimatedQuote: 0,
      internalNote: '',
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
    return { id, referenceCode };
  } catch (err) {
    handleFirestoreError(err, OperationType.CREATE, path);
  }
}

export type StorageUploadFolder = 'products' | 'categories' | 'homepage' | 'custom-requests';

const ALLOWED_IMAGE_MIME = new Set([
  'image/jpeg',
  'image/jpg',
  'image/png',
  'image/webp',
  'image/avif',
]);

export function describeStorageError(err: unknown, isAr: boolean): string {
  const code =
    typeof err === 'object' && err !== null && 'code' in err
      ? String((err as { code: unknown }).code)
      : '';
  if (code === 'storage/unauthorized') {
    return isAr
      ? 'لا توجد صلاحية رفع في Firebase Storage. يرجى نشر ملف storage.rules في وحدة تحكم Firebase Storage.'
      : 'Firebase Storage denied upload (storage/unauthorized). Publish storage.rules in Firebase Console → Storage → Rules.';
  }
  if (code === 'storage/bucket-not-found' || code === 'storage/no-default-bucket') {
    return isAr
      ? 'خدمة Firebase Storage غير مفعّلة بعد في المشروع. يرجى تفعيل Storage من Firebase Console.'
      : 'Firebase Storage is not initialized for this project yet. Enable Storage in Firebase Console.';
  }
  if (code === 'storage/unknown') {
    return isAr
      ? 'خدمة رفع الملفات إلى Firebase Storage غير متاحة على الخطة المجانية. يمكنك لصق رابط صورة مباشر (https://) أو الاختيار من مكتبة الصور بدلاً من ذلك.'
      : 'Firebase Storage file upload is unavailable on the free Spark plan (storage/unknown). Paste a direct https:// image URL or choose from the Workshop Library instead.';
  }
  if (code === 'storage/retry-limit-exceeded') {
    return isAr
      ? 'انتهت مهلة الاتصال بخدمة Firebase Storage. تحقق من الإنترنت وإعدادات Storage.'
      : 'Firebase Storage upload timed out. Check network and Storage activation.';
  }
  if (err instanceof Error && err.message) {
    return err.message;
  }
  return isAr ? 'تعذر رفع الصورة إلى Firebase Storage.' : 'Failed to upload image to Firebase Storage.';
}

export async function uploadImageToStorage(
  file: File,
  folder: StorageUploadFolder,
): Promise<string> {
  if (!ALLOWED_IMAGE_MIME.has(file.type.toLowerCase())) {
    throw new Error('Only JPG, PNG, WebP, or AVIF images are allowed.');
  }
  if (file.size > 5 * 1024 * 1024) {
    throw new Error('Image size must be under 5 MB.');
  }
  const safeName = file.name.replace(/[^a-zA-Z0-9._-]/g, '_').slice(0, 60);
  const storageRef = ref(storage, `${folder}/${Date.now()}_${Math.random().toString(36).slice(2, 6)}_${safeName}`);
  await uploadBytes(storageRef, file, { contentType: file.type });
  return getDownloadURL(storageRef);
}

export async function deleteImageFromStorage(url: string): Promise<void> {
  const trimmed = (url || '').trim();
  if (!trimmed.includes('firebasestorage.googleapis.com')) return;
  try {
    const fileRef = ref(storage, trimmed);
    await deleteObject(fileRef);
  } catch (err) {
    // Do not block document deletion if the remote blob was already removed
    console.warn('Storage delete skipped:', err);
  }
}

// ------------------------------------------------------------------
// Admin Authorization Check
// ------------------------------------------------------------------

export async function checkIsUserAdmin(uid: string, email: string | null, emailVerified: boolean): Promise<boolean> {
  if (!emailVerified) return false;
  if (email && email.toLowerCase() === BOOTSTRAPPED_ADMIN_EMAIL.toLowerCase()) {
    return true;
  }
  try {
    const snap = await getDoc(doc(db, 'adminUsers', uid));
    return snap.exists();
  } catch {
    return false;
  }
}

// ------------------------------------------------------------------
// Admin Reads
// ------------------------------------------------------------------

export async function fetchAllProductsAdmin(): Promise<Product[]> {
  const path = 'products';
  try {
    const q = query(collection(db, path), limit(200));
    const snap = await getDocs(q);
    return snap.docs.map((d) => ({ id: d.id, ...(d.data() as Omit<Product, 'id'>) }));
  } catch (err) {
    handleFirestoreError(err, OperationType.LIST, path);
  }
}

export async function fetchAllOrdersAdmin(): Promise<OrderRecord[]> {
  const path = 'orders';
  try {
    const q = query(collection(db, path), orderBy('createdAt', 'desc'), limit(200));
    const snap = await getDocs(q);
    return snap.docs.map((d) => ({ id: d.id, ...(d.data() as Omit<OrderRecord, 'id'>) }));
  } catch (err) {
    handleFirestoreError(err, OperationType.LIST, path);
  }
}

export async function fetchOrderItemsAdmin(orderId: string): Promise<OrderItemRecord[]> {
  const path = 'orderItems';
  try {
    const q = query(
      collection(db, path),
      where('orderId', '==', orderId),
      limit(100),
    );
    const snap = await getDocs(q);
    return snap.docs.map((d) => ({ id: d.id, ...(d.data() as Omit<OrderItemRecord, 'id'>) }));
  } catch (err) {
    handleFirestoreError(err, OperationType.LIST, path);
  }
}

export async function fetchAllAppointmentsAdmin(): Promise<AppointmentRecord[]> {
  const path = 'appointments';
  try {
    const q = query(collection(db, path), orderBy('createdAt', 'desc'), limit(200));
    const snap = await getDocs(q);
    return snap.docs.map((d) => ({ id: d.id, ...(d.data() as Omit<AppointmentRecord, 'id'>) }));
  } catch (err) {
    handleFirestoreError(err, OperationType.LIST, path);
  }
}

export async function fetchAllCustomRequestsAdmin(): Promise<CustomRequestRecord[]> {
  const path = 'customRequests';
  try {
    const q = query(collection(db, path), orderBy('createdAt', 'desc'), limit(200));
    const snap = await getDocs(q);
    return snap.docs.map((d) => ({ id: d.id, ...(d.data() as Omit<CustomRequestRecord, 'id'>) }));
  } catch (err) {
    handleFirestoreError(err, OperationType.LIST, path);
  }
}

export async function fetchAllCustomersAdmin(): Promise<CustomerRecord[]> {
  const path = 'customers';
  try {
    const q = query(collection(db, path), orderBy('createdAt', 'desc'), limit(200));
    const snap = await getDocs(q);
    return snap.docs.map((d) => ({ id: d.id, ...(d.data() as Omit<CustomerRecord, 'id'>) }));
  } catch (err) {
    handleFirestoreError(err, OperationType.LIST, path);
  }
}

export async function fetchAdminUsers(): Promise<AdminUserRecord[]> {
  const path = 'adminUsers';
  try {
    const q = query(collection(db, path), limit(50));
    const snap = await getDocs(q);
    return snap.docs.map((d) => ({ id: d.id, ...(d.data() as Omit<AdminUserRecord, 'id'>) }));
  } catch (err) {
    handleFirestoreError(err, OperationType.LIST, path);
  }
}

// ------------------------------------------------------------------
// Admin Writes (Guarded Seeding, CRUD, Atomic Status Sync)
// ------------------------------------------------------------------

export async function seedDemoCatalog(): Promise<{ categories: number; products: number }> {
  try {
    // Batch 1: Ready-to-buy Categories + Store Settings (merge preserves existing records)
    const catBatch = writeBatch(db);
    for (const cat of DEMO_CATEGORIES) {
      catBatch.set(
        doc(db, 'categories', cat.id),
        {
          slug: cat.slug,
          nameAr: cat.nameAr,
          nameEn: cat.nameEn,
          descriptionAr: cat.descriptionAr,
          descriptionEn: cat.descriptionEn,
          imageUrl: sanitizeImageUrl(cat.imageUrl),
          artworkKey: cat.artworkKey,
          sortOrder: cat.sortOrder,
          isActive: cat.isActive,
          isDemo: true,
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        },
        { merge: true },
      );
    }
    catBatch.set(
      doc(db, 'storeSettings', 'public'),
      {
        ...DEFAULT_STORE_SETTINGS,
        updatedAt: serverTimestamp(),
      },
      { merge: true },
    );
    await catBatch.commit();

    // Batch 2: Ready-to-buy Products (separate batch so Firestore rules exists(category) passes!)
    const prodBatch = writeBatch(db);
    for (const p of DEMO_PRODUCTS) {
      prodBatch.set(
        doc(db, 'products', p.id),
        {
          sku: p.sku,
          nameAr: p.nameAr,
          nameEn: p.nameEn,
          descriptionAr: p.descriptionAr,
          descriptionEn: p.descriptionEn,
          price: p.price,
          compareAtPrice: p.compareAtPrice,
          categoryId: p.categoryId,
          categoryNameAr: p.categoryNameAr,
          categoryNameEn: p.categoryNameEn,
          images: p.images.map(sanitizeImageUrl).filter(Boolean),
          artworkKey: p.artworkKey,
          colors: p.colors,
          materialsAr: p.materialsAr,
          materialsEn: p.materialsEn,
          dimensions: p.dimensions,
          leadTimeAr: p.leadTimeAr,
          leadTimeEn: p.leadTimeEn,
          stock: p.stock,
          isFeatured: p.isFeatured,
          isActive: p.isActive,
          isDemo: true,
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        },
        { merge: true },
      );
    }
    await prodBatch.commit();

    return { categories: DEMO_CATEGORIES.length, products: DEMO_PRODUCTS.length };
  } catch (err) {
    handleFirestoreError(err, OperationType.WRITE, 'categories/products');
  }
}

export async function saveProductAdmin(
  productId: string | null,
  data: Omit<Product, 'id' | 'createdAt' | 'updatedAt'>,
): Promise<string> {
  const id = productId || generateSafeId('prod');
  const path = `products/${id}`;
  const cleanPayload = {
    sku: data.sku.trim().toUpperCase().replace(/[^A-Z0-9-]/g, '').slice(0, 64),
    nameAr: data.nameAr.trim().slice(0, 160),
    nameEn: data.nameEn.trim().slice(0, 160),
    descriptionAr: data.descriptionAr.trim().slice(0, 2000),
    descriptionEn: data.descriptionEn.trim().slice(0, 2000),
    price: Number(data.price),
    compareAtPrice: Number(data.compareAtPrice || 0),
    categoryId: data.categoryId,
    categoryNameAr: data.categoryNameAr.trim().slice(0, 100),
    categoryNameEn: data.categoryNameEn.trim().slice(0, 100),
    images: data.images.map(sanitizeImageUrl).filter(Boolean).slice(0, 8),
    artworkKey: (data.artworkKey || 'coffee-table').slice(0, 64),
    colors: data.colors.filter(Boolean).slice(0, 12),
    materialsAr: data.materialsAr.trim().slice(0, 300),
    materialsEn: data.materialsEn.trim().slice(0, 300),
    dimensions: data.dimensions.trim().slice(0, 160),
    leadTimeAr: data.leadTimeAr.trim().slice(0, 120),
    leadTimeEn: data.leadTimeEn.trim().slice(0, 120),
    stock: Math.max(0, Math.floor(Number(data.stock || 0))),
    isFeatured: Boolean(data.isFeatured),
    isActive: Boolean(data.isActive),
    isDemo: Boolean(data.isDemo),
  };

  try {
    if (productId) {
      await updateDoc(doc(db, 'products', id), {
        ...cleanPayload,
        updatedAt: serverTimestamp(),
      });
    } else {
      await setDoc(doc(db, 'products', id), {
        ...cleanPayload,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    }
    return id;
  } catch (err) {
    handleFirestoreError(err, productId ? OperationType.UPDATE : OperationType.CREATE, path);
  }
}

export async function toggleProductActiveAdmin(productId: string, isActive: boolean): Promise<void> {
  const path = `products/${productId}`;
  try {
    await updateDoc(doc(db, 'products', productId), {
      isActive,
      updatedAt: serverTimestamp(),
    });
  } catch (err) {
    handleFirestoreError(err, OperationType.UPDATE, path);
  }
}

export async function toggleProductFeaturedAdmin(productId: string, isFeatured: boolean): Promise<void> {
  const path = `products/${productId}`;
  try {
    await updateDoc(doc(db, 'products', productId), {
      isFeatured,
      updatedAt: serverTimestamp(),
    });
  } catch (err) {
    handleFirestoreError(err, OperationType.UPDATE, path);
  }
}

export async function deleteProductAdmin(productId: string): Promise<void> {
  const path = `products/${productId}`;
  try {
    await deleteDoc(doc(db, 'products', productId));
  } catch (err) {
    handleFirestoreError(err, OperationType.DELETE, path);
  }
}

export async function saveCategoryAdmin(
  categoryId: string | null,
  data: Omit<Category, 'id' | 'createdAt' | 'updatedAt'>,
): Promise<string> {
  const id = categoryId || generateSafeId('cat');
  const path = `categories/${id}`;
  const payload = {
    slug: data.slug.trim().toLowerCase().replace(/[^a-z0-9-]/g, '').slice(0, 64),
    nameAr: data.nameAr.trim().slice(0, 100),
    nameEn: data.nameEn.trim().slice(0, 100),
    descriptionAr: data.descriptionAr.trim().slice(0, 400),
    descriptionEn: data.descriptionEn.trim().slice(0, 400),
    imageUrl: sanitizeImageUrl(data.imageUrl),
    artworkKey: (data.artworkKey || 'coffee-table').slice(0, 64),
    sortOrder: Number(data.sortOrder || 0),
    isActive: Boolean(data.isActive),
    isDemo: Boolean(data.isDemo),
  };
  try {
    if (categoryId) {
      await updateDoc(doc(db, 'categories', id), {
        ...payload,
        updatedAt: serverTimestamp(),
      });
    } else {
      await setDoc(doc(db, 'categories', id), {
        ...payload,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    }
    return id;
  } catch (err) {
    handleFirestoreError(err, categoryId ? OperationType.UPDATE : OperationType.CREATE, path);
  }
}

export async function toggleCategoryActiveAdmin(categoryId: string, isActive: boolean): Promise<void> {
  const path = `categories/${categoryId}`;
  try {
    await updateDoc(doc(db, 'categories', categoryId), {
      isActive,
      updatedAt: serverTimestamp(),
    });
  } catch (err) {
    handleFirestoreError(err, OperationType.UPDATE, path);
  }
}

export async function updateCategorySortOrderAdmin(categoryId: string, sortOrder: number): Promise<void> {
  const path = `categories/${categoryId}`;
  try {
    await updateDoc(doc(db, 'categories', categoryId), {
      sortOrder: Math.max(0, Math.min(1000, Math.floor(sortOrder))),
      updatedAt: serverTimestamp(),
    });
  } catch (err) {
    handleFirestoreError(err, OperationType.UPDATE, path);
  }
}

export async function deleteCategoryAdmin(categoryId: string): Promise<void> {
  try {
    await deleteDoc(doc(db, 'categories', categoryId));
  } catch (err) {
    handleFirestoreError(err, OperationType.DELETE, `categories/${categoryId}`);
  }
}

export async function updateOrderStatusAdmin(
  order: OrderRecord,
  nextStatus: OrderStatus,
  noteAr: string,
  noteEn: string,
): Promise<StatusHistoryEntry[]> {
  const entry: StatusHistoryEntry = {
    status: nextStatus,
    at: new Date().toISOString(),
    noteAr: noteAr.trim().slice(0, 300),
    noteEn: noteEn.trim().slice(0, 300),
  };
  const updatedHistory = [...(order.statusHistory || []), entry].slice(-25);

  const batch = writeBatch(db);
  batch.update(doc(db, 'orders', order.id), {
    status: nextStatus,
    statusHistory: updatedHistory,
    updatedAt: serverTimestamp(),
  });
  batch.update(doc(db, 'orderTracking', order.trackingId), {
    status: nextStatus,
    statusHistory: updatedHistory,
    updatedAt: serverTimestamp(),
  });

  try {
    await batch.commit();
    return updatedHistory;
  } catch (err) {
    handleFirestoreError(err, OperationType.UPDATE, `orders/${order.id}`);
  }
}

export async function updateAppointmentAdmin(
  id: string,
  data: {
    status: AppointmentStatus;
    preferredDate: string;
    preferredTime: string;
    internalNote: string;
  },
): Promise<void> {
  try {
    await updateDoc(doc(db, 'appointments', id), {
      status: data.status,
      preferredDate: data.preferredDate.trim().slice(0, 40),
      preferredTime: data.preferredTime.trim().slice(0, 40),
      internalNote: data.internalNote.trim().slice(0, 800),
      updatedAt: serverTimestamp(),
    });
  } catch (err) {
    handleFirestoreError(err, OperationType.UPDATE, `appointments/${id}`);
  }
}

export async function updateCustomRequestAdmin(
  id: string,
  data: {
    status: CustomRequestStatus;
    estimatedQuote: number;
    internalNote: string;
  },
): Promise<void> {
  try {
    await updateDoc(doc(db, 'customRequests', id), {
      status: data.status,
      estimatedQuote: Math.max(0, Number(data.estimatedQuote || 0)),
      internalNote: data.internalNote.trim().slice(0, 1000),
      updatedAt: serverTimestamp(),
    });
  } catch (err) {
    handleFirestoreError(err, OperationType.UPDATE, `customRequests/${id}`);
  }
}

export async function saveStoreSettingsAdmin(settings: StoreSettings): Promise<void> {
  try {
    await setDoc(doc(db, 'storeSettings', 'public'), {
      storeNameAr: settings.storeNameAr.trim().slice(0, 120),
      storeNameEn: settings.storeNameEn.trim().slice(0, 120),
      phone: settings.phone.trim().slice(0, 40),
      whatsapp: settings.whatsapp.trim().slice(0, 40),
      email: settings.email.trim().slice(0, 160),
      addressAr: settings.addressAr.trim().slice(0, 300),
      addressEn: settings.addressEn.trim().slice(0, 300),
      hoursAr: settings.hoursAr.trim().slice(0, 200),
      hoursEn: settings.hoursEn.trim().slice(0, 200),
      deliveryFee: Math.max(0, Number(settings.deliveryFee || 0)),
      freeDeliveryThreshold: Math.max(0, Number(settings.freeDeliveryThreshold || 0)),
      deliveryNoteAr: settings.deliveryNoteAr.trim().slice(0, 400),
      deliveryNoteEn: settings.deliveryNoteEn.trim().slice(0, 400),
      heroTitleAr: settings.heroTitleAr.trim().slice(0, 200),
      heroTitleEn: settings.heroTitleEn.trim().slice(0, 200),
      heroSubtitleAr: settings.heroSubtitleAr.trim().slice(0, 500),
      heroSubtitleEn: settings.heroSubtitleEn.trim().slice(0, 500),
      establishedYear: (settings.establishedYear || '2006').trim().slice(0, 12),
      facebookUrl: sanitizeExternalUrl(settings.facebookUrl || ''),
      instagramUrl: sanitizeExternalUrl(settings.instagramUrl || ''),
      tiktokUrl: sanitizeExternalUrl(settings.tiktokUrl || ''),
      footerNoteAr: (settings.footerNoteAr || '').trim().slice(0, 400),
      footerNoteEn: (settings.footerNoteEn || '').trim().slice(0, 400),
      updatedAt: serverTimestamp(),
    });
  } catch (err) {
    handleFirestoreError(err, OperationType.WRITE, 'storeSettings/public');
  }
}

export async function saveHomepageContentAdmin(content: HomepageContent): Promise<void> {
  try {
    await setDoc(doc(db, 'storeSettings', 'homepage'), {
      heroTitleAr: content.heroTitleAr.trim().slice(0, 200),
      heroTitleEn: content.heroTitleEn.trim().slice(0, 200),
      heroSubtitleAr: content.heroSubtitleAr.trim().slice(0, 500),
      heroSubtitleEn: content.heroSubtitleEn.trim().slice(0, 500),
      heroImageUrl: sanitizeImageUrl(content.heroImageUrl),
      heroPrimaryBtnAr: content.heroPrimaryBtnAr.trim().slice(0, 80),
      heroPrimaryBtnEn: content.heroPrimaryBtnEn.trim().slice(0, 80),
      heroPrimaryTarget: content.heroPrimaryTarget,
      heroSecondaryBtnAr: content.heroSecondaryBtnAr.trim().slice(0, 80),
      heroSecondaryBtnEn: content.heroSecondaryBtnEn.trim().slice(0, 80),
      heroSecondaryTarget: content.heroSecondaryTarget,
      customSectionEyebrowAr: content.customSectionEyebrowAr.trim().slice(0, 160),
      customSectionEyebrowEn: content.customSectionEyebrowEn.trim().slice(0, 160),
      customSectionTitleAr: content.customSectionTitleAr.trim().slice(0, 160),
      customSectionTitleEn: content.customSectionTitleEn.trim().slice(0, 160),
      customSectionDescAr: content.customSectionDescAr.trim().slice(0, 800),
      customSectionDescEn: content.customSectionDescEn.trim().slice(0, 800),
      customSectionImageUrl: sanitizeImageUrl(content.customSectionImageUrl),
      readySectionEyebrowAr: content.readySectionEyebrowAr.trim().slice(0, 160),
      readySectionEyebrowEn: content.readySectionEyebrowEn.trim().slice(0, 160),
      readySectionTitleAr: content.readySectionTitleAr.trim().slice(0, 160),
      readySectionTitleEn: content.readySectionTitleEn.trim().slice(0, 160),
      readySectionDescAr: content.readySectionDescAr.trim().slice(0, 800),
      readySectionDescEn: content.readySectionDescEn.trim().slice(0, 800),
      promoBannerEnabled: Boolean(content.promoBannerEnabled),
      promoBannerTitleAr: content.promoBannerTitleAr.trim().slice(0, 160),
      promoBannerTitleEn: content.promoBannerTitleEn.trim().slice(0, 160),
      promoBannerDescAr: content.promoBannerDescAr.trim().slice(0, 500),
      promoBannerDescEn: content.promoBannerDescEn.trim().slice(0, 500),
      promoBannerImageUrl: sanitizeImageUrl(content.promoBannerImageUrl),
      promoBannerBtnAr: content.promoBannerBtnAr.trim().slice(0, 80),
      promoBannerBtnEn: content.promoBannerBtnEn.trim().slice(0, 80),
      promoBannerTarget: content.promoBannerTarget,
      aboutEyebrowAr: content.aboutEyebrowAr.trim().slice(0, 160),
      aboutEyebrowEn: content.aboutEyebrowEn.trim().slice(0, 160),
      aboutTitleAr: content.aboutTitleAr.trim().slice(0, 200),
      aboutTitleEn: content.aboutTitleEn.trim().slice(0, 200),
      aboutDescAr: content.aboutDescAr.trim().slice(0, 1200),
      aboutDescEn: content.aboutDescEn.trim().slice(0, 1200),
      aboutImageUrl: sanitizeImageUrl(content.aboutImageUrl),
      qualityEyebrowAr: (content.qualityEyebrowAr || '').trim().slice(0, 160),
      qualityEyebrowEn: (content.qualityEyebrowEn || '').trim().slice(0, 160),
      qualityTitleAr: (content.qualityTitleAr || '').trim().slice(0, 200),
      qualityTitleEn: (content.qualityTitleEn || '').trim().slice(0, 200),
      qualityDescAr: (content.qualityDescAr || '').trim().slice(0, 1200),
      qualityDescEn: (content.qualityDescEn || '').trim().slice(0, 1200),
      qualityImageUrl: sanitizeImageUrl(content.qualityImageUrl || ''),
      contactStripTitleAr: content.contactStripTitleAr.trim().slice(0, 200),
      contactStripTitleEn: content.contactStripTitleEn.trim().slice(0, 200),
      contactStripDescAr: content.contactStripDescAr.trim().slice(0, 400),
      contactStripDescEn: content.contactStripDescEn.trim().slice(0, 400),
      updatedAt: serverTimestamp(),
    });
  } catch (err) {
    handleFirestoreError(err, OperationType.WRITE, 'storeSettings/homepage');
  }
}

export async function addAdminUserRecord(input: {
  uid: string;
  email: string;
  displayName: string;
  role: 'SUPER_ADMIN' | 'ADMIN';
}): Promise<void> {
  const uid = input.uid.trim();
  try {
    await setDoc(doc(db, 'adminUsers', uid), {
      email: input.email.trim().slice(0, 160),
      displayName: input.displayName.trim().slice(0, 120),
      role: input.role,
      addedBy: auth.currentUser?.uid || 'system',
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
  } catch (err) {
    handleFirestoreError(err, OperationType.CREATE, `adminUsers/${uid}`);
  }
}

export async function removeAdminUserRecord(uid: string): Promise<void> {
  try {
    await deleteDoc(doc(db, 'adminUsers', uid));
  } catch (err) {
    handleFirestoreError(err, OperationType.DELETE, `adminUsers/${uid}`);
  }
}
