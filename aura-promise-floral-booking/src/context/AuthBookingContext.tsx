import React, { createContext, useContext, useState, useEffect } from 'react';
import { 
  onAuthStateChanged,
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
  signOut,
  User as FirebaseUser,
  updateProfile
} from 'firebase/auth';
import { 
  collection,
  query,
  where,
  onSnapshot,
  addDoc,
  doc,
  updateDoc,
  deleteDoc,
  serverTimestamp
} from 'firebase/firestore';
import { auth, db, handleFirestoreError, OperationType, testConnection } from '../lib/firebase';
import { Booking, BookingStatus, BridalPackage } from '../types';

// Custom generated asset imports (Vite resolved)
import weddingShootImg from '../assets/images/wedding_shoot_1781612910468.jpg';
import weddingSetupImg from '../assets/images/wedding_setup_1781612935869.jpg';

// Structured available packages matching wedding/bridal photography & floral bouquets
export const PACKAGES: BridalPackage[] = [
  {
    id: 'pkg-1',
    name: 'Romantic Pink-Tulle Gown & Garden Photography Shoot',
    chName: '浪漫微醺粉紗花園外景攝影合約',
    price: 36800,
    description: '含 1 套粉白手工浪漫澎裙婚紗租借、4小時戶外莊園花藝攝影契約、專業精緻雙人彩妝師造型、及精修 30 張浪漫底片電子檔。',
    duration: '1 日拍攝行程 (約 8 小時)',
    rating: 4.9,
    image: weddingShootImg,
    tags: ['粉系外拍', '手工禮服', '人氣款']
  },
  {
    id: 'pkg-2',
    name: 'Blush Gold & Crystal Ceremony Hall Setup Contract',
    chName: '夢幻粉白香檳金證婚禮堂佈置契約',
    price: 52000,
    description: '高奢法式拱門造景、柔粉天絲垂墜拉紗、晶瑩水晶吊燈及金色燭台佈置。包含現場專業花藝總監、婚宴進退場佈撤等完整規約。',
    duration: '現場限時高空佈置規限',
    rating: 5.0,
    image: weddingSetupImg,
    tags: ['禮堂佈置', '花藝造景', '輕奢高質']
  },
  {
    id: 'pkg-3',
    name: 'Blush Pink French Bridal Rose Bouquet Design',
    chName: '法式愛戀粉白玫瑰新娘捧花合約',
    price: 66000,
    description: '挑選進口奧斯汀粉玫瑰、白雪牡丹、尤加利葉純手工綁製精緻捧花。附合約防偽證書與頂級手工訂製精緻防塵玻璃罩組合。',
    duration: '專車限時低溫配送',
    rating: 4.8,
    image: 'https://images.unsplash.com/photo-1561181286-d3fee7d55364?auto=format&fit=crop&q=80&w=800',
    tags: ['新娘捧花', '純手工製', '低溫配送']
  },
  {
    id: 'pkg-4',
    name: 'Classic Candlelight Pink Studio Booking Package',
    chName: '經典粉漾法式燭光棚內雙人婚紗預定',
    price: 45000,
    description: '法式唯美復古棚景、多層次粉色花藝造景背景，一對一專業攝影團隊及整體造型合約，享受極致優雅的浪漫攝影時光。',
    duration: '室內極致體驗約 6 小時',
    rating: 4.7,
    image: 'https://images.unsplash.com/photo-1519741497674-611481863552?auto=format&fit=crop&q=80&w=800',
    tags: ['棚內拍攝', '極致浪漫', '含妝髮']
  }
];

interface AuthBookingContextType {
  currentUser: any | null;
  loading: boolean;
  bookings: Booking[];
  isFirebaseActive: boolean;
  errorMsg: string | null;
  registerUser: (email: string, password: string, name: string) => Promise<any>;
  loginUser: (email: string, password: string) => Promise<any>;
  logoutUser: () => Promise<void>;
  createBooking: (bookingInput: Omit<Booking, 'id' | 'userId' | 'status' | 'createdAt' | 'updatedAt'>) => Promise<void>;
  updateBookingParams: (bookingId: string, updatedFields: Partial<Booking>) => Promise<void>;
  cancelBooking: (bookingId: string) => Promise<void>;
  deleteBookingPermanently: (bookingId: string) => Promise<void>;
  clearError: () => void;
  setError: (msg: string) => void;
}

const AuthBookingContext = createContext<AuthBookingContextType | undefined>(undefined);

export const useAuthBooking = () => {
  const context = useContext(AuthBookingContext);
  if (!context) throw new Error('useAuthBooking must be used within an AuthBookingProvider');
  return context;
};

export const AuthBookingProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [currentUser, setCurrentUser] = useState<any | null>(null);
  const [isFirebaseActive, setIsFirebaseActive] = useState<boolean>(true);
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  // Fallback storage engines
  const getFallbackBookings = (userId: string): Booking[] => {
    try {
      const stored = localStorage.getItem(`bookings_${userId}`);
      return stored ? JSON.parse(stored) : [];
    } catch {
      return [];
    }
  };

  const saveFallbackBookings = (userId: string, updatedList: Booking[]) => {
    try {
      localStorage.setItem(`bookings_${userId}`, JSON.stringify(updatedList));
      setBookings(updatedList);
    } catch (e) {
      console.error('LocalStorage write failed:', e);
    }
  };

  const getFallbackUsers = () => {
    try {
      const stored = localStorage.getItem('users_database');
      return stored ? JSON.parse(stored) : {};
    } catch {
      return {};
    }
  };

  const saveFallbackUser = (userObj: any) => {
    try {
      const users = getFallbackUsers();
      users[userObj.uid] = userObj;
      localStorage.setItem('users_database', JSON.stringify(users));
    } catch (e) {
      console.error('LocalStorage user save failed:', e);
    }
  };

  // Check state on mount
  useEffect(() => {
    let unsubscribeSnap: (() => void) | null = null;

    // First test core connection
    testConnection().then((ok) => {
      setIsFirebaseActive(ok);
      
      const unsubscribeAuth = onAuthStateChanged(auth, (user) => {
        if (user) {
          const formattedUser = {
            uid: user.uid,
            email: user.email,
            displayName: user.displayName || user.email?.split('@')[0] || '顧客',
            isAnonymous: user.isAnonymous
          };
          setCurrentUser(formattedUser);

          if (ok) {
            // Subscribe to Firestore changes securely
            const pathForBooking = 'bookings';
            const q = query(
              collection(db, pathForBooking), 
              where('userId', '==', user.uid)
            );

            // Mandatory onSnapshot callback pattern according to guidelines
            unsubscribeSnap = onSnapshot(q, (snapshot) => {
              const loadedList: Booking[] = [];
              snapshot.forEach((docSnap) => {
                const data = docSnap.data();
                loadedList.push({
                  id: docSnap.id,
                  ...data
                } as Booking);
              });
              // Sort by date created
              loadedList.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
              setBookings(loadedList);
              setLoading(false);
            }, (error) => {
              // Mandated JSON error reporting fallback
              handleFirestoreError(error, OperationType.LIST, pathForBooking);
            });
          } else {
            // Locally load from LocalStorage
            const localRecords = getFallbackBookings(user.uid);
            setBookings(localRecords);
            setLoading(false);
          }
        } else {
          // Check local persistence for offline login state if Firebase offline
          const lastActiveId = localStorage.getItem('last_active_user_id');
          if (!ok && lastActiveId) {
            const users = getFallbackUsers();
            if (users[lastActiveId]) {
              setCurrentUser(users[lastActiveId]);
              const localRecords = getFallbackBookings(lastActiveId);
              setBookings(localRecords);
              setLoading(false);
              return;
            }
          }
          setCurrentUser(null);
          setBookings([]);
          setLoading(false);
        }
      });

      return () => {
        unsubscribeAuth();
        if (unsubscribeSnap) unsubscribeSnap();
      };
    });
  }, []);

  // Helper clear error
  const clearError = () => setErrorMsg(null);
  const setError = (msg: string) => setErrorMsg(msg);

  // Authentication Helpers
  const registerUser = async (email: string, password: string, name: string) => {
    setLoading(true);
    clearError();
    try {
      if (isFirebaseActive) {
        const uCred = await createUserWithEmailAndPassword(auth, email, password);
        await updateProfile(uCred.user, { displayName: name });
        const formattedUser = {
          uid: uCred.user.uid,
          email: uCred.user.email,
          displayName: name,
          isAnonymous: false
        };
        // Save fallback copy as well
        saveFallbackUser(formattedUser);
        setCurrentUser(formattedUser);
        setLoading(false);
        return formattedUser;
      } else {
        // Fallback Simulated Creation
        const fallbackUid = 'local_' + Math.random().toString(36).substr(2, 9);
        const newUser = {
          uid: fallbackUid,
          email,
          displayName: name,
          isAnonymous: false
        };
        saveFallbackUser(newUser);
        localStorage.setItem('last_active_user_id', fallbackUid);
        setCurrentUser(newUser);
        setBookings([]);
        setLoading(false);
        return newUser;
      }
    } catch (e: any) {
      console.error('Registration failed:', e);
      setErrorMsg(e.message || '註冊失敗，請重試。');
      setLoading(false);
      throw e;
    }
  };

  const loginUser = async (email: string, password: string) => {
    setLoading(true);
    clearError();
    try {
      if (isFirebaseActive) {
        const uCred = await signInWithEmailAndPassword(auth, email, password);
        const formattedUser = {
          uid: uCred.user.uid,
          email: uCred.user.email,
          displayName: uCred.user.displayName || email.split('@')[0] || '顧客',
          isAnonymous: false
        };
        saveFallbackUser(formattedUser);
        setCurrentUser(formattedUser);
        setLoading(false);
        return formattedUser;
      } else {
        // Fallback user matching
        const users = getFallbackUsers();
        const found = Object.values(users).find((u: any) => u.email === email) as any;
        if (found) {
          localStorage.setItem('last_active_user_id', found.uid);
          setCurrentUser(found);
          setBookings(getFallbackBookings(found.uid));
          setLoading(false);
          return found;
        } else {
          throw new Error('帳號或密碼錯誤，或是未於此沙盒瀏覽器註冊過。請先行註冊。');
        }
      }
    } catch (e: any) {
      console.error('Login failed:', e);
      setErrorMsg(e.message || '登入失敗，請確認郵件及密碼。');
      setLoading(false);
      throw e;
    }
  };

  const logoutUser = async () => {
    setLoading(true);
    try {
      if (isFirebaseActive) {
        await signOut(auth);
      }
      localStorage.removeItem('last_active_user_id');
      setCurrentUser(null);
      setBookings([]);
      setLoading(false);
    } catch (e: any) {
      console.error('Sign out failed:', e);
      setErrorMsg('登出發生錯誤。');
      setLoading(false);
    }
  };

  // Create booking contract
  const createBooking = async (input: Omit<Booking, 'id' | 'userId' | 'status' | 'createdAt' | 'updatedAt'>) => {
    if (!currentUser) throw new Error('請先登入系統才能完成預約契約簽訂');
    setLoading(true);
    clearError();
    
    const timestampStr = new Date().toISOString();
    const mockId = 'bkg_' + Math.random().toString(36).substr(2, 9);
    
    const bookingPayload: Booking = {
      ...input,
      id: mockId,
      userId: currentUser.uid,
      status: BookingStatus.PENDING,
      createdAt: timestampStr,
      updatedAt: timestampStr
    };

    if (isFirebaseActive) {
      const pathForWrite = 'bookings';
      try {
        await addDoc(collection(db, pathForWrite), {
          userId: bookingPayload.userId,
          ordererName: bookingPayload.ordererName,
          phone: bookingPayload.phone,
          email: bookingPayload.email,
          pickupDate: bookingPayload.pickupDate,
          pickupTime: bookingPayload.pickupTime,
          paymentCategory: bookingPayload.paymentCategory,
          packageName: bookingPayload.packageName,
          price: bookingPayload.price,
          status: BookingStatus.PENDING,
          notes: bookingPayload.notes || '',
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp()
        });
      } catch (error) {
        // Required robust wrapper
        handleFirestoreError(error, OperationType.CREATE, pathForWrite);
      } finally {
        setLoading(false);
      }
    } else {
      // Local list
      const updatedList = [bookingPayload, ...bookings];
      saveFallbackBookings(currentUser.uid, updatedList);
      setLoading(false);
    }
  };

  // Update dynamic contract fields
  const updateBookingParams = async (bookingId: string, updatedFields: Partial<Booking>) => {
    if (!currentUser) throw new Error('請先登入');
    setLoading(true);
    clearError();

    const timestampStr = new Date().toISOString();

    if (isFirebaseActive) {
      const pathForUpdate = `bookings/${bookingId}`;
      try {
        const docRef = doc(db, 'bookings', bookingId);
        
        // Form final parameters securely
        const finalParams: Record<string, any> = {
          updatedAt: serverTimestamp()
        };
        // Safely extract allowed fields
        if (updatedFields.ordererName !== undefined) finalParams.ordererName = updatedFields.ordererName;
        if (updatedFields.phone !== undefined) finalParams.phone = updatedFields.phone;
        if (updatedFields.pickupDate !== undefined) finalParams.pickupDate = updatedFields.pickupDate;
        if (updatedFields.pickupTime !== undefined) finalParams.pickupTime = updatedFields.pickupTime;
        if (updatedFields.paymentCategory !== undefined) finalParams.paymentCategory = updatedFields.paymentCategory;
        if (updatedFields.email !== undefined) finalParams.email = updatedFields.email;
        if (updatedFields.notes !== undefined) finalParams.notes = updatedFields.notes;
        if (updatedFields.status !== undefined) finalParams.status = updatedFields.status;

        await updateDoc(docRef, finalParams);
      } catch (error) {
        handleFirestoreError(error, OperationType.UPDATE, pathForUpdate);
      } finally {
        setLoading(false);
      }
    } else {
      const updatedList = bookings.map((b) => {
        if (b.id === bookingId) {
          return {
            ...b,
            ...updatedFields,
            updatedAt: timestampStr
          };
        }
        return b;
      });
      saveFallbackBookings(currentUser.uid, updatedList);
      setLoading(false);
    }
  };

  // Cancel booking contract (set status to COMPLETED/CANCELLED or remove if pending)
  const cancelBooking = async (bookingId: string) => {
    await updateBookingParams(bookingId, { status: BookingStatus.COMPLETED });
  };

  // Permanently delete a pending booking contract
  const deleteBookingPermanently = async (bookingId: string) => {
    if (!currentUser) throw new Error('請先登入');
    setLoading(true);
    clearError();

    if (isFirebaseActive) {
      const pathForDelete = `bookings/${bookingId}`;
      try {
        await deleteDoc(doc(db, 'bookings', bookingId));
      } catch (error) {
        handleFirestoreError(error, OperationType.DELETE, pathForDelete);
      } finally {
        setLoading(false);
      }
    } else {
      const updatedList = bookings.filter((b) => b.id !== bookingId);
      saveFallbackBookings(currentUser.uid, updatedList);
      setLoading(false);
    }
  };

  return (
    <AuthBookingContext.Provider
      value={{
        currentUser,
        loading,
        bookings,
        isFirebaseActive,
        errorMsg,
        registerUser,
        loginUser,
        logoutUser,
        createBooking,
        updateBookingParams,
        cancelBooking,
        deleteBookingPermanently,
        clearError,
        setError
      }}
    >
      {children}
    </AuthBookingContext.Provider>
  );
};
