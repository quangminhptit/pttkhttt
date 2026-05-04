import { Component, ChangeDetectionStrategy, signal, inject, computed, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import { HttpClient } from '@angular/common/http';
import { NzButtonModule } from 'ng-zorro-antd/button';
import { NzIconModule } from 'ng-zorro-antd/icon';
import { NzTableModule } from 'ng-zorro-antd/table';
import { NzTagModule } from 'ng-zorro-antd/tag';
import { NzTabsModule } from 'ng-zorro-antd/tabs';
import { NzMessageService } from 'ng-zorro-antd/message';
import { CommonModule } from '@angular/common';
import { environment } from '../../../environments/environment';

interface Food {
  id: number;
  code: string;
  name: string;
  price: number;
  createdAt: string;
  description: string | null;
  salePercent: number;
  quantity: number;
}

interface OrderedFood {
  id: number;
  price: number;
  quantity: number;
  salePercent: number;
  food: Food;
}

interface Customer {
  id: number;
  username: string;
  password: string;
  fullName: string;
  phoneNumber: string;
  memberRole: any;
  token: string | null;
  customerCode: string;
  email: string;
  address: string;
}

interface Employee {
  id: number;
  username: string;
  password: string;
  fullName: string;
  phoneNumber: string;
  memberRole: any;
  token: string | null;
  employeeCode: string;
  role: string;
}

interface OrderAssignment {
  id: number;
  role: string;
  assignedAt: string;
  employee: Employee;
}

interface Promotion {
  id: number;
  code: string;
  startDate: string;
  endDate: string;
  offPercent: number;
  maxAmount: number;
  description: string | null;
}

interface OrderPromotion {
  id: number;
  saleAmount: number;
  promotion: Promotion;
}

interface CancelledOrder {
  id: number;
  reason: string;
}

type OrderStatus = 'PENDING' | 'READY_TO_SHIP' | 'SHIPPING' | 'SHIPPED' | 'CANCELLED';

interface Order {
  id: number;
  code: string;
  createdAt: string;
  address: string;
  shippingFee: number;
  status: OrderStatus;
  paymentMethod: string;
  note: string | null;
  customer: Customer;
  bill: any;
  cancelledOrder: CancelledOrder | null;
  orderAssignments: OrderAssignment[];
  orderedFoods: OrderedFood[];
  orderPromotions: OrderPromotion[];
  subTotal: number;
  sale: number;
  total: number;
}

@Component({
  selector: 'app-order-management',
  imports: [
    CommonModule,
    NzButtonModule,
    NzIconModule,
    NzTableModule,
    NzTagModule,
    NzTabsModule
  ],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="min-h-screen bg-gray-50">
      <div class="bg-white shadow-md sticky top-0 z-10">
        <div class="container mx-auto px-6 py-4">
          <div class="flex items-center gap-4">
            <button
              nz-button
              nzType="default"
              (click)="goBack()"
              class="flex items-center gap-2"
            >
              <span nz-icon nzType="arrow-left" nzTheme="outline"></span>
            </button>
          </div>
        </div>
      </div>

      <!-- Main Content -->
      <main class="container mx-auto px-6 py-8">
        <div class="flex justify-between items-center mb-6">
          <h1 class="text-3xl font-bold text-gray-800">Order Management</h1>
          <div class="flex items-center space-x-2">
            <span class="text-sm font-semibold text-gray-700">Seller:</span>
            <span class="text-sm text-gray-900">{{ employee()?.fullName || employee()?.username || 'N/A' }}</span>
          </div>
        </div>
        <div class="bg-white rounded-lg shadow-md overflow-hidden">
          <!-- Tabs -->
          <div class="px-6">
            <nz-tabset 
              [(nzSelectedIndex)]="selectedTabIndex"
              (nzSelectedIndexChange)="onTabChange($event)"
            >
              <nz-tab nzTitle="Pending Approval">
              </nz-tab>
              <nz-tab nzTitle="Ready to Ship">
              </nz-tab>
              <nz-tab nzTitle="Shipping">
              </nz-tab>
              <nz-tab nzTitle="Shipped">
              </nz-tab>
              <nz-tab nzTitle="Cancelled">
              </nz-tab>
            </nz-tabset>
          </div>

          <!-- Table -->
          <div class="overflow-x-auto">
            <nz-table 
              [nzData]="displayOrders()" 
              [nzShowPagination]="false"
              [nzFrontPagination]="false"
              [nzLoading]="isLoading()"
              [nzNoResult]="emptyTemplate"
            >
              <thead>
                <tr>
                  <th>No.</th>
                  <th>Order Code</th>
                  <th>Order Time</th>
                  <th>Address</th>
                  <th>Food List</th>
                  <th>Payment</th>
                  <th>Total</th>
                </tr>
              </thead>
              <tbody>
                @for (order of displayOrders(); track order.code; let idx = $index) {
                  <tr 
                    class="cursor-pointer hover:bg-blue-50" 
                    (click)="onOrderClick(order)"
                  >
                    <td>{{ idx + 1 }}</td>
                    <td>
                      <span class="font-mono text-blue-600 font-semibold">{{order.code}}</span>
                    </td>
                    <td>
                      <div class="text-sm">
                        <div>{{formatDate(order.createdAt)}}</div>
                        <div class="text-gray-500">{{formatTime(order.createdAt)}}</div>
                      </div>
                    </td>
                    <td>
                      <div class="text-sm text-gray-700 truncate max-w-xs" [title]="order.address">
                        {{order.address}}
                      </div>
                    </td>
                    <td>
                      <div class="flex flex-col space-y-1">
                        @for (orderedFood of order.orderedFoods; track orderedFood.id) {
                          <div class="text-sm">
                            <span class="font-medium">{{orderedFood.food.name}}</span>
                            <span class="text-gray-600"> x{{orderedFood.quantity}}</span>
                          </div>
                        }
                      </div>
                    </td>
                    <td>
                      <nz-tag [nzColor]="getPaymentTagColor(order.paymentMethod)">
                        {{order.paymentMethod}}
                      </nz-tag>
                    </td>
                    <td>
                      <span class="font-semibold text-green-600">{{formatCurrency(calculateTotal(order))}}</span>
                    </td>
                  </tr>
                }
              </tbody>
            </nz-table>
            
            <ng-template #emptyTemplate>
              <div class="py-12 text-center text-gray-500">
                <span nz-icon nzType="inbox" nzTheme="outline" class="text-6xl opacity-50 mb-4"></span>
                <p class="text-lg">Không có đơn hàng nào</p>
              </div>
            </ng-template>
          </div>
        </div>
      </main>
    </div>
  `,
  styles: ``
})
export class OrderManagementComponent implements OnInit {
  private router = inject(Router);
  private http = inject(HttpClient);
  private message = inject(NzMessageService);

  selectedTabIndex = 0;
  currentStatus = signal<OrderStatus>('PENDING');
  orders = signal<Order[]>([]);
  isLoading = signal(false);

  employee = signal<any>(null);

  displayOrders = computed(() => this.orders());

  ngOnInit() {
    this.loadEmployee();
    this.loadOrders();
  }

  loadEmployee() {
    const employeeData = sessionStorage.getItem('employee');
    if (employeeData) {
      try {
        this.employee.set(JSON.parse(employeeData));
      } catch (error) {
        console.error('Error parsing employee data:', error);
      }
    }
  }

  loadOrders() {
    const status = this.currentStatus();
    this.isLoading.set(true);
    
    this.http.get<Order[]>(`${environment.apiBaseUrl}/get-order-list-by-status`, {
      params: { status }
    }).subscribe({
      next: (response) => {
        this.orders.set(response);
        this.isLoading.set(false);
      },
      error: (error) => {
        console.error('Error loading orders:', error);
        this.message.error('Có lỗi xảy ra khi tải danh sách đơn hàng');
        this.isLoading.set(false);
      }
    });
  }

  goBack() {
    this.router.navigate(['/home']);
  }

  onTabChange(index: number) {
    this.selectedTabIndex = index;
    const statusMap: OrderStatus[] = ['PENDING', 'READY_TO_SHIP', 'SHIPPING', 'SHIPPED', 'CANCELLED'];
    this.currentStatus.set(statusMap[index]);
    this.loadOrders();
  }

  onOrderClick(order: Order) {
    this.router.navigate(['/order-management', order.id]);
  }

  formatDate(dateString: string): string {
    const date = new Date(dateString);
    return new Intl.DateTimeFormat('vi-VN', {
      day: '2-digit',
      month: '2-digit',
      year: 'numeric'
    }).format(date);
  }

  formatTime(dateString: string): string {
    const date = new Date(dateString);
    return new Intl.DateTimeFormat('vi-VN', {
      hour: '2-digit',
      minute: '2-digit',
      hour12: false
    }).format(date);
  }

  formatCurrency(amount: number): string {
    return new Intl.NumberFormat('vi-VN', {
      style: 'currency',
      currency: 'VND'
    }).format(amount);
  }

  getPaymentTagColor(method: string): string {
    switch (method.toLowerCase()) {
      case 'cash':
      case 'cod':
        return 'green';
      case 'card':
        return 'blue';
      case 'e-wallet':
        return 'purple';
      default:
        return 'default';
    }
  }

  // Tính subTotal: tổng tiền các món ăn sau khi trừ sale của từng món
  calculateSubTotal(order: Order): number {
    return order.orderedFoods.reduce((sum, orderedFood) => {
      const foodPrice = orderedFood.price * orderedFood.quantity;
      const saleAmount = foodPrice * (orderedFood.salePercent / 100);
      return sum + (foodPrice - saleAmount);
    }, 0);
  }

  // Tính sale: tổng tiền sale từ các promotion
  calculateSale(order: Order): number {
    return order.orderPromotions.reduce((sum, orderPromotion) => {
      return sum + orderPromotion.saleAmount;
    }, 0);
  }

  // Tính total: subTotal + shippingFee - sale
  calculateTotal(order: Order): number {
    const subTotal = this.calculateSubTotal(order);
    const sale = this.calculateSale(order);
    return subTotal + order.shippingFee - sale;
  }
}

