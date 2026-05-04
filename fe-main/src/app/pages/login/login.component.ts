import { Component, ChangeDetectionStrategy, inject, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router } from '@angular/router';
import { HttpClient } from '@angular/common/http';
import { NzFormModule } from 'ng-zorro-antd/form';
import { NzInputModule } from 'ng-zorro-antd/input';
import { NzButtonModule } from 'ng-zorro-antd/button';
import { NzIconModule } from 'ng-zorro-antd/icon';
import { NzMessageService } from 'ng-zorro-antd/message';
import { environment } from '../../../environments/environment';
import { AuthService, Employee } from '../../services/auth.service';

@Component({
  selector: 'app-login',
  imports: [
    ReactiveFormsModule,
    NzFormModule,
    NzInputModule,
    NzButtonModule,
    NzIconModule
  ],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="min-h-screen flex items-center justify-center bg-gradient-to-br from-blue-200 via-blue-300 to-cyan-300 p-4">
      <div class="bg-white rounded-lg shadow-xl p-8 w-full max-w-md">
        <h1 class="text-3xl font-semibold text-center text-gray-800 mb-8">Đăng nhập</h1>
        
        <form nz-form [formGroup]="loginForm" (ngSubmit)="onSubmit()" class="space-y-4">
          <nz-form-item>
            <nz-form-label [nzRequired]="true" class="font-medium">Tên đăng nhập</nz-form-label>
            <nz-form-control [nzErrorTip]="'Vui lòng nhập tên đăng nhập'">
              <nz-input-group nzPrefixIcon="user">
                <input
                  nz-input
                  type="text"
                  formControlName="username"
                  placeholder="Nhập tên đăng nhập"
                  class="py-2"
                />
              </nz-input-group>
            </nz-form-control>
          </nz-form-item>

          <nz-form-item>
            <nz-form-label [nzRequired]="true" class="font-medium">Mật khẩu</nz-form-label>
            <nz-form-control [nzErrorTip]="'Vui lòng nhập mật khẩu'">
              <nz-input-wrapper>
                <input
                  nz-input
                  type="password"
                  formControlName="password"
                  placeholder="Nhập mật khẩu"
                  class="py-2"
                />
              </nz-input-wrapper>
            </nz-form-control>
          </nz-form-item>

          <button
            nz-button
            nzType="primary"
            nzBlock
            type="submit"
            [nzLoading]="isLoading()"
            [disabled]="loginForm.invalid || isLoading()"
            class="h-10 mt-4 font-semibold"
          >
            Đăng nhập
          </button>
        </form>
      </div>
    </div>
  `,
  styles: ``
})
export class LoginComponent {
  private fb = inject(FormBuilder);
  private router = inject(Router);
  private http = inject(HttpClient);
  private message = inject(NzMessageService);
  private authService = inject(AuthService);

  isLoading = signal(false);

  loginForm = this.fb.group({
    username: ['', [Validators.required]],
    password: ['', [Validators.required]]
  });

  onSubmit() {
    if (this.loginForm.valid) {
      this.isLoading.set(true);
      const { username, password } = this.loginForm.value;
      
      // Xác định memberRole dựa trên path hiện tại
      const currentPath = this.router.url;
      const memberRole = currentPath === '/login' ? 'EMPLOYEE' : 'CUSTOMER';
      
      this.http.post<Employee>(`${environment.apiBaseUrl}/login`, { 
        username, 
        password,
        memberRole 
      })
        .subscribe({
          next: (response) => {
            // Lưu thông tin employee và token thông qua AuthService
            this.authService.setEmployee(response);
            
            // Hiển thị thông báo thành công
            this.message.success('Đăng nhập thành công!');
            
            // Chuyển hướng về trang home
            this.router.navigate(['/home']);
            this.isLoading.set(false);
          },
          error: (error) => {
            // Hiển thị thông báo lỗi
            this.message.error('Thông tin đăng nhập không đúng');
            this.isLoading.set(false);
          }
        });
    }
  }
}

