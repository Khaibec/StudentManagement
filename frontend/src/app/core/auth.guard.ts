import { Injectable } from '@angular/core';
import { CanActivate, ActivatedRouteSnapshot, RouterStateSnapshot, Router } from '@angular/router';
import { AuthService } from '../services/auth.service';

// AuthGuard: "Người gác cổng" kiểm tra trạng thái đăng nhập (JWT hợp lệ & chưa hết hạn)
// trước khi cho phép truy cập các trang nội bộ.
@Injectable({
  providedIn: 'root'
})
export class AuthGuard implements CanActivate {
  constructor(private authService: AuthService, private router: Router) {}

  canActivate(route: ActivatedRouteSnapshot, state: RouterStateSnapshot): boolean {
    // Đã đăng nhập với token hợp lệ => Cho phép truy cập route
    if (this.authService.isLoggedIn()) {
      return true;
    }

    // Chưa đăng nhập hoặc token không hợp lệ => Chuyển hướng về /login kèm returnUrl
    this.router.navigate(['/login'], { queryParams: { returnUrl: state.url } });
    return false;
  }
}
