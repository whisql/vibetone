import axios, { AxiosInstance, AxiosError } from 'axios';
import { 
  PlayerMap, 
  ScanResponse, 
  PlayerRegistration, 
  LongScan, 
  LongScanResponse, 
  ShipsCommands, 
  ShipCommandResponse 
} from './types';

export class ApiClient {
  private client: AxiosInstance;
  private authToken: string = '';

  constructor(baseURL: string = 'https://games-test.datsteam.dev/api') {
    this.client = axios.create({
      baseURL,
      timeout: 10000,
      headers: {
        'Content-Type': 'application/json',
      },
    });

    // Request interceptor to add auth token
    this.client.interceptors.request.use((config) => {
      if (this.authToken) {
        config.headers['X-Auth-Token'] = this.authToken;
      }
      return config;
    });

    // Response interceptor for error handling
    this.client.interceptors.response.use(
      (response) => response,
      (error: AxiosError) => {
        console.error('API Error:', error.response?.data || error.message);
        throw error;
      }
    );
  }

  setAuthToken(token: string) {
    this.authToken = token;
  }

  setBaseURL(url: string) {
    this.client.defaults.baseURL = url;
  }

  async getMap(): Promise<PlayerMap> {
    const response = await this.client.get<PlayerMap>('/map');
    return response.data;
  }

  async getScan(): Promise<ScanResponse> {
    const response = await this.client.get<ScanResponse>('/scan');
    return response.data;
  }

  async register(): Promise<PlayerRegistration> {
    const response = await this.client.post<PlayerRegistration>('/register');
    return response.data;
  }

  async longScan(coordinates: LongScan): Promise<LongScanResponse> {
    const response = await this.client.post<LongScanResponse>('/longScan', coordinates);
    return response.data;
  }

  async sendShipCommands(commands: ShipsCommands): Promise<ShipCommandResponse> {
    const response = await this.client.post<ShipCommandResponse>('/shipCommand', commands);
    return response.data;
  }

  async getLogs(): Promise<string[]> {
    const response = await this.client.get<string[]>('/logs');
    return response.data;
  }
}

export const apiClient = new ApiClient();
