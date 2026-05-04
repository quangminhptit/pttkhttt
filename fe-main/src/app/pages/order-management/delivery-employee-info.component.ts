import { Component, ChangeDetectionStrategy, signal, OnInit, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Router } from '@angular/router';
import { NZ_MODAL_DATA, NzModalRef, NzModalService } from 'ng-zorro-antd/modal';
import { NzSpinModule } from 'ng-zorro-antd/spin';
import { NzButtonModule } from 'ng-zorro-antd/button';
import { NzMessageService } from 'ng-zorro-antd/message';
import { CommonModule } from '@angular/common';
import { environment } from '../../../environments/environment';
import { WebSocketService } from '../../services/websocket.service';

interface EmployeeInfo {
  id: number;
  username: string;
  fullName: string;
  phoneNumber: string;
  employeeCode: string;
  role: string;
}

@Component({
  selector: 'app-delivery-employee-info',
  imports: [
    CommonModule,
    NzSpinModule,
    NzButtonModule
  ],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="p-4">
      <h2 class="text-2xl font-bold text-gray-800 mb-6 text-center">
        Thông tin nhân viên giao hàng
      </h2>

      @if (isLoading()) {
        <div class="flex justify-center items-center py-12">
          <nz-spin nzSize="large"></nz-spin>
        </div>
      }

      @if (employee() && !isLoading()) {
        <div class="space-y-4">

          <div class="flex items-center justify-center mb-6">
            <div class="bg-blue-100 rounded-full p-6">
              <svg class="w-16 h-16 text-blue-600" fill="currentColor" viewBox="0 0 20 20">
                <path fill-rule="evenodd" d="M10 9a3 3 0 100-6 3 3 0 000 6zm-7 9a7 7 0 1114 0H3z" clip-rule="evenodd"/>
              </svg>
            </div>
          </div>

          <div class="bg-gray-50 rounded-lg p-4 space-y-3">
            <div class="flex items-start">
              <span class="w-32 font-semibold text-gray-600">Mã nhân viên:</span>
              <span class="font-mono text-blue-600 font-semibold">{{ employee()!.employeeCode }}</span>
            </div>

            <div class="flex items-start">
              <span class="w-32 font-semibold text-gray-600">Họ và tên:</span>
              <span class="text-gray-800 font-semibold">{{ employee()!.fullName }}</span>
            </div>

            <div class="flex items-start">
              <span class="w-32 font-semibold text-gray-600">Số điện thoại:</span>
              <span class="text-gray-800 font-semibold">{{ employee()!.phoneNumber }}</span>
            </div>
          </div>
        </div>
      }

      @if (error()) {
        <div class="bg-red-50 border-l-4 border-red-500 p-4">
          <div class="flex">
            <div class="flex-shrink-0">
              <svg class="h-5 w-5 text-red-400" viewBox="0 0 20 20" fill="currentColor">
                <path fill-rule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.707 7.293a1 1 0 00-1.414 1.414L8.586 10l-1.293 1.293a1 1 0 101.414 1.414L10 11.414l1.293 1.293a1 1 0 001.414-1.414L11.414 10l1.293-1.293a1 1 0 00-1.414-1.414L10 8.586 8.707 7.293z" clip-rule="evenodd"/>
              </svg>
            </div>
            <div class="ml-3">
              <p class="text-sm text-red-700">{{ error() }}</p>
            </div>
          </div>
        </div>
      }

      <div class="flex justify-between gap-3 mt-6">
        <div class="flex gap-3">
          <button
            nz-button
            nzType="default"
            nzDanger
            (click)="cancelAssign()"
            [disabled]="isLoading() || isProcessing()"
            class="px-6"
          >
            Cancel Assign
          </button>
          <button
            nz-button
            nzType="primary"
            (click)="handedOver()"
            [disabled]="isLoading() || isProcessing()"
            class="px-6"
          >
            Handed Over
          </button>
        </div>
        <button
          nz-button
          nzType="default"
          (click)="close()"
          [disabled]="isProcessing()"
          class="px-6"
        >
          Đóng
        </button>
      </div>
    </div>
  `,
  styles: ``
})
export class DeliveryEmployeeInfoComponent implements OnInit {
  private http = inject(HttpClient);
  private message = inject(NzMessageService);
  private modal = inject(NzModalService);
  private modalRef = inject(NzModalRef);
  private modalData = inject(NZ_MODAL_DATA);
  private router = inject(Router);
  private wsService = inject(WebSocketService);

  employee = signal<EmployeeInfo | null>(null);
  isLoading = signal(false);
  isProcessing = signal(false);
  error = signal<string | null>(null);

  ngOnInit() {
    const employeeId = this.modalData?.employeeId;
    if (employeeId) {
      this.loadEmployeeInfo(employeeId);
    } else {
      this.error.set('Không tìm thấy thông tin nhân viên');
    }
  }

  loadEmployeeInfo(employeeId: number) {
    this.isLoading.set(true);
    this.error.set(null);

    this.http.get<EmployeeInfo>(`${environment.apiBaseUrl}/get-employee-info`, {
      params: { employeeId: employeeId.toString() }
    }).subscribe({
      next: (response) => {
        this.employee.set(response);
        this.isLoading.set(false);
      },
      error: (error) => {
        console.error('Error loading employee info:', error);
        this.error.set('Có lỗi xảy ra khi tải thông tin nhân viên');
        this.message.error('Không thể tải thông tin nhân viên');
        this.isLoading.set(false);
      }
    });
  }

  getRoleText(role: string): string {
    switch (role) {
      case 'DeliveryEmployee':
        return 'Nhân viên giao hàng';
      case 'Manager':
        return 'Quản lý';
      case 'Seller':
        return 'Nhân viên bán hàng';
      default:
        return role;
    }
  }

  cancelAssign() {
    const orderId = this.modalData?.orderId;
    if (!orderId) {
      this.message.error('Không tìm thấy thông tin đơn hàng');
      return;
    }

    this.modal.confirm({
      nzTitle: 'Xác nhận hủy phân công',
      nzContent: 'Bạn có chắc chắn muốn hủy phân công nhân viên giao hàng cho đơn hàng này không?',
      nzOkText: 'Xác nhận',
      nzOkDanger: true,
      nzCancelText: 'Hủy',
      nzOnOk: () => {
        this.isProcessing.set(true);

        this.http.post(`${environment.apiBaseUrl}/cancel-assign-deliver`, null, {
          params: { orderId: orderId.toString() }
        }).subscribe({
          next: () => {
            this.message.success('Hủy phân công thành công!');
            
            // Gửi WebSocket notification về việc hủy phân công
            this.sendCancelAssignNotification();
            
            this.isProcessing.set(false);
            this.modalRef.close();
            // Reload trang
            window.location.reload();
          },
          error: (error) => {
            console.error('Error canceling assign:', error);
            this.message.error('Có lỗi xảy ra khi hủy phân công');
            this.isProcessing.set(false);
          }
        });
      }
    });
  }

  private sendCancelAssignNotification() {
    try {
      const currentEmployee = this.employee();
      if (!currentEmployee) {
        console.error('Employee not found');
        return;
      }

      if (this.wsService.isConnected()) {
        // Gửi message tới /send-assign-noti với employeeUsername và type
        this.wsService.sendMessage('/app/send-assign-noti', {
          employeeUsername: currentEmployee.username,
          type: 'CANCEL_ASSIGN'
        });
        console.log('WebSocket notification sent to employee:', currentEmployee.username, 'with type: CANCEL_ASSIGN');
      } else {
        console.warn('WebSocket is not connected, skip sending notification');
      }
    } catch (error) {
      console.error('Error sending WebSocket notification:', error);
    }
  }

  handedOver() {
    const orderId = this.modalData?.orderId;
    if (!orderId) {
      this.message.error('Không tìm thấy thông tin đơn hàng');
      return;
    }

    this.modal.confirm({
      nzTitle: 'Xác nhận bàn giao đơn hàng',
      nzContent: 'Bạn có chắc chắn đã bàn giao đơn hàng này cho nhân viên giao hàng không?',
      nzOkText: 'Xác nhận',
      nzCancelText: 'Hủy',
      nzOnOk: () => {
        this.isProcessing.set(true);

        this.http.post(`${environment.apiBaseUrl}/mark-as-delivery`, null, {
          params: { orderId: orderId.toString() }
        }).subscribe({
          next: () => {
            this.message.success('Bàn giao đơn hàng thành công!');
            this.isProcessing.set(false);
            this.modalRef.close();
            // Navigate về trang order-management
            this.router.navigate(['/order-management']);
          },
          error: (error) => {
            console.error('Error marking as delivered:', error);
            this.message.error('Có lỗi xảy ra khi bàn giao đơn hàng');
            this.isProcessing.set(false);
          }
        });
      }
    });
  }

  close() {
    this.modalRef.close();
  }
}

