import { TestBed } from '@angular/core/testing';
import { HttpClientTestingModule } from '@angular/common/http/testing';
import { ActivatedRouteSnapshot, Router, RouterStateSnapshot } from '@angular/router';
import { RoleGuard } from './role.guard';
import { AuthService } from '../services/auth.service';

function createValidJwt(): string {
  const header = btoa(JSON.stringify({ alg: 'HS256', typ: 'JWT' }));
  const payload = btoa(JSON.stringify({ sub: '1', exp: Math.floor(Date.now() / 1000) + 3600 }));
  return `${header}.${payload}.signature`;
}

describe('RoleGuard', () => {
  let guard: RoleGuard;
  let authService: AuthService;
  let routerSpy: jasmine.SpyObj<Router>;

  const adminRoute = { data: { roles: ['Admin'] } } as unknown as ActivatedRouteSnapshot;
  const coursesState = { url: '/courses' } as RouterStateSnapshot;

  beforeEach(() => {
    localStorage.clear();
    routerSpy = jasmine.createSpyObj('Router', ['navigate']);

    TestBed.configureTestingModule({
      imports: [HttpClientTestingModule],
      providers: [
        RoleGuard,
        AuthService,
        { provide: Router, useValue: routerSpy }
      ]
    });

    guard = TestBed.inject(RoleGuard);
    authService = TestBed.inject(AuthService);
  });

  afterEach(() => {
    localStorage.clear();
  });

  it('chặn người chưa đăng nhập khi gõ thẳng URL trang quản lý và chuyển về /login', () => {
    const allowed = guard.canActivate(adminRoute, coursesState);

    expect(allowed).toBeFalse();
    expect(routerSpy.navigate).toHaveBeenCalledWith(['/login'], { queryParams: { returnUrl: '/courses' } });
  });

  it('chặn tài khoản User thường khi cố vào trang quản lý (/courses, /dashboard) và chuyển về /profile', () => {
    authService.saveAuthTokenAndUser({
      token: createValidJwt(),
      username: 'user',
      fullName: 'Regular User',
      role: 'User',
      expiresAt: new Date(Date.now() + 3600000).toISOString()
    });

    const allowed = guard.canActivate(adminRoute, coursesState);

    expect(allowed).toBeFalse();
    expect(routerSpy.navigate).toHaveBeenCalledWith(['/profile'], { queryParams: { accessDenied: 'true' } });
  });

  it('cho phép tài khoản Admin truy cập trang quản lý', () => {
    authService.saveAuthTokenAndUser({
      token: createValidJwt(),
      username: 'admin',
      fullName: 'Administrator',
      role: 'Admin',
      expiresAt: new Date(Date.now() + 3600000).toISOString()
    });

    const allowed = guard.canActivate(adminRoute, coursesState);

    expect(allowed).toBeTrue();
    expect(routerSpy.navigate).not.toHaveBeenCalled();
  });
});
