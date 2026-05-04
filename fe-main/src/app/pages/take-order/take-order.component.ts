import { Component, ChangeDetectionStrategy, signal, OnInit, OnDestroy, inject } from '@angular/core';
import { Router, ActivatedRoute } from '@angular/router';
import { HttpClient } from '@angular/common/http';
import { NzButtonModule } from 'ng-zorro-antd/button';
import { NzIconModule } from 'ng-zorro-antd/icon';
import { NzTableModule } from 'ng-zorro-antd/table';
import { NzCardModule } from 'ng-zorro-antd/card';
import { NzDividerModule } from 'ng-zorro-antd/divider';
import { NzMessageService } from 'ng-zorro-antd/message';
import { CommonModule } from '@angular/common';
import { environment } from '../../../environments/environment';
import { WebSocketService } from '../../services/websocket.service';
import { StompSubscription } from '@stomp/stompjs';

interface CustomerInfo {
  customerCode: string;
  name: string;
  email: string;
  phoneNumber: string;
}

interface Employee {
  id: number;
  username: string;
  fullName: string;
  phoneNumber: string;
  employeeCode: string;
  role: string;
}

interface Assignment {
  id: number;
  role: string;
  assignedAt: Date;
  employee: Employee;
}

interface FoodItem {
  id: number | null;
  foodId: number;
  no: number;
  code: string | null;
  name: string;
  price: number;
  sale: number;
  quantity: number;
}

type OrderStatus = 'PENDING' | 'READY_TO_SHIP' | 'CANCELLED';

interface OrderDetail {
  id: number;
  orderCode: string;
  orderTime: Date;
  customer: CustomerInfo;
  address: string;
  foodList: FoodItem[];
  promotion: number;
  paymentMethod: string;
  shippingFee: number;
  total: number;
  subTotal: number;
  status: OrderStatus;
  cancelReason?: string;
  assignmentList: Assignment[];
}

// API Response interfaces
interface ApiCustomer {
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

interface ApiFood {
  id: number;
  code: string;
  name: string;
  price: number;
  createdAt: string;
  description: string | null;
  salePercent: number;
  quantity: number;
}

interface ApiOrderedFood {
  id: number;
  price: number;
  quantity: number;
  salePercent: number;
  food: ApiFood;
}

interface ApiPromotion {
  id: number;
  code: string;
  startDate: string;
  endDate: string;
  offPercent: number;
  maxAmount: number;
  description: string | null;
}

interface ApiOrderPromotion {
  id: number;
  saleAmount: number;
  promotion: ApiPromotion;
}

interface ApiEmployee {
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

interface ApiAssignment {
  id: number;
  assignedAt: string;
  employee: ApiEmployee;
}

interface ApiCancelledOrder {
  id: number;
  reason: string;
}

interface ApiOrderResponse {
  id: number;
  code: string;
  createdAt: string;
  address: string;
  shippingFee: number;
  status: string;
  paymentMethod: string;
  note: string | null;
  customer: ApiCustomer;
  bill: any;
  approveAssign: ApiAssignment | null;
  cancelAssign: ApiAssignment | null;
  deliverAssign: ApiAssignment | null;
  cancelledOrder: ApiCancelledOrder | null;
  orderedFoods: ApiOrderedFood[];
  orderPromotions: ApiOrderPromotion[];
}

@Component({
  selector: 'app-take-order',
  imports: [
    CommonModule,
    NzButtonModule,
    NzIconModule,
    NzTableModule,
    NzCardModule,
    NzDividerModule
  ],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="min-h-screen bg-gray-50">
      <!-- Header -->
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
          <h1 class="text-3xl font-bold text-gray-800">Order Detail</h1>
          <div class="flex items-center space-x-2">
            <span class="text-sm font-semibold text-gray-700">Delivery Employee:</span>
            <span class="text-sm text-gray-900">{{ employee()?.fullName || employee()?.username || 'N/A' }}</span>
          </div>
        </div>
        @if (isLoading()) {
          <div class="flex justify-center items-center py-20">
            <span nz-icon nzType="loading" nzTheme="outline" class="text-5xl text-blue-500"></span>
          </div>
        }
        @if (order() && !isLoading()) {
          <div class="space-y-6">
            <!-- Order Info Section -->
            <div class="bg-white p-6">
              <div class="grid md:grid-cols-2 gap-6">
                <!-- Left Column -->
                <div>
                  <h2 class="text-xl font-semibold text-gray-800 mb-4">Order Information</h2>
                    <div class="space-y-3">
                      <div class="flex">
                        <span class="w-32 font-semibold text-gray-600">Order Code:</span>
                        <span class="font-mono text-blue-600 font-semibold">{{order()!.orderCode}}</span>
                      </div>
                      <div class="flex">
                        <span class="w-32 font-semibold text-gray-600">Order Time:</span>
                        <div>
                          <div>{{formatDate(order()!.orderTime)}}</div>
                          <div class="text-gray-500">{{formatTime(order()!.orderTime)}}</div>
                        </div>
                      </div>
                      <div class="flex">
                        <span class="w-32 font-semibold text-gray-600">Address:</span>
                        <span class="text-gray-800">{{order()!.address}}</span>
                      </div>
                      <div class="flex">
                        <span class="w-32 font-semibold text-gray-600">Status:</span>
                        <span [class]="getStatusTagClass(order()!.status)">
                          {{getStatusText(order()!.status)}}
                        </span>
                      </div>
                      @if (order()!.status === 'CANCELLED' && order()!.cancelReason) {
                        <div class="flex">
                          <span class="w-32 font-semibold text-gray-600">Cancel Reason:</span>
                          <span class="text-red-600">{{order()!.cancelReason}}</span>
                        </div>
                      }
                    </div>
                  </div>

                  <!-- Right Column -->
                  <div>
                    <h2 class="text-xl font-semibold text-gray-800 mb-4">Customer Information</h2>
                    <div class="space-y-3">
                      <div class="flex">
                        <span class="w-40 font-semibold text-gray-600">Customer Code:</span>
                        <span class="font-mono text-blue-600">{{order()!.customer.customerCode}}</span>
                      </div>
                      <div class="flex">
                        <span class="w-40 font-semibold text-gray-600">Name:</span>
                        <span class="text-gray-800">{{order()!.customer.name}}</span>
                      </div>
                      <div class="flex">
                        <span class="w-40 font-semibold text-gray-600">Email:</span>
                        <span class="text-gray-800">{{order()!.customer.email}}</span>
                      </div>
                      <div class="flex">
                        <span class="w-40 font-semibold text-gray-600">Phone Number:</span>
                        <span class="text-gray-800">{{order()!.customer.phoneNumber}}</span>
                      </div>
                    </div>
                  </div>
                </div>
            </div>

            <!-- Food List Section -->
            <div class="bg-white p-6">
              <h2 class="text-xl font-semibold text-gray-800 mb-4">Food List</h2>
              <div class="overflow-x-auto">
                <nz-table 
                  [nzData]="order()!.foodList" 
                  [nzShowPagination]="false"
                  [nzFrontPagination]="false"
                >
                  <thead>
                    <tr>
                      <th>No.</th>
                      <th>Food Code</th>
                      <th>Name</th>
                      <th>Price</th>
                      <th>Sale</th>
                      <th>Quantity</th>
                      <th>Subtotal</th>
                    </tr>
                  </thead>
                  <tbody>
                    @for (food of order()!.foodList; track food.no) {
                      <tr>
                        <td>{{food.no}}</td>
                        <td>
                          <span class="font-mono text-blue-600">{{food.code}}</span>
                        </td>
                        <td>
                          <span class="font-semibold">{{food.name}}</span>
                        </td>
                        <td>{{formatCurrency(food.price)}}</td>
                        <td>
                          <span class="text-red-600 font-semibold">{{food.sale}}%</span>
                        </td>
                        <td>
                          <span class="font-semibold">{{food.quantity}}</span>
                        </td>
                        <td>
                          <span class="font-semibold text-green-600">{{formatCurrency(calculateFoodSubtotal(food))}}</span>
                        </td>
                      </tr>
                    }
                  </tbody>
                </nz-table>
              </div>
            </div>

            <!-- Assignment History Section -->
            @if (order()!.assignmentList && order()!.assignmentList.length > 0) {
              <div class="bg-white p-6">
                <h2 class="text-xl font-semibold text-gray-800 mb-4">Assignment History</h2>
                <div class="space-y-4">
                  @for (assignment of order()!.assignmentList; track assignment.id) {
                    <div class="border-l-4 border-blue-500 pl-4 py-2">
                      <div class="flex items-start justify-between">
                        <div class="flex-1">
                          <div class="flex items-center gap-3 mb-2">
                            <span class="px-3 py-1 bg-blue-100 text-blue-800 rounded-sm text-sm font-semibold">
                              {{getRoleText(assignment.role)}}
                            </span>
                            <span class="text-sm text-gray-500">
                              {{formatDate(assignment.assignedAt)}} {{formatTime(assignment.assignedAt)}}
                            </span>
                          </div>
                          <div class="space-y-1">
                            <div class="flex items-center gap-2">
                              <span class="text-sm font-semibold text-gray-700">Employee:</span>
                              <span class="text-sm text-gray-900">{{assignment.employee.fullName}}</span>
                              <span class="text-xs text-gray-500">({{assignment.employee.employeeCode}})</span>
                            </div>
                            <div class="flex items-center gap-2">
                              <span class="text-sm font-semibold text-gray-700">Role:</span>
                              <span class="text-sm text-gray-900">{{assignment.employee.role}}</span>
                            </div>
                            <div class="flex items-center gap-2">
                              <span class="text-sm font-semibold text-gray-700">Phone:</span>
                              <span class="text-sm text-gray-900">{{assignment.employee.phoneNumber}}</span>
                            </div>
                          </div>
                        </div>
                      </div>
                    </div>
                  }
                </div>
              </div>
            }

            <!-- Payment Summary Section -->
            <div class="bg-white p-6">
              <h2 class="text-xl font-semibold text-gray-800 mb-4">Payment Summary</h2>
              <div class="space-y-3 max-w-md">
                <div class="flex justify-between">
                  <span class="font-semibold text-gray-600">Payment Method:</span>
                  <span class="text-gray-800 font-semibold">{{order()!.paymentMethod}}</span>
                </div>
                <nz-divider></nz-divider>
                <div class="flex justify-between">
                  <span class="text-gray-600">Subtotal:</span>
                  <span class="text-gray-800">{{formatCurrency(order()!.subTotal)}}</span>
                </div>
                <div class="flex justify-between">
                  <span class="text-gray-600">Promotion:</span>
                  <span class="text-red-600">-{{formatCurrency(calculatePromotionAmount())}}</span>
                </div>
                <div class="flex justify-between">
                  <span class="text-gray-600">Shipping Fee:</span>
                  <span class="text-gray-800">{{formatCurrency(order()!.shippingFee)}}</span>
                </div>
                <nz-divider></nz-divider>
                <div class="flex justify-between text-lg">
                  <span class="font-bold text-gray-800">Total:</span>
                  <span class="font-bold text-green-600">{{formatCurrency(order()!.total)}}</span>
                </div>
              </div>
            </div>

          </div>
        }
      </main>
    </div>
  `,
  styles: ``
})
export class TakeOrderComponent implements OnInit, OnDestroy {
  private router = inject(Router);
  private route = inject(ActivatedRoute);
  private http = inject(HttpClient);
  private message = inject(NzMessageService);
  private wsService = inject(WebSocketService);
  
  order = signal<OrderDetail | null>(null);
  isLoading = signal(false);
  employee = signal<any>(null);
  
  private subscription: StompSubscription | null = null;

  ngOnInit() {
    this.loadEmployee();
    // Get orderId from route params
    const orderId = this.route.snapshot.paramMap.get('orderId');
    if (orderId) {
      this.loadOrderDetail(orderId);
    }
    // Initialize WebSocket connection
    this.initWebSocket();
  }

  ngOnDestroy() {
    // Unsubscribe from WebSocket topics
    if (this.subscription) {
      this.subscription.unsubscribe();
    }
    // Disconnect WebSocket when component is destroyed
    this.wsService.disconnect();
  }

  private async initWebSocket() {
    try {
      const username = this.employee()?.username;
      if (!username) {
        console.error('Employee username not found');
        return;
      }

      if (!this.wsService.isConnected()) {
        await this.wsService.connect();
        console.log('WebSocket connected for take order');
      }
      
      // Subscribe vào topic user-specific: /user/{username}/assign-noti
      this.subscription = this.wsService.subscribeToUser(`${username}/assign-noti`, (message) => {
        console.log('Received assign notification in take-order:', message.body);
        
        try {
          const data = JSON.parse(message.body);
          const type = data.type;
          
          if (type === 'CANCEL_ASSIGN') {
            // Đơn hàng bị hủy phân công
            this.message.warning('Đơn hàng của bạn đã được hủy phân công!');
            
            // Quay về home sau 1.5 giây
            setTimeout(() => {
              this.goBack();
            }, 1500);
          }
        } catch (error) {
          console.error('Error parsing message:', error);
        }
      });
      
      console.log(`Subscribed to /user/${username}/assign-noti in take-order`);
    } catch (error) {
      console.error('Failed to connect WebSocket:', error);
    }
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

  loadOrderDetail(orderId: string) {
    this.isLoading.set(true);
    
    this.http.get<ApiOrderResponse>(`${environment.apiBaseUrl}/get-order-info`, {
      params: { orderId }
    }).subscribe({
      next: (response) => {
        const orderDetail: OrderDetail = this.mapApiResponseToOrderDetail(response);
        this.order.set(orderDetail);
        this.isLoading.set(false);
      },
      error: (error) => {
        console.error('Error loading order detail:', error);
        this.message.error('Có lỗi xảy ra khi tải thông tin đơn hàng');
        this.isLoading.set(false);
      }
    });
  }

  private mapApiResponseToOrderDetail(response: ApiOrderResponse): OrderDetail {
    // Sort ordered foods by id in ascending order, then map
    const sortedOrderedFoods = [...response.orderedFoods].sort((a, b) => a.id - b.id);
    
    const foodList: FoodItem[] = sortedOrderedFoods.map((orderedFood, index) => ({
      id: orderedFood.id,
      foodId: orderedFood.food.id,
      no: index + 1,
      code: orderedFood.food.code,
      name: orderedFood.food.name,
      price: orderedFood.price, // Giá tại thời điểm đặt hàng
      sale: orderedFood.salePercent, // Sale percent của món ăn tại thời điểm đặt
      quantity: orderedFood.quantity
    }));

    // Tính subTotal: tổng tiền các món ăn sau khi trừ sale
    const subTotal = foodList.reduce((sum, food) => {
      const foodPrice = food.price * food.quantity;
      const saleAmount = foodPrice * (food.sale / 100);
      return sum + (foodPrice - saleAmount);
    }, 0);

    // Tính sale từ promotions
    const sale = response.orderPromotions.reduce((sum, orderPromotion) => {
      return sum + orderPromotion.saleAmount;
    }, 0);

    // Tính total: subTotal + shippingFee - sale
    const total = subTotal + response.shippingFee - sale;

    // Tính promotion percentage từ sale amount và subtotal
    const promotionPercent = subTotal > 0 ? (sale / subTotal) * 100 : 0;

    // Map assignment list from separate assign properties
    const assignmentList: Assignment[] = [];
    
    if (response.approveAssign) {
      assignmentList.push({
        id: response.approveAssign.id,
        role: 'Approver',
        assignedAt: new Date(response.approveAssign.assignedAt),
        employee: {
          id: response.approveAssign.employee.id,
          username: response.approveAssign.employee.username,
          fullName: response.approveAssign.employee.fullName,
          phoneNumber: response.approveAssign.employee.phoneNumber,
          employeeCode: response.approveAssign.employee.employeeCode,
          role: response.approveAssign.employee.role
        }
      });
    }
    
    if (response.deliverAssign) {
      assignmentList.push({
        id: response.deliverAssign.id,
        role: 'Delivery employee',
        assignedAt: new Date(response.deliverAssign.assignedAt),
        employee: {
          id: response.deliverAssign.employee.id,
          username: response.deliverAssign.employee.username,
          fullName: response.deliverAssign.employee.fullName,
          phoneNumber: response.deliverAssign.employee.phoneNumber,
          employeeCode: response.deliverAssign.employee.employeeCode,
          role: response.deliverAssign.employee.role
        }
      });
    }
    
    if (response.cancelAssign) {
      assignmentList.push({
        id: response.cancelAssign.id,
        role: 'Canceller',
        assignedAt: new Date(response.cancelAssign.assignedAt),
        employee: {
          id: response.cancelAssign.employee.id,
          username: response.cancelAssign.employee.username,
          fullName: response.cancelAssign.employee.fullName,
          phoneNumber: response.cancelAssign.employee.phoneNumber,
          employeeCode: response.cancelAssign.employee.employeeCode,
          role: response.cancelAssign.employee.role
        }
      });
    }

    return {
      id: response.id,
      orderCode: response.code,
      orderTime: new Date(response.createdAt),
      customer: {
        customerCode: response.customer.customerCode,
        name: response.customer.fullName,
        email: response.customer.email,
        phoneNumber: response.customer.phoneNumber
      },
      address: response.address,
      foodList: foodList,
      promotion: promotionPercent,
      paymentMethod: response.paymentMethod,
      shippingFee: response.shippingFee,
      total: total,
      subTotal: subTotal,
      status: response.status as OrderStatus,
      cancelReason: response.cancelledOrder?.reason,
      assignmentList: assignmentList
    };
  }

  goBack() {
    this.router.navigate(['/home']);
  }

  calculateFoodSubtotal(food: FoodItem): number {
    const priceAfterSale = food.price * (1 - food.sale / 100);
    return priceAfterSale * food.quantity;
  }

  calculateSubtotal(): number {
    const foodList = this.order()?.foodList || [];
    return foodList.reduce((sum, food) => {
      return sum + this.calculateFoodSubtotal(food);
    }, 0);
  }

  calculatePromotionAmount(): number {
    const currentOrder = this.order();
    if (!currentOrder) return 0;
    return currentOrder.subTotal * (currentOrder.promotion / 100);
  }

  formatDate(date: Date): string {
    return new Intl.DateTimeFormat('vi-VN', {
      day: '2-digit',
      month: '2-digit',
      year: 'numeric'
    }).format(date);
  }

  formatTime(date: Date): string {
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

  getRoleText(role: string): string {
    switch (role) {
      case 'Approver':
        return 'Người duyệt';
      case 'Delivery employee':
        return 'Người giao hàng';
      case 'Canceller':
        return "Người hủy đơn"
      default:
        return role;
    }
  }

  getStatusText(status: OrderStatus): string {
    switch (status) {
      case 'PENDING':
        return 'Chờ duyệt';
      case 'READY_TO_SHIP':
        return 'Sẵn sàng giao';
      case 'CANCELLED':
        return 'Đã hủy';
      default:
        return status;
    }
  }

  getStatusTagClass(status: OrderStatus): string {
    const baseClass = 'px-3 py-1 rounded-sm text-sm font-semibold';
    switch (status) {
      case 'PENDING':
        return `${baseClass} bg-yellow-100 text-yellow-800`;
      case 'READY_TO_SHIP':
        return `${baseClass} bg-blue-100 text-blue-800`;
      case 'CANCELLED':
        return `${baseClass} bg-red-100 text-red-800`;
      default:
        return `${baseClass} bg-gray-100 text-gray-800`;
    }
  }
}


