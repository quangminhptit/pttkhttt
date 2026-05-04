import { HttpInterceptorFn } from '@angular/common/http';
import { inject } from '@angular/core';
import { AuthService } from '../services/auth.service';

/**
 * HTTP Interceptor để tự động thêm token vào header của các request
 * 
 * Interceptor này sẽ:
 * - Bỏ qua endpoint /login (không cần token)
 * - Thêm Authorization header với Bearer token cho tất cả các request khác
 */
export const authInterceptor: HttpInterceptorFn = (req, next) => {
  const authService = inject(AuthService);
  
  // Danh sách các endpoint không cần token
  const publicEndpoints = ['/login'];
  
  // Kiểm tra xem request có phải là public endpoint không
  const isPublicEndpoint = publicEndpoints.some(endpoint => req.url.includes(endpoint));
  
  // Nếu là public endpoint, không thêm token
  if (isPublicEndpoint) {
    console.log('🔓 Public endpoint, không thêm token:', req.url);
    return next(req);
  }
  
  // Lấy token từ AuthService
  const token = authService.getToken();
  
  // Debug: Log token
  console.log('🔑 Token từ AuthService:', token ? `${token.substring(0, 20)}...` : 'NULL');
  
  // Nếu có token, thêm vào header
  if (token) {
    const clonedRequest = req.clone({
      setHeaders: {
        Authorization: `Bearer ${token}`
      }
    });
    console.log('✅ Đã thêm Authorization header vào request:', req.url);
    console.log('📤 Headers:', clonedRequest.headers.get('Authorization'));
    return next(clonedRequest);
  }
  
  // Nếu không có token, gửi request bình thường
  console.warn('⚠️ Không có token, gửi request không có Authorization header:', req.url);
  return next(req);
};

