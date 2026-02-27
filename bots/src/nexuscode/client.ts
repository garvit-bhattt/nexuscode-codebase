import axios, { AxiosInstance } from 'axios';
import { wrapper } from 'axios-cookiejar-support';
import { CookieJar } from 'tough-cookie';
import * as dotenv from 'dotenv';

dotenv.config();

const API_BASE_URL = process.env.API_BASE_URL || 'http://localhost:8080/api';

/**
 * NexusCodeClient handles low-level API interactions with the NexusCode platform.
 * It manages session cookies and CSRF tokens automatically.
 */
export class NexusCodeClient {
  private client: AxiosInstance;
  private jar: CookieJar;

  constructor(customBaseUrl?: string) {
    this.jar = new CookieJar();
    const baseURL = customBaseUrl || API_BASE_URL;
    
    this.client = wrapper(axios.create({
      baseURL,
      jar: this.jar,
      withCredentials: true,
      headers: {
        'Content-Type': 'application/json',
        'User-Agent': 'NexusCode-Bot/1.0 (Human-Like Simulation)'
      }
    }));

    // CSRF Token Injection Interceptor
    this.client.interceptors.request.use(async (config) => {
      const cookies = await this.jar.getCookies(baseURL);
      const csrfCookie = cookies.find((c: any) => c.key === 'csrftoken');
      if (csrfCookie) {
        config.headers['X-CSRFToken'] = csrfCookie.value;
      }
      return config;
    });
  }

  /**
   * Initialize session/CSRF by hitting the website config endpoint
   */
  async initSession() {
    try {
      await this.client.get('website');
    } catch (err) {
      console.error('Failed to initialize session:', err);
    }
  }

  async signup(username: string, email: string, password: string) {
    await this.initSession();
    try {
      const res = await this.client.post('register', {
        username,
        email,
        password,
        tfa_code: "" 
      });
      return res.data;
    } catch (err: any) {
      throw err.response?.data || err;
    }
  }

  async login(username: string, password: string) {
    await this.initSession();
    try {
      const res = await this.client.post('login', {
        username,
        password
      });
      return res.data;
    } catch (err: any) {
      throw err.response?.data || err;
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
}
