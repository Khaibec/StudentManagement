import { TestBed } from '@angular/core/testing';
import { HttpClientTestingModule } from '@angular/common/http/testing';
import { ActivatedRouteSnapshot, Router, RouterStateSnapshot } from '@angular/router';
import { AuthGuard } from './auth.guard';
import { AuthService } from '../services/auth.service';

function createJwtToken(expOffsetSeconds: number): string {
  const header = btoa(JSON.stringify({ alg: 'HS256', typ: 'JWT' }));
  const payload = btoa(JSON.stringify({ sub: '1', exp: Math.floor(Date.now() / 1000) + expOffsetSeconds }));
  return `${header}.${payload}.signature`;
}

describe('AuthGuard', () => {
  let guard: AuthGuard;
  let authService: AuthService;
  let routerSpy: jasmine.SpyObj<Router>;

  const dummyRoute = {} as ActivatedRouteSnapshot;
  const dummyState = { url: '/profile' } as RouterStateSnapshot;

  beforeEach(() => {
    localStorage.clear();
    routerSpy = jasmine.createSpyObj('Router', ['navigate']);

    TestBed.configureTestingModule({
      imports: [HttpClientTestingModule],
      providers: [
        AuthGuard,
        AuthService,
        { provide: Router, useValue: routerSpy }
      ]
    });

    guard = TestBed.inject(AuthGuard);
    authService = TestBed.inject(AuthService);
  });

  afterEach(() => {
    localStorage.clear();
  });

  it('chặn người dùng chưa đăng nhập và chuyển hướng về /login', () => {
    const allowed = guard.canActivate(dummyRoute, dummyState);

    expect(allowed).toBeFalse();
    expect(routerSpy.navigate).toHaveBeenCalledWith(['/login'], { queryParams: { returnUrl: '/profile' } });
  });

  it('chặn người dùng có token giả/sai định dạng và chuyển hướng về /login', () => {
    authService.saveAuthTokenAndUser({
      token: 'fake-invalid-token',
      username: 'user',
      fullName: 'Test User',
      role: 'User',
      expiresAt: new Date(Date.now() + 3600000).toISOString()
    });

    const allowed = guard.canActivate(dummyRoute, dummyState);

    expect(allowed).toBeFalse();
    expect(localStorage.getItem('sm_token')).toBeNull();
    expect(routerSpy.navigate).toHaveBeenCalledWith(['/login'], { queryParams: { returnUrl: '/profile' } });
  });

  it('chặn người dùng có JWT đã hết hạn và chuyển hướng về /login', () => {
    authService.saveAuthTokenAndUser({
      token: createJwtToken(-60), // đã hết hạn 60 giây trước
      username: 'user',
      fullName: 'Test User',
      role: 'User',
      expiresAt: new Date(Date.now() - 60000).toISOString()
    });

    const allowed = guard.canActivate(dummyRoute, dummyState);

    expect(allowed).toBeFalse();
    expect(routerSpy.navigate).toHaveBeenCalledWith(['/login'], { queryParams: { returnUrl: '/profile' } });
  });

  it('cho phép truy cập khi đã đăng nhập với JWT hợp lệ và còn hạn', () => {
    authService.saveAuthTokenAndUser({
      token: createJwtToken(3600),
      username: 'user',
      fullName: 'Test User',
      role: 'User',
      expiresAt: new Date(Date.now() + 3600000).toISOString()
    });

    const allowed = guard.canActivate(dummyRoute, dummyState);

    expect(allowed).toBeTrue();
    expect(routerSpy.navigate).not.toHaveBeenCalled();
  });
});
