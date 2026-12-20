import { initializeApp } from 'firebase/app';
import { getAuth, GoogleAuthProvider } from 'firebase/auth';
import {
  collection,
  deleteDoc,
  doc,
  getDoc,
  getDocFromServer,
  getDocs,
  getFirestore,
  limit,
  orderBy,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
  where,
  writeBatch,
} from 'firebase/firestore';
import firebaseConfig from '../../firebase-applet-config.json';
import {
  DEFAULT_SITE_CONTENT,
  DELETED_DEFAULT_PRODUCT_IDS,
  INITIAL_PRODUCTS,
} from '../data/seedData';
import {
  CartItem,
  ChatThread,
  FeedbackItem,
  generateOrderNumber,
  Order,
  OrderItem,
  OrderStatus,
  PaymentRecord,
  PaymentStatus,
  Product,
  SiteContent,
  slugify,
  UserProfile,
} from '../types';

const app = initializeApp(firebaseConfig);
export const db = getFirestore(app, firebaseConfig.firestoreDatabaseId);
export const auth = getAuth(app);
export const googleProvider = new GoogleAuthProvider();
googleProvider.setCustomParameters({ prompt: 'select_account' });

export enum OperationType {
  CREATE = 'create',
  UPDATE = 'update',
  DELETE = 'delete',
  LIST = 'list',
  GET = 'get',
  WRITE = 'write',
}

export interface FirestoreErrorInfo {
  error: string;
  operationType: OperationType;
  path: string | null;
  authInfo: {
    userId?: string | null;
    email?: string | null;
    emailVerified?: boolean | null;
    isAnonymous?: boolean | null;
    tenantId?: string | null;
    providerInfo?: {
      providerId?: string | null;
      email?: string | null;
    }[];
  };
}

export function handleFirestoreError(
  error: unknown,
  operationType: OperationType,
  path: string | null
): never {
  const errInfo: FirestoreErrorInfo = {
    error: error instanceof Error ? error.message : String(error),
    authInfo: {
      userId: auth.currentUser?.uid,
      email: auth.currentUser?.email,
      emailVerified: auth.currentUser?.emailVerified,
      isAnonymous: auth.currentUser?.isAnonymous,
      tenantId: auth.currentUser?.tenantId,
      providerInfo:
        auth.currentUser?.providerData?.map((provider) => ({
          providerId: provider.providerId,
          email: provider.email,
        })) || [],
    },
    operationType,
    path,
  };
  console.error('Firestore Error: ', JSON.stringify(errInfo));
  throw new Error(JSON.stringify(errInfo));
}

// Startup connection check (non-blocking)
export async function testConnection(): Promise<void> {
  try {
    await getDocFromServer(doc(db, 'test', 'connection'));
  } catch (error) {
    if (error instanceof Error && error.message.includes('the client is offline')) {
      console.error('Please check your Firebase configuration.');
    }
  }
}

testConnection();

// Ensure user profile exists on sign-in
export async function syncUserProfile(
  uid: string,
  name: string,
  email: string,
  whatsapp?: string
): Promise<UserProfile> {
  const path = `users/${uid}`;
  try {
    const userRef = doc(db, 'users', uid);
    const snap = await getDoc(userRef);
    if (!snap.exists()) {
      const payload = {
        uid,
        name: name.trim().slice(0, 120) || 'Mahasiswa StudyKit',
        email: email.trim().slice(0, 160),
        whatsapp: (whatsapp || '').trim().slice(0, 25),
        role: 'customer' as const,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      };
      await setDoc(userRef, payload);
      return {
        uid: payload.uid,
        name: payload.name,
        email: payload.email,
        whatsapp: payload.whatsapp,
        role: 'customer',
      };
    }
    const existing = snap.data() as UserProfile;
    if (whatsapp && whatsapp.trim() && whatsapp.trim() !== existing.whatsapp) {
      await updateDoc(userRef, {
        name: name.trim().slice(0, 120) || existing.name,
        whatsapp: whatsapp.trim().slice(0, 25),
        updatedAt: serverTimestamp(),
      });
      return { ...existing, name: name.trim() || existing.name, whatsapp: whatsapp.trim() };
    }
    return existing;
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

export async function checkAdminMembership(uid: string): Promise<boolean> {
  const path = `admins/${uid}`;
  try {
    const snap = await getDoc(doc(db, 'admins', uid));
    return snap.exists();
  } catch {
    return false;
  }
}

// Fetch public catalog products (one-time read bounded)
export async function fetchProductsFromDB(): Promise<Product[]> {
  const path = 'products';
  try {
    const q = query(collection(db, path), orderBy('createdAt', 'desc'), limit(100));
    const snap = await getDocs(q);
    return snap.docs.map((d) => ({ ...(d.data() as Product), id: d.id }));
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

// Fetch public site content
export async function fetchSiteContentFromDB(): Promise<SiteContent | null> {
  const path = 'siteContent/main';
  try {
    const snap = await getDoc(doc(db, 'siteContent', 'main'));
    if (!snap.exists()) return null;
    return snap.data() as SiteContent;
  } catch (error) {
    handleFirestoreError(error, OperationType.GET, path);
  }
}

// Admin one-click seed initial products & siteContent (guarded explicitly by user action)
export async function seedInitialStoreData(): Promise<{ productsAdded: number; contentSeeded: boolean }> {
  const batch = writeBatch(db);
  let productsAdded = 0;

  try {
    const existingSnap = await getDocs(query(collection(db, 'products'), limit(50)));
    const existingIds = new Set(existingSnap.docs.map((d) => d.id));

    for (const product of INITIAL_PRODUCTS) {
      if (!existingIds.has(product.id)) {
        const ref = doc(db, 'products', product.id);
        const docPayload: Record<string, unknown> = {
          id: product.id,
          name: product.name,
          slug: product.slug,
          category: product.category,
          price: product.price,
          shortDescription: product.shortDescription,
          description: product.description,
          benefits: product.benefits,
          fileFormat: product.fileFormat,
          howToUse: product.howToUse,
          digitalFileUrl: product.digitalFileUrl,
          imageUrl: product.imageUrl,
          isBestSeller: product.isBestSeller,
          isNewest: product.isNewest,
          isFeatured: product.isFeatured,
          active: product.active,
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        };
        if (typeof product.originalPrice === 'number') {
          docPayload.originalPrice = product.originalPrice;
        }
        if (product.mockupVariant) {
          docPayload.mockupVariant = product.mockupVariant;
        }
        if (product.isCustomOrder) {
          docPayload.isCustomOrder = true;
        }
        batch.set(ref, docPayload);
        productsAdded++;
      }
    }

    const contentRef = doc(db, 'siteContent', 'main');
    const contentSnap = await getDoc(contentRef);
    let contentSeeded = false;
    if (!contentSnap.exists()) {
      batch.set(contentRef, {
        ...DEFAULT_SITE_CONTENT,
        updatedAt: serverTimestamp(),
      });
      contentSeeded = true;
    }

    if (productsAdded > 0 || contentSeeded) {
      await batch.commit();
    }
    return { productsAdded, contentSeeded };
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, 'products');
  }
}

// Admin sync helper: update default product prices/copy, add new custom products, delete removed defaults
export async function syncCatalogDefaultsToDB(): Promise<{
  updated: number;
  added: number;
  deleted: number;
}> {
  const batch = writeBatch(db);
  let updated = 0;
  let added = 0;
  let deleted = 0;

  try {
    const existingSnap = await getDocs(query(collection(db, 'products'), limit(100)));
    const existingMap = new Map(existingSnap.docs.map((d) => [d.id, d.data()]));

    for (const product of INITIAL_PRODUCTS) {
      const ref = doc(db, 'products', product.id);
      const existingData = existingMap.get(product.id);
      const docPayload: Record<string, unknown> = {
        id: product.id,
        name: product.name,
        slug: product.slug,
        category: product.category,
        price: product.price,
        shortDescription: product.shortDescription,
        description: product.description,
        benefits: product.benefits,
        fileFormat: product.fileFormat,
        howToUse: product.howToUse,
        digitalFileUrl: product.digitalFileUrl,
        imageUrl: product.imageUrl,
        isCustomOrder: Boolean(product.isCustomOrder),
        isBestSeller: product.isBestSeller,
        isNewest: product.isNewest,
        isFeatured: product.isFeatured,
        active: product.active,
        updatedAt: serverTimestamp(),
      };
      if (typeof product.originalPrice === 'number') {
        docPayload.originalPrice = product.originalPrice;
      }
      if (product.mockupVariant) {
        docPayload.mockupVariant = product.mockupVariant;
      }

      if (existingData) {
        docPayload.createdAt = existingData.createdAt || serverTimestamp();
        batch.set(ref, docPayload);
        updated++;
      } else {
        docPayload.createdAt = serverTimestamp();
        batch.set(ref, docPayload);
        added++;
      }
    }

    for (const delId of DELETED_DEFAULT_PRODUCT_IDS) {
      if (existingMap.has(delId)) {
        batch.delete(doc(db, 'products', delId));
        deleted++;
      }
    }

    if (updated > 0 || added > 0 || deleted > 0) {
      await batch.commit();
    }
    return { updated, added, deleted };
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, 'products');
  }
}

// Create Order + Order Items + Payment Record atomically
export async function createCustomerOrder(params: {
  userId: string;
  customerName: string;
  customerEmail: string;
  customerWhatsapp: string;
  paymentMethod: string;
  customerNote: string;
  items: CartItem[];
}): Promise<Order> {
  const orderRef = doc(collection(db, 'orders'));
  const orderId = orderRef.id;
  const orderNumber = generateOrderNumber();

  const cleanName = params.customerName.trim().slice(0, 120);
  const cleanEmail = params.customerEmail.trim().slice(0, 160);
  const cleanWhatsapp = params.customerWhatsapp.trim().slice(0, 25);
  const cleanMethod = params.paymentMethod.trim().slice(0, 80);
  const cleanNote = params.customerNote.trim().slice(0, 2000);

  const itemCount = params.items.reduce((sum, item) => sum + Math.max(1, Math.floor(item.quantity)), 0);
  const subtotal = params.items.reduce((sum, item) => sum + item.product.price * item.quantity, 0);
  const itemsSummary = params.items
    .map((item) => `${item.product.name} (${item.quantity}x)`)
    .join(', ')
    .slice(0, 600);

  const batch = writeBatch(db);

  const orderData = {
    orderNumber,
    userId: params.userId,
    customerName: cleanName,
    customerEmail: cleanEmail,
    customerWhatsapp: cleanWhatsapp,
    itemsSummary,
    itemCount,
    subtotal,
    totalAmount: subtotal,
    paymentMethod: cleanMethod,
    paymentStatus: 'Belum Dibayar' as PaymentStatus,
    status: 'Menunggu Pembayaran' as OrderStatus,
    paymentProofRef: '',
    customerNote: cleanNote,
    adminNote: '',
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  };

  batch.set(orderRef, orderData);

  for (const item of params.items) {
    const itemRef = doc(collection(db, 'orders', orderId, 'items'));
    const safeProductId = item.product.id.replace(/[^a-zA-Z0-9_\-]/g, '-').slice(0, 128);
    batch.set(itemRef, {
      orderId,
      userId: params.userId,
      productId: safeProductId,
      productName: item.product.name.slice(0, 160),
      category: item.product.category.slice(0, 80),
      unitPrice: Number(item.product.price) || 0,
      quantity: Math.max(1, Math.min(50, Math.floor(item.quantity))),
      lineTotal: Number(item.product.price) * Math.max(1, Math.floor(item.quantity)),
      fileFormat: item.product.fileFormat.slice(0, 160),
      digitalFileUrl: (item.product.digitalFileUrl || '').slice(0, 1000),
      imageUrl: (item.product.imageUrl || '').slice(0, 300000),
      createdAt: serverTimestamp(),
    });
  }

  const paymentRef = doc(collection(db, 'payments'));
  batch.set(paymentRef, {
    orderId,
    orderNumber,
    userId: params.userId,
    customerName: cleanName,
    amount: subtotal,
    method: cleanMethod,
    status: 'Belum Dibayar' as PaymentStatus,
    proofRef: '',
    verifiedBy: '',
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  });

  // Update customer whatsapp/name profile in same batch? Keep separate safe call so checkout doesn't break if profile didn't change
  try {
    await batch.commit();
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, `orders/${orderId}`);
  }

  // Softly update profile whatsapp if empty/changed
  try {
    await syncUserProfile(params.userId, cleanName, cleanEmail, cleanWhatsapp);
  } catch {
    // Non-blocking
  }

  return {
    id: orderId,
    ...orderData,
    createdAt: new Date(),
    updatedAt: new Date(),
  };
}

// Fetch order items subcollection (scoped for customer rules compliance)
export async function fetchOrderItems(orderId: string, ownerUid?: string): Promise<OrderItem[]> {
  const path = `orders/${orderId}/items`;
  try {
    const ref = collection(db, 'orders', orderId, 'items');
    const q = ownerUid
      ? query(ref, where('userId', '==', ownerUid), limit(50))
      : query(ref, limit(50));
    const snap = await getDocs(q);
    return snap.docs.map((d) => ({ ...(d.data() as OrderItem), id: d.id }));
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

// Fetch payments for an order
export async function fetchOrderPayment(orderId: string, ownerUid?: string): Promise<PaymentRecord | null> {
  const path = 'payments';
  try {
    const q = ownerUid
      ? query(collection(db, path), where('orderId', '==', orderId), where('userId', '==', ownerUid), limit(1))
      : query(collection(db, path), where('orderId', '==', orderId), limit(1));
    const snap = await getDocs(q);
    if (snap.empty) return null;
    return { ...(snap.docs[0].data() as PaymentRecord), id: snap.docs[0].id };
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

// Customer submits simulated payment proof reference
export async function submitCustomerPaymentProof(
  orderId: string,
  ownerUid: string,
  proofRef: string
): Promise<void> {
  const cleanRef = proofRef.trim().slice(0, 500);
  if (cleanRef.length < 3) {
    throw new Error('Masukkan minimal 3 karakter referensi pembayaran simulasi.');
  }
  const path = `orders/${orderId}`;
  try {
    const batch = writeBatch(db);
    batch.update(doc(db, 'orders', orderId), {
      status: 'Menunggu Verifikasi' as OrderStatus,
      paymentStatus: 'Menunggu Verifikasi' as PaymentStatus,
      paymentProofRef: cleanRef,
      updatedAt: serverTimestamp(),
    });

    const payment = await fetchOrderPayment(orderId, ownerUid);
    if (payment) {
      batch.update(doc(db, 'payments', payment.id), {
        status: 'Menunggu Verifikasi' as PaymentStatus,
        proofRef: cleanRef,
        updatedAt: serverTimestamp(),
      });
    }
    await batch.commit();
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

// Customer cancels own unpaid order
export async function cancelCustomerOrder(orderId: string): Promise<void> {
  const path = `orders/${orderId}`;
  try {
    await updateDoc(doc(db, 'orders', orderId), {
      status: 'Dibatalkan' as OrderStatus,
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

// Admin updates order status, payment status, and admin note (also syncs payment record)
export async function adminUpdateOrder(
  orderId: string,
  updates: {
    status: OrderStatus;
    paymentStatus: PaymentStatus;
    adminNote: string;
  },
  adminEmail: string
): Promise<void> {
  const path = `orders/${orderId}`;
  try {
    const batch = writeBatch(db);
    batch.update(doc(db, 'orders', orderId), {
      status: updates.status,
      paymentStatus: updates.paymentStatus,
      adminNote: updates.adminNote.trim().slice(0, 500),
      updatedAt: serverTimestamp(),
    });

    const payment = await fetchOrderPayment(orderId);
    if (payment) {
      batch.update(doc(db, 'payments', payment.id), {
        status: updates.paymentStatus,
        verifiedBy:
          updates.paymentStatus === 'Terverifikasi' || updates.paymentStatus === 'Ditolak'
            ? adminEmail.slice(0, 160)
            : payment.verifiedBy,
        updatedAt: serverTimestamp(),
      });
    }
    await batch.commit();
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

// Admin Product CRUD
export async function saveProductToDB(
  productData: Omit<Product, 'createdAt' | 'updatedAt'>,
  isNew: boolean
): Promise<void> {
  const id = (productData.id || `sk-${Date.now()}`).replace(/[^a-zA-Z0-9_\-]/g, '-').slice(0, 128);
  const path = `products/${id}`;
  const payload: Record<string, unknown> = {
    id,
    name: productData.name.trim().slice(0, 160),
    slug: (productData.slug || slugify(productData.name)).slice(0, 180),
    category: productData.category,
    price: Math.max(0, Number(productData.price) || 0),
    shortDescription: productData.shortDescription.trim().slice(0, 280),
    description: productData.description.trim().slice(0, 4000),
    benefits: productData.benefits
      .map((b) => b.trim().slice(0, 200))
      .filter(Boolean)
      .slice(0, 10),
    fileFormat: productData.fileFormat.trim().slice(0, 160),
    howToUse: productData.howToUse.trim().slice(0, 2000),
    digitalFileUrl: (productData.digitalFileUrl || '').trim().slice(0, 1000),
    imageUrl: (productData.imageUrl || '').slice(0, 300000),
    isCustomOrder: Boolean(productData.isCustomOrder),
    isBestSeller: Boolean(productData.isBestSeller),
    isNewest: Boolean(productData.isNewest),
    isFeatured: Boolean(productData.isFeatured),
    active: Boolean(productData.active),
    updatedAt: serverTimestamp(),
  };

  if (typeof productData.originalPrice === 'number' && productData.originalPrice > 0) {
    payload.originalPrice = productData.originalPrice;
  }
  if (productData.mockupVariant) {
    payload.mockupVariant = productData.mockupVariant.slice(0, 60);
  }

  try {
    const ref = doc(db, 'products', id);
    if (isNew) {
      payload.createdAt = serverTimestamp();
      await setDoc(ref, payload);
    } else {
      await updateDoc(ref, payload);
    }
  } catch (error) {
    handleFirestoreError(error, isNew ? OperationType.CREATE : OperationType.UPDATE, path);
  }
}

export async function deleteProductFromDB(productId: string): Promise<void> {
  const path = `products/${productId}`;
  try {
    await deleteDoc(doc(db, 'products', productId));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

// Admin Site Content save
export async function saveSiteContentToDB(content: SiteContent): Promise<void> {
  const path = 'siteContent/main';
  try {
    await setDoc(doc(db, 'siteContent', 'main'), {
      bannerTitle: content.bannerTitle.trim().slice(0, 160),
      bannerSubtitle: content.bannerSubtitle.trim().slice(0, 360),
      promoNotice: content.promoNotice.trim().slice(0, 200),
      promoEnabled: Boolean(content.promoEnabled),
      storeName: content.storeName.trim().slice(0, 80),
      storeTagline: content.storeTagline.trim().slice(0, 160),
      storeSlogan: content.storeSlogan.trim().slice(0, 200),
      aboutTitle: content.aboutTitle.trim().slice(0, 160),
      aboutBody: content.aboutBody.trim().slice(0, 2500),
      contactEmail: content.contactEmail.trim().slice(0, 160),
      contactWhatsapp: content.contactWhatsapp.trim().slice(0, 25),
      instagramHandle: content.instagramHandle.trim().slice(0, 80),
      tiktokHandle: content.tiktokHandle.trim().slice(0, 80),
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

// Admin Fetch Customers list
export async function fetchAllCustomersFromDB(): Promise<UserProfile[]> {
  const path = 'users';
  try {
    const q = query(collection(db, path), orderBy('createdAt', 'desc'), limit(200));
    const snap = await getDocs(q);
    return snap.docs.map((d) => d.data() as UserProfile);
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

// Public customer feedbacks (non-PII reviews)
export async function fetchFeedbacksFromDB(): Promise<FeedbackItem[]> {
  const path = 'feedbacks';
  try {
    const q = query(collection(db, path), orderBy('createdAt', 'desc'), limit(30));
    const snap = await getDocs(q);
    return snap.docs.map((d) => ({ ...(d.data() as FeedbackItem), id: d.id }));
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

export async function createFeedbackInDB(params: {
  userId: string;
  name: string;
  role: string;
  rating: number;
  message: string;
}): Promise<FeedbackItem> {
  const ref = doc(collection(db, 'feedbacks'));
  const payload = {
    userId: params.userId,
    name: params.name.trim().slice(0, 80),
    role: params.role.trim().slice(0, 100),
    rating: Math.max(1, Math.min(5, Math.round(params.rating))),
    message: params.message.trim().slice(0, 600),
    createdAt: serverTimestamp(),
  };
  try {
    await setDoc(ref, payload);
    return {
      id: ref.id,
      userId: payload.userId,
      name: payload.name,
      role: payload.role,
      rating: payload.rating,
      message: payload.message,
      createdAt: new Date(),
    };
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, `feedbacks/${ref.id}`);
  }
}

export async function deleteFeedbackFromDB(feedbackId: string): Promise<void> {
  const path = `feedbacks/${feedbackId}`;
  try {
    await deleteDoc(doc(db, 'feedbacks', feedbackId));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

// --- Real-Time Customer-to-Admin Custom Order Chat ---
export function buildChatId(userId: string, productId: string): string {
  const cleanUid = userId.replace(/[^a-zA-Z0-9_\-]/g, '').slice(0, 48);
  const cleanPid = productId.replace(/[^a-zA-Z0-9_\-]/g, '-').slice(0, 72);
  return `${cleanUid}_${cleanPid}`.slice(0, 128);
}

export async function sendCustomerChatMessage(params: {
  userId: string;
  customerName: string;
  customerEmail: string;
  productId: string;
  productName: string;
  text: string;
}): Promise<string> {
  const cleanText = params.text.trim().slice(0, 1500);
  if (!cleanText) throw new Error('Pesan tidak boleh kosong.');

  const safeProductId = params.productId.replace(/[^a-zA-Z0-9_\-]/g, '-').slice(0, 128) || 'custom-umum';
  const chatId = buildChatId(params.userId, safeProductId);
  const chatRef = doc(db, 'chats', chatId);
  const msgRef = doc(collection(db, 'chats', chatId, 'messages'));

  try {
    const existingSnap = await getDoc(chatRef);
    const batch = writeBatch(db);
    const preview = cleanText.slice(0, 1000);
    const cleanName = params.customerName.trim().slice(0, 120) || 'Pelanggan';
    const cleanEmail = params.customerEmail.trim().slice(0, 160);
    const cleanProdName = params.productName.trim().slice(0, 160) || 'Layanan Custom';

    if (!existingSnap.exists()) {
      batch.set(chatRef, {
        id: chatId,
        userId: params.userId,
        customerName: cleanName,
        customerEmail: cleanEmail,
        productId: safeProductId,
        productName: cleanProdName,
        lastMessage: preview,
        lastSender: 'customer',
        unreadByAdmin: true,
        unreadByCustomer: false,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    } else {
      batch.update(chatRef, {
        lastMessage: preview,
        lastSender: 'customer',
        unreadByAdmin: true,
        unreadByCustomer: false,
        updatedAt: serverTimestamp(),
      });
    }

    batch.set(msgRef, {
      chatId,
      senderId: params.userId,
      senderName: cleanName,
      senderRole: 'customer',
      text: cleanText,
      createdAt: serverTimestamp(),
    });

    await batch.commit();
    return chatId;
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, `chats/${chatId}`);
  }
}

export async function sendAdminChatMessage(params: {
  thread: ChatThread;
  adminUid: string;
  adminName: string;
  text: string;
}): Promise<void> {
  const cleanText = params.text.trim().slice(0, 1500);
  if (!cleanText) throw new Error('Balasan tidak boleh kosong.');

  const chatRef = doc(db, 'chats', params.thread.id);
  const msgRef = doc(collection(db, 'chats', params.thread.id, 'messages'));

  try {
    const batch = writeBatch(db);
    batch.update(chatRef, {
      lastMessage: cleanText.slice(0, 1000),
      lastSender: 'admin',
      unreadByAdmin: false,
      unreadByCustomer: true,
      updatedAt: serverTimestamp(),
    });
    batch.set(msgRef, {
      chatId: params.thread.id,
      senderId: params.adminUid,
      senderName: params.adminName.trim().slice(0, 120) || 'Admin StudyKit',
      senderRole: 'admin',
      text: cleanText,
      createdAt: serverTimestamp(),
    });
    await batch.commit();
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, `chats/${params.thread.id}`);
  }
}

export async function markChatReadByAdmin(chatId: string): Promise<void> {
  try {
    await updateDoc(doc(db, 'chats', chatId), {
      unreadByAdmin: false,
      updatedAt: serverTimestamp(),
    });
  } catch {
    // Non-blocking read receipt
  }
}

export async function markChatReadByCustomer(chatId: string): Promise<void> {
  try {
    await updateDoc(doc(db, 'chats', chatId), {
      unreadByCustomer: false,
      updatedAt: serverTimestamp(),
    });
  } catch {
    // Non-blocking read receipt
  }
}

// Compress uploaded image safely for Firestore storage (< 200KB data URI)
export function compressImageToDataUrl(file: File, maxWidth = 680, quality = 0.78): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      const img = new Image();
      img.onload = () => {
        const scale = img.width > maxWidth ? maxWidth / img.width : 1;
        const canvas = document.createElement('canvas');
        canvas.width = Math.round(img.width * scale);
        canvas.height = Math.round(img.height * scale);
        const ctx = canvas.getContext('2d');
        if (!ctx) return reject(new Error('Canvas tidak tersedia.'));
        ctx.fillStyle = '#FFFFFF';
        ctx.fillRect(0, 0, canvas.width, canvas.height);
        ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
        const dataUrl = canvas.toDataURL('image/jpeg', quality);
        if (dataUrl.length > 290000) {
          resolve(canvas.toDataURL('image/jpeg', 0.55));
        } else {
          resolve(dataUrl);
        }
      };
      img.onerror = () => reject(new Error('Format gambar tidak valid.'));
      img.src = reader.result as string;
    };
    reader.onerror = () => reject(new Error('Gagal membaca file gambar.'));
    reader.readAsDataURL(file);
  });
}

// Export orders array to UTF-8 CSV download
export function exportOrdersToCSV(orders: Order[]): void {
  const headers = [
    'Nomor Pesanan',
    'Tanggal Pemesanan',
    'Nama Pelanggan',
    'Email',
    'WhatsApp',
    'Produk',
    'Jumlah Item',
    'Total Pembayaran (IDR)',
    'Metode Pembayaran',
    'Status Pembayaran',
    'Status Pesanan',
    'Referensi Bukti',
    'Catatan Pelanggan',
    'Catatan Admin',
  ];

  const escapeCsv = (value: unknown) => {
    const str = String(value ?? '').replace(/"/g, '""');
    return `"${str}"`;
  };

  const rows = orders.map((order) => {
    const created =
      order.createdAt && typeof order.createdAt === 'object' && 'toDate' in order.createdAt
        ? order.createdAt.toDate().toISOString()
        : order.createdAt instanceof Date
        ? order.createdAt.toISOString()
        : '';
    return [
      order.orderNumber,
      created,
      order.customerName,
      order.customerEmail,
      order.customerWhatsapp,
      order.itemsSummary,
      order.itemCount,
      order.totalAmount,
      order.paymentMethod,
      order.paymentStatus,
      order.status,
      order.paymentProofRef,
      order.customerNote,
      order.adminNote,
    ]
      .map(escapeCsv)
      .join(',');
  });

  const csvContent = '\uFEFF' + [headers.map(escapeCsv).join(','), ...rows].join('\r\n');
  const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = `studykit-laporan-pesanan-${new Date().toISOString().slice(0, 10)}.csv`;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}
