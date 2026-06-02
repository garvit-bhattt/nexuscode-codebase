import axios, { AxiosInstance } from 'axios';
import { wrapper } from 'axios-cookiejar-support';
import { CookieJar } from 'tough-cookie';
import * as dotenv from 'dotenv';

dotenv.config();

const API_BASE_URL = process.env.API_BASE_URL || 'https://app.nexuscode.codes/api';
const NOID_SERVICE_TOKEN = process.env.NOID_SERVICE_TOKEN || process.env.NOID_TOKEN || '';
console.log(`[Client] Initialized with Token: ${NOID_SERVICE_TOKEN ? 'Present' : 'MISSING'}`);
if (NOID_SERVICE_TOKEN) {
    console.log(`[Client] Token value check: ${NOID_SERVICE_TOKEN.substring(0, 5)}...`);
}

/**
 * NexusCodeClient handles low-level API interactions with the NexusCode platform.
 * It manages session cookies and CSRF tokens automatically.
 */
export class NexusCodeClient {
  private client: AxiosInstance;
  private jar: CookieJar;
  private baseURL: string;
  private lastSessionInitAt: number = 0;
  private username: string | null = null;

  constructor(customBaseUrl?: string) {
    this.jar = new CookieJar();
    this.baseURL = customBaseUrl || API_BASE_URL;
    
    this.client = wrapper(axios.create({
      baseURL: this.baseURL,
      jar: this.jar,
      withCredentials: true,
      headers: {
        'Content-Type': 'application/json',
        'User-Agent': 'Mozilla/5.0 (NexusCode-Noid/1.0)',
        'X-Requested-With': 'XMLHttpRequest',
        'Referer': this.baseURL.replace('/api', ''),
        'Origin': this.baseURL.replace('/api', ''),
        'X-Noid-Client': '1',
        ...(NOID_SERVICE_TOKEN ? { 'X-Noid-Token': NOID_SERVICE_TOKEN } : {}),
      }
    }));

    // CSRF and Noid-Username Injection Interceptor
    this.client.interceptors.request.use(async (config) => {
      const csrfToken = await this.getCsrfToken();
      if (csrfToken) {
        config.headers['X-CSRFToken'] = csrfToken;
      }
      if (this.username) {
        config.headers['X-Noid-Username'] = this.username;
      }
      return config;
    });
  }

  setNoidUser(username: string) {
    this.username = username;
  }

  private async getCsrfToken(): Promise<string | null> {
    const hostBase = this.baseURL.replace('/api', '');
    const [hostCookies, apiCookies] = await Promise.all([
      this.jar.getCookies(hostBase),
      this.jar.getCookies(this.baseURL)
    ]);

    const allCookies = [...hostCookies, ...apiCookies];
    const csrfCookie = allCookies.find((c: any) => c.key === 'csrftoken');
    return csrfCookie?.value || null;
  }

  /**
   * Bootstrap session - GET the host root to get CSRF cookie from Django
   * Django's CSRF middleware issues csrftoken cookie on first request
   */
  async initSession() {
    try {
      // /profile GET is decorated with ensure_csrf_cookie in backend.
      await this.client.get('profile');
      await new Promise(resolve => setTimeout(resolve, 200));
      const csrfToken = await this.getCsrfToken();
      
      if (!csrfToken) {
        const hostBase = this.baseURL.replace('/api', '');
        const [hostCookies, apiCookies] = await Promise.all([
          this.jar.getCookies(hostBase),
          this.jar.getCookies(this.baseURL)
        ]);
        const cookieKeys = [...hostCookies, ...apiCookies].map(c => c.key);
        console.warn(`[Client] Warning: No CSRF cookie found after initSession. Cookies found: ${cookieKeys.join(', ') || 'None'}`);
      }
    } catch (err: any) {
      console.error('[Client] initSession failed:', err.message);
    }
  }

  private async ensureSession() {
    const refreshMs = Number(process.env.NOID_SESSION_REFRESH_MS || 300000);
    const now = Date.now();
    const csrfToken = await this.getCsrfToken();
    if (!csrfToken || (now - this.lastSessionInitAt) > refreshMs) {
      await this.initSession();
      this.lastSessionInitAt = Date.now();
    }
  }

  async signup(username: string, email: string, password: string, realName?: string) {
    await this.ensureSession();
    try {
      const res = await this.client.post('register', {
        username,
        email,
        password,
        real_name: realName || username,   // required by backend
        tfa_code: ''
      });
      return res.data;
    } catch (err: any) {
      throw err.response?.data || err.message || err;
    }
  }

  async login(username: string, password: string) {
    await this.ensureSession();
    try {
      const res = await this.client.post('login', {
        username,
        password
      });
      this.lastSessionInitAt = Date.now();
      return res.data;
    } catch (err: any) {
      throw err.response?.data || err.message || err;
    }
  }

  async getProblems(offset = 0, limit = 20) {
    try {
      const res = await this.client.get('problem', {
        params: { offset, limit, paging: true }
      });
      return res.data;
    } catch (err: any) {
      throw err.response?.data || err;
    }
  }

  async getProblemDetail(problemId: string) {
    try {
      const res = await this.client.get('problem', {
        params: { problem_id: problemId }
      });
      return res.data;
    } catch (err: any) {
      throw err.response?.data || err;
    }
  }
  
  async getProblemIdMap() {
    try {
      const res = await this.client.get('admin/noid/problem-id-map');
      return res.data;
    } catch (err: any) {
      throw err.response?.data || err;
    }
  }

  async submit(problemId: string, language: string, code: string) {
    try {
      const res = await this.client.post('submission', {
        problem_id: problemId,
        language,
        code
      });
      return res.data;
    } catch (err: any) {
      throw err.response?.data || err;
    }
  }

  async getSubmissionStatus(id: string) {
    try {
      const res = await this.client.get('submission', {
        params: { id }
      });
      return res.data;
    } catch (err: any) {
      throw err.response?.data || err;
    }
  }

  async getProfile(username?: string) {
    try {
      const res = await this.client.get('profile', {
        params: { username }
      });
      return res.data;
    } catch (err: any) {
      throw err.response?.data || err;
    }
  }

  async updateProfile(data: { real_name?: string, blog?: string, mood?: string, major?: string, language?: string, school?: string }) {
    try {
      const res = await this.client.put('profile', data);
      return res.data;
    } catch (err: any) {
      throw err.response?.data || err;
    }
  }

  async getThreads(offset = 0, limit = 20, problemId?: string) {
    try {
      const params: any = { offset, limit };
      if (problemId) params.problem_id = problemId;
      const res = await this.client.get('discussion/threads', { params });
      return res.data;
    } catch (err: any) {
      throw err.response?.data || err;
    }
  }

  async createThread(title: string, content: string, problemId?: string) {
    try {
      const payload: any = { title, content };
      if (problemId) payload.problem_id = problemId;
      const res = await this.client.post('discussion/threads/create', payload);
      return res.data;
    } catch (err: any) {
      throw err.response?.data || err;
    }
  }

  async createReply(threadId: string, content: string, parentId?: string) {
    try {
      const payload: any = { content };
      if (parentId) payload.parent_id = parentId;
      const res = await this.client.post(`discussion/threads/${threadId}/replies`, payload);
      return res.data;
    } catch (err: any) {
      throw err.response?.data || err;
    }
  }

  async logout() {
    try {
      // Django standard logout usually POSTs to /logout
      await this.client.post('logout');
      this.jar.removeAllCookiesSync();
    } catch (err: any) {
      // Ignore logout errors
    }
  }
}
