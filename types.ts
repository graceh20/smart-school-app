// types.ts

// --- User & Auth Types ---
export type SchoolUserRole = 'student' | 'teacher' | 'head_of_department' | 'canteen_seller' | 'deputy_headteacher';

export interface User {
  name: string;
  studentId: string;
  class?: string;
  stream?: string;
  schoolId?: string;
  role: 'student' | 'superadmin' | SchoolUserRole;
  password?: string;
  avatarUrl?: string;
  contactNumber?: string;
  email?: string;
  bio?: string;
  mustChangePassword?: boolean;
  dateOfBirth?: string;
  address?: string;
  shopId?: string; // For canteen_seller
}

export interface AdminUser {
  id: string;
  name: string;
  email: string;
  role: 'headteacher' | 'uneb_admin';
  assignedSchoolIds: string[];
  password: string;
  avatarUrl?: string;
  contactNumber?: string;
  bio?: string;
}


// --- School & Module Types ---
export interface School {
  id: string;
  name: string;
  address: string;
  modules: { moduleId: string; status: 'assigned' | 'active' | 'published' }[];
  isHomePagePublished?: boolean;
}

export interface Module {
  id: string;
  name: string;
  description: string;
  isAssignable: boolean;
}

// --- Smart Admission & UNEB Types ---
export interface ExtractedUnebSlipData {
    yearAndLevel: string;
    studentName: string;
    indexNumber: string;
    schoolName: string;
    schoolAddress: string;
    entryCode: string;
    dateOfBirth: string;
    subjects: { name: string; grade: string }[];
    aggregate: string;
    result: string;
}

export interface UnebPassSlip {
  indexNo: string;
  name: string;
  year: string;
  schoolCode: string;
  subjects: { name: string; grade: string }[];
}

export interface UnebResultEntry {
    indexNo: string;
    name: string;
    subject: string;
    grade: string;
    year: string;
    schoolCode: string;
}

export interface AdmissionSettings {
    schoolId: string;
    automaticAdmission: boolean;
    defaultClass: string;
    studentIdPrefix: string;
    admissionFee: number;
}

export interface CompletedAdmission {
    id: string;
    data: UnebPassSlip | ExtractedUnebSlipData;
    status: 'under_review' | 'approved' | 'rejected';
    timestamp: number;
}

// --- E-Wallet Types ---
export type TransactionType = 'top-up' | 'payment' | 'withdrawal' | 'fee_payment' | 'admission_fee_payment' | 'disbursement' | 'allowance' | 'bursary_credit' | 'service_fee_credit';
export type TopUpMethod = 'mobile_money' | 'card' | 'bank_transfer' | 'system_credit';
export type WithdrawalMethod = 'mobile_money' | 'bank_transfer';

export interface EWallet {
  userId: string;
  balance: number;
  currency: 'UGX';
  pin?: string; // Should be hashed in a real app
}

export interface EWalletTransaction {
  id: string;
  walletUserId: string;
  type: TransactionType;
  amount: number;
  description: string;
  status: 'pending' | 'completed' | 'failed' | 'cancelled';
  timestamp: number;
  recipient?: string;
  method?: TopUpMethod | 'e-wallet';
  feeId?: string;
  orderId?: string;
}

export interface SchoolFee {
    id: string;
    schoolId: string;
    title: string;
    description: string;
    amount: number;
    dueDate: number;
    payments: { [studentId: string]: { transactionId: string, paidAt: number } };
}

export interface ParentalControlSettings {
    userId: string;
    dailySpendingLimit?: number;
    weeklySpendingLimit?: number;
    blockedMerchants?: string[];
}

export interface PinResetRequest {
    id: string;
    userId: string;
    userName: string;
    schoolId?: string;
    userRole: User['role'] | AdminUser['role'];
    timestamp: number;
    status: 'pending' | 'completed';
}


// --- Social Hub, Groups, Messages ---
export interface Group {
  id: string;
  name: string;
  description: string;
  logoUrl: string;
  bannerUrl?: string;
  adminId: string;
  memberIds: string[];
  settings: {
    onlyAdminsCanMessage: boolean;
  };
}

export interface GroupPost {
  id: string;
  groupId: string;
  authorId: string;
  authorName: string;
  authorAvatar?: string;
  content: string;
  imageUrl?: string;
  timestamp: number;
  reactions: Record<string, string[]>;
  replyTo?: {
    messageId: string;
    authorName: string;
    content: string;
  };
  isDeleted?: boolean;
}

export interface Story {
  id: string;
  userId: string;
  userName: string;
  userAvatar: string;
  imageUrl: string;
  content?: string;
  timestamp: number;
  expiresAt: number;
  reactions: Record<string, string[]>;
}

export interface ChatConversation {
  id: string;
  participantIds: string[];
  lastMessage: string;
  lastMessageTimestamp: number;
  lastMessageSenderId?: string;
  unreadCount: { [userId: string]: number };
}

export interface ChatMessage {
  id: string;
  conversationId: string;
  senderId: string;
  senderName: string;
  senderAvatar: string;
  content: string;
  timestamp: number;
  isSent: boolean;
  readBy?: string[];
  reactions?: Record<string, string[]>;
  replyTo?: {
    messageId: string;
    authorName: string;
    content: string;
  };
  isEdited?: boolean;
  isDeleted?: boolean;
  deletedFor?: string[];
  scheduledSendTime?: number;
}

export interface BroadcastChannel {
  id: string;
  schoolId: string;
  name: string;
  description: string;
  adminIds: string[];
}

export interface BroadcastMessage {
  id: string;
  channelId: string;
  authorId: string;
  authorName: string;
  authorAvatar: string;
  content: string;
  timestamp: number;
}

// --- General & System ---
export interface Notification {
  id: string;
  recipientId: string;
  title: string;
  message: string;
  timestamp: number;
  isRead: boolean;
}

export interface AuditLogEntry {
    id: string;
    timestamp: number;
    userId: string;
    userName: string;
    action: string;
    details: Record<string, any>;
    ipAddress: string;
}

export interface ConversationEntry {
  id: number | string;
  userQuery: string;
  aiResponse: string;
  timestamp: Date;
  feedback: 'up' | 'down' | null;
}

export interface SchoolClass {
  id: string;
  schoolId: string;
  name: string;
  streams: string[];
}


// --- Home Page Editor ---
export interface HomePageContent {
    schoolId: string;
    hero: {
        logoUrl: string;
        imageUrl: string;
        title: string;
        subtitle: string;
        buttonText: string;
    };
    welcome: {
        title: string;
        mainText: string;
        director: {
            imageUrl: string;
            name: string;
            title: string;
            quote: string;
        };
        coreValues: string[];
    };
    whyChooseUs: {
        title: string;
        items: { id: string; title: string; description: string }[];
    };
    campuses: {
        title: string;
        items: { id: string; imageUrl: string; name: string; description: string }[];
    };
    news: {
        title: string;
        items: { id: string; imageUrl: string; title: string; date: string; excerpt: string }[];
    };
}

// --- Smart ID Card ---
export interface CustomIdField {
    id: string;
    label: string;
    userProperty: keyof User;
}

export interface SmartIDSettings {
    schoolId: string;
    primaryColor: string;
    textColor: string;
    customFields: CustomIdField[];
    templateType: 'default' | 'custom';
}

export interface TemplateField {
  id: string;
  type: 'text' | 'photo' | 'qrcode' | 'static-text';
  x: number; // percentage
  y: number; // percentage
  width: number; // percentage
  height: number; // percentage
  userProperty?: keyof User;
  label?: string; // for static text or as a fallback
  fontSize: number;
  fontWeight: 'normal' | 'bold';
  textAlign: 'left' | 'center' | 'right';
  color: string;
}

export interface CustomIdTemplate {
  schoolId: string;
  frontBackground: string;
  backBackground: string;
  fields: TemplateField[];
}

// --- E-Canteen ---
export type PaymentMethod = 'e_wallet' | 'rfid' | 'nfc' | 'qr_code';

export interface CanteenSettings {
  schoolId: string;
  activePaymentMethod: PaymentMethod;
}

export interface CanteenMenuItem {
  id: string;
  shopId: string;
  categoryId: string;
  name: string;
  description: string;
  price: number;
  imageUrl: string;
  isAvailable: boolean;
}

export interface CanteenCategory {
  id: string;
  shopId: string;
  name: string;
  itemCount: number;
}

export interface CanteenShop {
  id: string;
  schoolId: string;
  name: string;
  description: string;
  ownerId?: string; // userId of the canteen_seller
}

export interface CanteenOrder {
  id: string;
  shopId: string;
  studentId: string;
  studentName: string;
  items: { itemId: string; name: string; quantity: number; price: number }[];
  totalAmount: number;
  status: 'pending' | 'preparing' | 'ready' | 'completed' | 'cancelled';
  timestamp: number;
  transactionId?: string;
}

export interface DecodedQrOrder {
    studentId: string;
    studentName: string; // This will be added after decoding from studentId
    shopId: string;
    totalAmount: number;
    cartItems: { itemId: string, name: string; quantity: number, price: number }[];
}

export interface Receipt {
    id: string;
    transactionId: string;
    orderId: string;
    userId: string; // The owner of this receipt
    timestamp: number;
    type: 'purchase' | 'sale';
    amount: number;
    description: string;
    partyName: string; // The other person/entity in the transaction
    items: { name: string; quantity: number; price: number }[];
}