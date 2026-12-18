import { Component } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { AuthService } from '../../services/auth.service';

@Component({
  selector: 'app-login',
  templateUrl: './login.component.html',
  styleUrls: ['./login.component.css']
})
export class LoginComponent {
  loginForm: FormGroup;
  isLoading = false;
  errorMessage = '';

  constructor(
    private fb: FormBuilder,
    private authService: AuthService,
    private router: Router,
    private route: ActivatedRoute
  ) {
    this.loginForm = this.fb.group({
      username: ['', [Validators.required]],
      password: ['', [Validators.required]]
    });

    if (this.authService.isLoggedIn()) {
      this.navigateAfterLogin();
    }
  }

  private navigateAfterLogin(): void {
    const returnUrl = this.route.snapshot.queryParams['returnUrl'];
    if (returnUrl && returnUrl.startsWith('/')) {
      this.router.navigateByUrl(returnUrl);
      return;
    }
    this.router.navigate([this.authService.isAdmin() ? '/dashboard' : '/profile']);
  }

  onSubmit(): void {
    if (this.loginForm.invalid) {
      this.loginForm.markAllAsTouched();
      return;
    }

    this.isLoading = true;
    this.errorMessage = '';

    this.authService.login(this.loginForm.value).subscribe(
      (res) => {
        this.isLoading = false;
        if (res.success) {
          this.navigateAfterLogin();
        }
      },
      (err) => {
        this.isLoading = false;
        this.errorMessage = err.error?.message || 'Đăng nhập không thành công. Vui lòng kiểm tra lại tài khoản hoặc mật khẩu.';
      }
    );
  }

  loginOAuth(provider: string): void {
    this.authService.loginWithOAuth(provider);
  }

  fillAdmin(): void {
    this.loginForm.patchValue({
      username: 'admin',
      password: 'Admin@123'
    });
  }

  fillUser(): void {
    this.loginForm.patchValue({
      username: 'user',
      password: 'User@123'
    });
  }
}
