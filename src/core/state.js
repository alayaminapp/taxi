import { DEFAULT_APP_CONFIG } from '../../config.js';

/**
 * الحالة المشتركة والتفضيلات المحلية لتطبيق على يمين.
 * هذه الوحدة لا تستورد واجهات أو خدمات Firebase؛ مهمتها حفظ حالة الواجهة فقط.
 */
export const APP_VERSION = '2.1.2';

export const PREF = {
  get(key, fallback) {
    try {
      const value = localStorage.getItem('ay_' + key);
      return value === null ? fallback : value;
    } catch (error) {
      return fallback;
    }
  },
  set(key, value) {
    try {
      localStorage.setItem('ay_' + key, value);
    } catch (error) {
      // التخزين المحلي اختياري؛ لا نوقف التطبيق إذا منع المتصفح الوصول إليه.
    }
  }
};

export function applyTheme(theme) {
  const root = document.documentElement;
  if (theme === 'light' || theme === 'dark') {
    root.dataset.theme = theme;
    root.style.colorScheme = theme;
  } else {
    delete root.dataset.theme;
    root.style.colorScheme = '';
  }
}

export const ACTIVE = Object.freeze(['searching', 'accepted', 'ontrip']);
export const STATUS_AR = Object.freeze({
  searching: 'بالانتظار',
  accepted: 'الكابتن بالطريق',
  ontrip: 'بالرحلة',
  done: 'مكتملة',
  cancelled: 'ملغاة'
});

// تُحافظ هذه الحالة على نفس أسماء الحقول المستخدمة حالياً في app.js وFirestore.
export const S = {
  booting: true, currency: PREF.get('cur', 'new') === 'old' ? 'old' : 'new', user: null, profile: null, signingUp: false,
  tpMethod: 'whatsapp', topupWa: '', authMode: 'login', authRole: 'customer', authVehicle: 'car', authStep: 0, authForm: {}, vehicle: 'car', err: '', showPw: false,
  pickup: null, dest: null, pickupName: '', destName: '', km: null, route: null, routeSteps: [], centerName: '', paymentMethod: 'cash',
  nav: { enabled: false, route: [], steps: [], stepIndex: 0, lastRouteAt: 0, lastOrigin: null, lastTargetStatus: null, currentLoc: null, summary: '', instruction: 'اضغط بدء الملاحة لتفعيل التوجيه الصوتي.' },
  q: '', results: [], shownFare: undefined,
  orders: [], myOrder: null, open: [], skipped: new Set(), dismissed: null,
  available: false, busy: false, confirmCancel: false, audio: null,
  config: { ...DEFAULT_APP_CONFIG }, verifyEdit: false, verifyWaiting: false, verifyErr: '', vph: '', payments: [], topups: [], payLoaded: false, ordLoaded: false, promo: null, offerHidden: false,
  driverPage: 'home', walletRange: 'today',
  reportOpen: false, favEdit: false,
  adm: { users: [], orders: [], payments: [], promos: [], topups: [], reports: [] }, adminTab: 'home', payFor: null, promoType: 'percent', form: {}
};

applyTheme(PREF.get('theme', 'auto'));
