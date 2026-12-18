import { TestBed } from '@angular/core/testing';
import { HttpClient, HTTP_INTERCEPTORS } from '@angular/common/http';
import { HttpClientTestingModule, HttpTestingController } from '@angular/common/http/testing';
import { AuthInterceptor } from './auth.interceptor';
import { AuthService } from '../services/auth.service';

describe('AuthInterceptor', () => {
  let http: HttpClient;
  let httpMock: HttpTestingController;
  let authServiceSpy: jasmine.SpyObj<AuthService>;

  beforeEach(() => {
    authServiceSpy = jasmine.createSpyObj('AuthService', ['getToken', 'logout']);

    TestBed.configureTestingModule({
      imports: [HttpClientTestingModule],
      providers: [
        { provide: AuthService, useValue: authServiceSpy },
        { provide: HTTP_INTERCEPTORS, useClass: AuthInterceptor, multi: true }
      ]
    });

    http = TestBed.inject(HttpClient);
    httpMock = TestBed.inject(HttpTestingController);
  });

  afterEach(() => {
    httpMock.verify();
  });

  it('tự động đính kèm header Authorization Bearer JWT vào mọi API request', () => {
    authServiceSpy.getToken.and.returnValue('valid.jwt.token');

    http.get('/api/students').subscribe();

    const req = httpMock.expectOne('/api/students');
    expect(req.request.headers.get('Authorization')).toBe('Bearer valid.jwt.token');
    req.flush({ success: true, data: [] });
  });

  it('không gắn header Authorization khi chưa có token', () => {
    authServiceSpy.getToken.and.returnValue(null);

    http.get('/api/auth/login').subscribe();

    const req = httpMock.expectOne('/api/auth/login');
    expect(req.request.headers.has('Authorization')).toBeFalse();
    req.flush({ success: true });
  });

  it('tự động gọi logout() khi backend trả về 401 (token không hợp lệ hoặc hết hạn)', () => {
    authServiceSpy.getToken.and.returnValue('invalid.jwt.token');

    http.get('/api/dashboard/stats').subscribe(
      () => fail('Kỳ vọng lỗi 401'),
      (err) => {
        expect(err.status).toBe(401);
      }
    );

    const req = httpMock.expectOne('/api/dashboard/stats');
    req.flush('Unauthorized', { status: 401, statusText: 'Unauthorized' });

    expect(authServiceSpy.logout).toHaveBeenCalledTimes(1);
  });
});
