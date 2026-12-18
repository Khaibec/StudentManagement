import { Injectable } from '@angular/core';
import { CanActivate, ActivatedRouteSnapshot, RouterStateSnapshot, Router } from '@angular/router';
import { AuthService } from '../services/auth.service';

// RoleGuard: Kiểm tra phân quyền theo vai trò (Admin, ...) dựa trên cấu hình data.roles của route.
@Injectable({
  providedIn: 'root'
})
export class RoleGuard implements CanActivate {
  constructor(private authService: AuthService, private router: Router) {}

  canActivate(route: ActivatedRouteSnapshot, state: RouterStateSnapshot): boolean {
    // Chưa đăng nhập hoặc token không hợp lệ => Đưa về trang đăng nhập
    if (!this.authService.isLoggedIn()) {
      this.router.navigate(['/login'], { queryParams: { returnUrl: state.url } });
      return false;
    }

    const allowedRoles = route.data['roles'] as string[] | undefined;

    // Không cấu hình giới hạn role hoặc user có role nằm trong danh sách cho phép
    if (!allowedRoles || allowedRoles.length === 0 || this.authService.hasRole(allowedRoles)) {
      return true;
    }

    // Đã đăng nhập nhưng không đủ quyền truy cập => Chuyển hướng về trang hồ sơ kèm cảnh báo
    this.router.navigate(['/profile'], { queryParams: { accessDenied: 'true' } });
    return false;
  }
}
