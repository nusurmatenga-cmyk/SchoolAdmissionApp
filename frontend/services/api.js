// frontend/services/api.js
// Centralized API communication service for AEMS
import AsyncStorage from '@react-native-async-storage/async-storage';
import { Platform, NativeModules } from 'react-native';

// Current active host IP for XAMPP Apache
const FALLBACK_IP = '10.77.48.230';
const XAMPP_PROJECT_PATH = '/School%20Admission%20matenga';
const APP_API_PATH = `${XAMPP_PROJECT_PATH}/schoolAdmissionApp/backend/api`;

const migrateApiUrl = (url) => url
  .replace('/aems/schoolAdmissionApp/backend/api', APP_API_PATH)
  .replace('/aems/backend/api', APP_API_PATH);

/**
 * Automatically detects the host IP of the machine running Metro/Apache.
 * On Web: uses window.location.hostname
 * On Expo Go (phone): extracts IP from Metro's bundle scriptURL
 */
export const getDetectedHost = () => {
  if (Platform.OS === 'web') {
    if (typeof window !== 'undefined' && window.location?.hostname) {
      return window.location.hostname;
    }
    return 'localhost';
  }

  try {
    const scriptURL = NativeModules?.SourceCode?.scriptURL;
    if (scriptURL) {
      const match = scriptURL.match(/^https?:\/\/([^:\/]+)/);
      if (match && match[1] && match[1] !== 'localhost' && match[1] !== '127.0.0.1') {
        return match[1];
      }
    }
  } catch (e) {
    // ignore
  }

  return FALLBACK_IP;
};

const getDefaultBaseUrl = () => {
  const host = getDetectedHost();
  return `http://${host}${APP_API_PATH}`;
};

let currentBaseUrl = getDefaultBaseUrl();

export const initApiConfig = async () => {
  try {
    const defaultUrl = getDefaultBaseUrl();
    const savedUrl = await AsyncStorage.getItem('@aems_api_url');

    // If saved URL points to stale obsolete IP 10.187.247.230, overwrite it immediately
    if (savedUrl && !savedUrl.includes('10.187.247.230')) {
      currentBaseUrl = migrateApiUrl(savedUrl);
      if (currentBaseUrl !== savedUrl) {
        await AsyncStorage.setItem('@aems_api_url', currentBaseUrl);
      }
    } else {
      currentBaseUrl = defaultUrl;
      await AsyncStorage.setItem('@aems_api_url', defaultUrl);
    }
  } catch (e) {
    console.warn('Failed to load saved API URL', e);
  }
  return currentBaseUrl;
};

export const setApiBaseUrl = async (newUrl) => {
  let cleanUrl = newUrl.trim().replace(/\/+$/, '');
  cleanUrl = migrateApiUrl(cleanUrl);
  if (!cleanUrl.endsWith('/backend/api') && !cleanUrl.endsWith('/api')) {
    cleanUrl = `${cleanUrl}${APP_API_PATH}`;
  }
  currentBaseUrl = cleanUrl;
  await AsyncStorage.setItem('@aems_api_url', cleanUrl);
  return currentBaseUrl;
};

export const getApiBaseUrl = () => currentBaseUrl;

const makeFetch = async (targetBaseUrl, endpoint, method, data, customParams) => {
  let url = `${targetBaseUrl}/${endpoint}`;

  if (customParams && Object.keys(customParams).length > 0) {
    const queryString = Object.entries(customParams)
      .filter(([_, v]) => v !== undefined && v !== null && v !== '')
      .map(([k, v]) => `${encodeURIComponent(k)}=${encodeURIComponent(v)}`)
      .join('&');
    if (queryString) {
      url += (url.includes('?') ? '&' : '?') + queryString;
    }
  }

  const options = {
    method,
    headers: {
      'Accept': 'application/json',
      'Content-Type': 'application/json',
    },
  };

  if (data && (method === 'POST' || method === 'PUT')) {
    options.body = JSON.stringify(data);
  }

  const controller = new AbortController();
  const timeoutId = setTimeout(() => controller.abort(), 12000);
  options.signal = controller.signal;

  try {
    const response = await fetch(url, options);
    clearTimeout(timeoutId);

    const text = await response.text();
    let json;
    try {
      json = JSON.parse(text);
    } catch (parseErr) {
      console.warn(`Non-JSON response from ${url}:`, text.slice(0, 200));
      return {
        success: false,
        message: `Server returned non-JSON response (${response.status})`,
        data: null,
      };
    }

    return json;
  } catch (err) {
    clearTimeout(timeoutId);
    throw err;
  }
};

const request = async (endpoint, method = 'GET', data = null, customParams = {}) => {
  try {
    return await makeFetch(currentBaseUrl, endpoint, method, data, customParams);
  } catch (error) {
    // Intelligent fallback in case the currentBaseUrl IP failed
    const detectedHost = getDetectedHost();
    const fallbackUrls = [];

    if (Platform.OS === 'web' && !currentBaseUrl.includes('localhost')) {
      fallbackUrls.push(`http://localhost${APP_API_PATH}`);
    }
    const detectedUrl = `http://${detectedHost}${APP_API_PATH}`;
    if (currentBaseUrl !== detectedUrl) {
      fallbackUrls.push(detectedUrl);
    }
    const fallbackIpUrl = `http://${FALLBACK_IP}${APP_API_PATH}`;
    if (!fallbackUrls.includes(fallbackIpUrl) && currentBaseUrl !== fallbackIpUrl) {
      fallbackUrls.push(fallbackIpUrl);
    }

    for (const fbUrl of fallbackUrls) {
      try {
        const res = await makeFetch(fbUrl, endpoint, method, data, customParams);
        // Fallback succeeded! Switch currentBaseUrl so subsequent requests are fast
        currentBaseUrl = fbUrl;
        AsyncStorage.setItem('@aems_api_url', fbUrl).catch(() => {});
        return res;
      } catch (fallbackErr) {
        // Continue to next fallback URL
      }
    }

    let msg = `Unable to connect to server (${currentBaseUrl}). Check Wi-Fi and verify XAMPP Apache is running.`;
    if (error.name === 'AbortError') {
      msg = `Connection timed out connecting to ${currentBaseUrl}. Verify your host IP (${detectedHost}) in Server Settings.`;
    } else if (error.message) {
      msg = error.message;
    }
    return {
      success: false,
      message: msg,
      data: null,
    };
  }
};

// API Endpoints
export const Api = {
  // Auth
  login: (identifier, password) => request('login.php', 'POST', { action: 'login', identifier, username: identifier, password }),
  register: (payload) => request('login.php', 'POST', { action: 'register', ...payload }),
  forgotPassword: (identifier, newPassword) => request('login.php', 'POST', { action: 'forgot_password', identifier, username: identifier, new_password: newPassword }),

  // Dashboard
  getDashboard: () => request('dashboard.php', 'GET'),

  // Terms
  getTerms: (params) => request('terms.php', 'GET', null, params),
  getCurrentTerm: () => request('terms.php', 'GET', null, { current: 1 }),
  createTerm: (data, userId) => request('terms.php', 'POST', { ...data, user_id: userId }),
  updateTerm: (id, data, userId) => request('terms.php', 'PUT', { ...data, user_id: userId }, { id }),
  deleteTerm: (id, userId) => request('terms.php', 'DELETE', null, { id, user_id: userId }),

  // Classes
  getClasses: (params) => request('classes.php', 'GET', null, params),
  createClass: (data, userId) => request('classes.php', 'POST', { ...data, user_id: userId }),
  updateClass: (id, data, userId) => request('classes.php', 'PUT', { ...data, user_id: userId }, { id }),
  deleteClass: (id, userId) => request('classes.php', 'DELETE', null, { id, user_id: userId }),

  // Intakes
  getIntakes: (params) => request('intakes.php', 'GET', null, params),
  createIntake: (data, userId) => request('intakes.php', 'POST', { ...data, user_id: userId }),
  updateIntake: (id, data, userId) => request('intakes.php', 'PUT', { ...data, user_id: userId }, { id }),
  deleteIntake: (id, userId) => request('intakes.php', 'DELETE', null, { id, user_id: userId }),

  // Vacancies
  getVacancies: (params) => request('vacancies.php', 'GET', null, params),
  createVacancy: (data, userId) => request('vacancies.php', 'POST', { ...data, user_id: userId }),
  updateVacancy: (id, data, userId) => request('vacancies.php', 'PUT', { ...data, user_id: userId }, { id }),

  // Applicants
  getApplicants: (params) => request('applicants.php', 'GET', null, params),
  getApplicantDetails: (id) => request('applicants.php', 'GET', null, { id }),
  createApplicant: (data, userId) => request('applicants.php', 'POST', { ...data, user_id: userId }),
  updateApplicant: (id, data, userId) => request('applicants.php', 'PUT', { ...data, user_id: userId }, { id }),
  deleteApplicant: (id, userId) => request('applicants.php', 'DELETE', null, { id, user_id: userId }),

  // Parents
  getParents: (applicantId) => request('parents.php', 'GET', null, { applicant_id: applicantId }),
  createParent: (data, userId) => request('parents.php', 'POST', { ...data, user_id: userId }),
  updateParent: (id, data, userId) => request('parents.php', 'PUT', { ...data, user_id: userId }, { id }),
  deleteParent: (id, userId) => request('parents.php', 'DELETE', null, { id, user_id: userId }),

  // Documents
  getDocuments: (applicantId) => request('documents.php', 'GET', null, { applicant_id: applicantId }),
  createDocument: (data, userId) => request('documents.php', 'POST', { ...data, user_id: userId }),
  updateDocument: (id, data, userId) => request('documents.php', 'PUT', { ...data, user_id: userId }, { id }),
  deleteDocument: (id, userId) => request('documents.php', 'DELETE', null, { id, user_id: userId }),

  // Entrance Assessments
  getAssessments: (params) => request('assessments.php', 'GET', null, params),
  createAssessment: (data, userId) => request('assessments.php', 'POST', { ...data, user_id: userId }),
  updateAssessment: (id, data, userId) => request('assessments.php', 'PUT', { ...data, user_id: userId }, { id }),
  deleteAssessment: (id, userId) => request('assessments.php', 'DELETE', null, { id, user_id: userId }),

  // Admission Offers
  getOffers: (params) => request('offers.php', 'GET', null, params),
  createOffer: (data, userId) => request('offers.php', 'POST', { ...data, user_id: userId }),
  updateOfferResponse: (id, responseStatus, userId) => request('offers.php', 'PUT', { response: responseStatus, user_id: userId }, { id }),
  deleteOffer: (id, userId) => request('offers.php', 'DELETE', null, { id, user_id: userId }),

  // Payments
  getPayments: (params) => request('payments.php', 'GET', null, params),
  createPayment: (data, userId) => request('payments.php', 'POST', { ...data, user_id: userId }),
  updatePayment: (id, data, userId) => request('payments.php', 'PUT', { ...data, user_id: userId }, { id }),
  deletePayment: (id, userId) => request('payments.php', 'DELETE', null, { id, user_id: userId }),

  // Enrolled Students
  getEnrolledStudents: (params) => request('enrolled_students.php', 'GET', null, params),
  enrollStudent: (data, userId) => request('enrolled_students.php', 'POST', { ...data, user_id: userId }),
  deleteEnrollment: (id, userId) => request('enrolled_students.php', 'DELETE', null, { id, user_id: userId }),

  // Waiting List
  getWaitingList: (params) => request('waiting_list.php', 'GET', null, params),
  addToWaitingList: (data, userId) => request('waiting_list.php', 'POST', { ...data, user_id: userId }),
  updateWaitingList: (id, data, userId) => request('waiting_list.php', 'PUT', { ...data, user_id: userId }, { id }),
  deleteWaitingList: (id, userId) => request('waiting_list.php', 'DELETE', null, { id, user_id: userId }),

  // Users
  getUsers: (params) => request('users.php', 'GET', null, params),
  createUser: (data, userId) => request('users.php', 'POST', { ...data, user_id: userId }),
  updateUser: (id, data, userId) => request('users.php', 'PUT', { ...data, user_id: userId }, { id }),
  deleteUser: (id, userId) => request('users.php', 'DELETE', null, { id, user_id: userId }),

  // Audit Log
  getAuditLog: (params) => request('audit_log.php', 'GET', null, params),
  logAction: (data) => request('audit_log.php', 'POST', data),
};
