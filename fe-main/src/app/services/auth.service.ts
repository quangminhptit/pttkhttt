import { Injectable, signal } from '@angular/core';

export interface Employee {
  id: number;
  username: string;
  fullName: string;
  phoneNumber: string;
  employeeCode: string;
  role: string;
  token?: string;
}

@Injectable({
  providedIn: 'root'
})
export class AuthService {
  private readonly STORAGE_KEY = 'employee';
  
  // Signal để theo dõi trạng thái đăng nhập
  private currentEmployee = signal<Employee | null>(null);

  constructor() {
    // Khôi phục thông tin employee từ sessionStorage khi service khởi tạo
    this.loadEmployeeFromStorage();
  }

  /**
   * Lưu thông tin employee và token vào sessionStorage
   */
  setEmployee(employee: Employee): void {
    sessionStorage.setItem(this.STORAGE_KEY, JSON.stringify(employee));
    this.currentEmployee.set(employee);
  }

  /**
   * Lấy thông tin employee hiện tại
   */
  getEmployee(): Employee | null {
    return this.currentEmployee();
  }

  /**
   * Lấy token hiện tại
   */
  getToken(): string | null {
    const employee = this.currentEmployee();
    return employee?.token || null;
  }

  /**
   * Kiểm tra xem user đã đăng nhập chưa
   */
  isAuthenticated(): boolean {
    return !!this.getToken();
  }

  /**
   * Đăng xuất - xóa thông tin employee
   */
  logout(): void {
    sessionStorage.removeItem(this.STORAGE_KEY);
    this.currentEmployee.set(null);
  }

  /**
   * Khôi phục thông tin employee từ sessionStorage
   */
  private loadEmployeeFromStorage(): void {
    const employeeData = sessionStorage.getItem(this.STORAGE_KEY);
    if (employeeData) {
      try {
        const employee = JSON.parse(employeeData);
        this.currentEmployee.set(employee);
      } catch (error) {
        console.error('Error parsing employee data:', error);
        this.logout();
      }
    }
  }
}

