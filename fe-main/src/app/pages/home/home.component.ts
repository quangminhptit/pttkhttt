import { Component, ChangeDetectionStrategy, inject, signal, OnInit, OnDestroy } from '@angular/core';
import { Router } from '@angular/router';
import { HttpClient } from '@angular/common/http';
import { CommonModule } from '@angular/common';
import { NzButtonModule } from 'ng-zorro-antd/button';
import { NzIconModule } from 'ng-zorro-antd/icon';
import { NzCardModule } from 'ng-zorro-antd/card';
import { NzMessageService } from 'ng-zorro-antd/message';
import { NzSpinModule } from 'ng-zorro-antd/spin';
import { NzEmptyModule } from 'ng-zorro-antd/empty';
import { WebSocketService } from '../../services/websocket.service';
import { StompSubscription } from '@stomp/stompjs';
import { environment } from '../../../environments/environment';

interface Employee {
  id?: number;
  fullName?: string;
  username?: string;
  role?: 'Manager' | 'Seller' | 'DeliveryEmployee';
  [key: string]: any;
}

interface DeliveryOrder {
  id: number;
  code: string;
  address: string;
  customer: {
    fullName: string;
    phoneNumber: string;
  };
  orderedFoods: {
    id: number;
    quantity: number;
    food: {
      name: string;
    };
  }[];
}

@Component({
  selector: 'app-home',
  imports: [
    CommonModule,
    NzButtonModule,
    NzIconModule,
    NzCardModule,
    NzSpinModule,
    NzEmptyModule
  ],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="min-h-screen bg-gray-50">
      <!-- Header -->
      <header class="bg-white shadow-md">
        <div class="container mx-auto px-6 py-4 flex justify-between items-center">
          <div class="flex items-center space-x-2">
            <span class="text-lg font-semibold text-gray-700">
              {{ getRoleDisplay() }}:
            </span>
            <span class="text-lg text-gray-900">{{ employee()?.fullName || employee()?.username || 'N/A' }}</span>
          </div>
          
          <button
            nz-button
            nzType="primary"
            nzDanger
            (click)="logout()"
            class="flex items-center space-x-2"
          >
            <span nz-icon nzType="logout" nzTheme="outline"></span>
            <span>Đăng xuất</span>
          </button>
        </div>
      </header>

      <!-- Main Content -->
      <main class="container mx-auto px-6 py-12">
        @if (employee()?.role === 'DeliveryEmployee') {
          <!-- Delivery Employee - Order List -->
          <div class="max-w-6xl mx-auto">
            <h1 class="text-3xl font-bold text-gray-800 mb-8">Đơn hàng được phân công</h1>
            
            @if (isLoadingOrders()) {
              <div class="flex justify-center items-center py-20">
                <nz-spin nzSimple [nzSize]="'large'"></nz-spin>
              </div>
            } @else if (deliveryOrders().length === 0) {
              <nz-empty 
                nzNotFoundContent="Chưa có đơn hàng nào được phân công"
                class="py-12"
              ></nz-empty>
            } @else {
              <div class="grid grid-cols-1 gap-6">
                @for (order of deliveryOrders(); track order.id) {
                  <nz-card class="shadow-md hover:shadow-lg transition-shadow duration-300">
                    <div class="flex justify-between items-start">
                      <div class="flex-1">
                        <!-- Order Code -->
                        <div class="flex items-center gap-3 mb-4">
                          <span nz-icon nzType="file-text" nzTheme="outline" class="text-2xl text-blue-500"></span>
                          <h3 class="text-2xl font-bold text-gray-800">{{ order.code }}</h3>
                        </div>
                        
                        <!-- Customer Info -->
                        <div class="mb-3">
                          <div class="flex items-center gap-2 mb-1">
                            <span nz-icon nzType="user" nzTheme="outline" class="text-lg text-gray-600"></span>
                            <span class="font-semibold text-gray-700">{{ order.customer.fullName }}</span>
                          </div>
                          <div class="flex items-center gap-2 ml-6">
                            <span nz-icon nzType="phone" nzTheme="outline" class="text-base text-gray-500"></span>
                            <span class="text-gray-600">{{ order.customer.phoneNumber }}</span>
                          </div>
                        </div>
                        
                        <!-- Address -->
                        <div class="flex items-start gap-2 mb-4">
                          <span nz-icon nzType="environment" nzTheme="outline" class="text-lg text-green-500 mt-1"></span>
                          <div>
                            <p class="text-sm font-semibold text-gray-600">Địa chỉ giao hàng:</p>
                            <p class="text-base text-gray-800">{{ order.address }}</p>
                          </div>
                        </div>
                        
                        <!-- Food List -->
                        <div class="bg-gray-50 p-4 rounded-lg">
                          <p class="text-sm font-semibold text-gray-700 mb-2">Danh sách món ăn:</p>
                          <div class="space-y-2">
                            @for (item of order.orderedFoods; track item.id) {
                              <div class="flex items-center gap-2">
                                <span class="w-2 h-2 bg-blue-500 rounded-full"></span>
                                <span class="text-gray-800">{{ item.food.name }}</span>
                                <span class="text-gray-600">(x{{ item.quantity }})</span>
                              </div>
                            }
                          </div>
                        </div>
                      </div>
                      
                      <!-- Action Button -->
                      <div class="ml-6">
                        <button
                          nz-button
                          nzType="primary"
                          nzSize="large"
                          (click)="viewOrderDetail(order.id)"
                          class="flex items-center gap-2"
                        >
                          <span nz-icon nzType="eye" nzTheme="outline"></span>
                          <span>Xem chi tiết</span>
                        </button>
                      </div>
                    </div>
                  </nz-card>
                }
              </div>
            }
          </div>
        } @else {
          <!-- Manager & Seller -->
          <div class="flex flex-col items-center justify-center min-h-[70vh]">
            <h1 class="text-4xl font-bold text-gray-800 mb-12">Trang chủ</h1>
            
            <div class="flex flex-wrap justify-center gap-8 max-w-5xl mx-auto">
              @if (employee()?.role === 'Manager' || employee()?.role === 'Seller') {
                <!-- Order Management (duyệt đơn, gán giao — dùng chung cho quản lý và nhân viên bán) -->
                <button
                  (click)="navigateToOrderManagement()"
                  class="bg-white hover:bg-orange-50 border-2 border-orange-500 rounded-lg p-12 shadow-lg hover:shadow-xl transition-all duration-300 transform hover:scale-105 min-w-[300px]"
                >
                  <div class="flex flex-col items-center space-y-4">
                    <div class="bg-orange-500 text-white p-6 rounded-full">
                      <span nz-icon nzType="shopping" nzTheme="outline" class="!text-6xl !w-16 !h-16"></span>
                    </div>
                    <h2 class="text-3xl font-semibold text-gray-800">Quản lý đơn hàng</h2>
                    <p class="text-gray-600 text-center text-lg">Duyệt đơn trực tuyến, gán giao và theo dõi đơn</p>
                  </div>
                </button>
              }
            </div>
          </div>
        }
      </main>
    </div>
  `,
  styles: ``
})
export class HomeComponent implements OnInit, OnDestroy {
  private router = inject(Router);
  private http = inject(HttpClient);
  private wsService = inject(WebSocketService);
  private message = inject(NzMessageService);
  
  employee = signal<Employee | null>(null);
  deliveryOrders = signal<DeliveryOrder[]>([]);
  isLoadingOrders = signal(false);
  
  private subscription: StompSubscription | null = null;

  ngOnInit() {
    this.loadEmployee();
    
    // Nếu là DeliveryEmployee, load danh sách đơn hàng và khởi tạo WebSocket
    if (this.employee()?.role === 'DeliveryEmployee') {
      this.loadDeliveryOrders();
      this.initWebSocketForDelivery();
    }
  }

  ngOnDestroy() {
    // Cleanup: Unsubscribe và disconnect WebSocket
    if (this.subscription) {
      this.subscription.unsubscribe();
    }
    if (this.employee()?.role === 'DeliveryEmployee') {
      this.wsService.disconnect();
    }
  }

  loadDeliveryOrders() {
    const employeeId = this.employee()?.id;
    if (!employeeId) {
      console.error('Employee ID not found');
      return;
    }

    this.isLoadingOrders.set(true);

    this.http.get<any[]>(`${environment.apiBaseUrl}/get-deliver-order-list`, {
      params: { employeeId: employeeId.toString() }
    }).subscribe({
      next: (response) => {
        const orders: DeliveryOrder[] = response.map(order => ({
          id: order.id,
          code: order.code,
          address: order.address,
          customer: {
            fullName: order.customer.fullName,
            phoneNumber: order.customer.phoneNumber
          },
          orderedFoods: order.orderedFoods
        }));
        
        this.deliveryOrders.set(orders);
        this.isLoadingOrders.set(false);
      },
      error: (error) => {
        console.error('Error loading delivery orders:', error);
        this.message.error('Có lỗi xảy ra khi tải danh sách đơn hàng');
        this.isLoadingOrders.set(false);
      }
    });
  }

  private async initWebSocketForDelivery() {
    try {
      const username = this.employee()?.username;
      if (!username) {
        console.error('Employee username not found');
        return;
      }
      
      // Kết nối WebSocket
      await this.wsService.connect();
      console.log('WebSocket connected for delivery employee');
      
      // Subscribe vào topic user-specific: /user/{username}/assign-noti
      this.subscription = this.wsService.subscribeToUser(`${username}/assign-noti`, (message) => {
        console.log('Received assign notification:', message.body);
        
        try {
          const data = JSON.parse(message.body);
          const type = data.type;
          
          if (type === 'ASSIGN') {
            // Được phân công đơn hàng mới
            this.message.success('Bạn đã được phân công đơn hàng mới!');
          } else if (type === 'CANCEL_ASSIGN') {
            // Đơn hàng bị hủy phân công
            this.message.warning('Đơn hàng của bạn đã được hủy phân công!');
          }
          
          // Reload page sau 1 giây cho cả hai trường hợp
          setTimeout(() => {
            window.location.reload();
          }, 1000);
        } catch (error) {
          console.error('Error parsing message:', error);
          // Fallback: reload anyway
          setTimeout(() => {
            window.location.reload();
          }, 1000);
        }
      });
      
      console.log(`Subscribed to /user/${username}/assign-noti`);
    } catch (error) {
      console.error('Failed to connect WebSocket:', error);
      this.message.error('Không thể kết nối WebSocket');
    }
  }

  loadEmployee() {
    const employeeData = sessionStorage.getItem('employee');
    if (employeeData) {
      try {
        this.employee.set(JSON.parse(employeeData));
      } catch (error) {
        console.error('Error parsing employee data:', error);
        this.router.navigate(['/login']);
      }
    } else {
      this.router.navigate(['/login']);
    }
  }

  getRoleDisplay(): string {
    const role = this.employee()?.role;
    switch (role) {
      case 'Manager':
        return 'Quản lý';
      case 'Seller':
        return 'Nhân viên bán hàng';
      case 'DeliveryEmployee':
        return 'Nhân viên giao hàng';
      default:
        return 'Nhân viên';
    }
  }

  navigateToOrderManagement() {
    this.router.navigate(['/order-management']);
  }

  viewOrderDetail(orderId: number) {
    this.router.navigate(['/take-order', orderId]);
  }

  logout() {
    // Xóa thông tin employee khỏi sessionStorage
    sessionStorage.removeItem('employee');
    // Chuyển về trang login
    this.router.navigate(['/login']);
  }
}

