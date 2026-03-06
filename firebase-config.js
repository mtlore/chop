// ========================================
// FIREBASE CONFIGURATION
// ========================================
// تعليمات الإعداد:
// 1. اذهب إلى https://firebase.google.com وأنشئ حسابًا
// 2. أنشئ مشروع جديد
// 3. أضف تطبيق ويب
// 4. انسخ بيانات الاتصال الخاصة بك أدناه
// 5. استبدل القيم بقيمك الخاصة

const firebaseConfig = {
  apiKey: "YOUR_API_KEY",
  authDomain: "YOUR_AUTH_DOMAIN",
  projectId: "YOUR_PROJECT_ID",
  storageBucket: "YOUR_STORAGE_BUCKET",
  messagingSenderId: "YOUR_MESSAGING_SENDER_ID",
  databaseURL: "YOUR_DATABASE_URL", // مهم: أضف عنوان قاعدة البيانات
  appId: "YOUR_APP_ID"
};

// ========================================
// FIREBASE INITIALIZATION
// ========================================

let firebaseInitialized = false;
let db = null;
let storage = null;

try {
  // Initialize Firebase
  firebase.initializeApp(firebaseConfig);
  
  // Get references to database and storage
  db = firebase.database();
  storage = firebase.storage();
  
  firebaseInitialized = true;
  console.log('✅ Firebase initialized successfully!');
} catch (error) {
  console.warn('⚠️ Firebase not configured yet. Please update firebase-config.js with your credentials.');
  console.warn('Firebase error:', error.message);
}

// ========================================
// DATABASE HELPER FUNCTIONS
// ========================================

// Upload image to Firebase Storage
async function uploadImage(file) {
  if (!firebaseInitialized) {
    console.error('Firebase not initialized');
    return null;
  }

  try {
    const fileName = `accounts/${Date.now()}_${file.name}`;
    const storageRef = storage.ref(fileName);
    const snapshot = await storageRef.put(file);
    const downloadURL = await snapshot.ref.getDownloadURL();
    return downloadURL;
  } catch (error) {
    console.error('Error uploading image:', error);
    return null;
  }
}

// Add account to database
async function addAccountToDatabase(account) {
  if (!firebaseInitialized) {
    console.error('Firebase not initialized');
    return null;
  }

  try {
    const accountsRef = db.ref('accounts');
    const newAccountRef = accountsRef.push();
    
    const accountData = {
      ...account,
      id: newAccountRef.key,
      createdAt: firebase.database.ServerValue.TIMESTAMP,
      updatedAt: firebase.database.ServerValue.TIMESTAMP
    };
    
    await newAccountRef.set(accountData);
    console.log('✅ Account added to database:', accountData.id);
    return accountData;
  } catch (error) {
    console.error('Error adding account:', error);
    throw error;
  }
}

// Get all approved accounts
function getAllApprovedAccounts(callback) {
  if (!firebaseInitialized) {
    console.error('Firebase not initialized');
    callback([]);
    return;
  }

  const accountsRef = db.ref('accounts').orderByChild('status').equalTo('approved');
  
  accountsRef.on('value', (snapshot) => {
    const accounts = [];
    snapshot.forEach((childSnapshot) => {
      accounts.push(childSnapshot.val());
    });
    callback(accounts);
  });
}

// Set up real-time listener for approved accounts
function setupRealtimeApprovedAccounts(callback) {
  if (!firebaseInitialized) {
    console.error('Firebase not initialized');
    callback([]);
    return;
  }

  const accountsRef = db.ref('accounts');
  
  accountsRef.on('value', (snapshot) => {
    const accounts = [];
    snapshot.forEach((childSnapshot) => {
      const account = childSnapshot.val();
      if (account.status === 'approved') {
        accounts.push(account);
      }
    });
    callback(accounts);
  });

  // Return unsubscribe function
  return () => accountsRef.off();
}

// Get all accounts (for admin)
function getAllAccounts(callback) {
  if (!firebaseInitialized) {
    console.error('Firebase not initialized');
    callback([]);
    return;
  }

  const accountsRef = db.ref('accounts');
  
  accountsRef.on('value', (snapshot) => {
    const accounts = [];
    snapshot.forEach((childSnapshot) => {
      accounts.push(childSnapshot.val());
    });
    callback(accounts);
  });
}

// Update account status
async function updateAccountStatus(accountId, status) {
  if (!firebaseInitialized) {
    console.error('Firebase not initialized');
    return;
  }

  try {
    await db.ref(`accounts/${accountId}`).update({
      status: status,
      updatedAt: firebase.database.ServerValue.TIMESTAMP
    });
    console.log('✅ Account status updated:', accountId, status);
  } catch (error) {
    console.error('Error updating account status:', error);
    throw error;
  }
}

// Delete account
async function deleteAccountFromDatabase(accountId) {
  if (!firebaseInitialized) {
    console.error('Firebase not initialized');
    return;
  }

  try {
    await db.ref(`accounts/${accountId}`).remove();
    console.log('✅ Account deleted:', accountId);
  } catch (error) {
    console.error('Error deleting account:', error);
    throw error;
  }
}

// Check if Firebase is initialized
function isFirebaseInitialized() {
  return firebaseInitialized;
}

// Get Firebase initialization status
function getFirebaseStatus() {
  return {
    initialized: firebaseInitialized,
    message: firebaseInitialized 
      ? '✅ Firebase متصل' 
      : '❌ Firebase غير متصل - يرجى تحديث firebase-config.js'
  };
}
